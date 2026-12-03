import base64
import json
import os
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from uuid import UUID

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required


viva_demo = Blueprint("viva_demo", __name__, url_prefix="/api/admin/viva-demo")
DEMO_API = "https://demo-api.vivapayments.com/checkout/v2"
DEMO_REFERENCE = "Meduso sandbox payment"


def demo_config():
    return tuple(
        os.getenv(key, "").strip()
        for key in ("VIVA_DEMO_CLIENT_ID", "VIVA_DEMO_CLIENT_SECRET", "VIVA_DEMO_SOURCE_CODE")
    )


def request_json(url, headers, body=None):
    with urlopen(Request(url, data=body, headers=headers), timeout=10) as response:
        return json.load(response)


def authorization(client_id, client_secret):
    credentials = base64.b64encode(f"{client_id}:{client_secret}".encode()).decode()
    token = request_json(
        "https://demo-accounts.vivapayments.com/connect/token",
        {
            "Authorization": f"Basic {credentials}",
            "Content-Type": "application/x-www-form-urlencoded",
        },
        urlencode({"grant_type": "client_credentials"}).encode(),
    )
    return {"Authorization": f"Bearer {token['access_token']}"}


@viva_demo.get("")
@jwt_required()
def availability():
    return jsonify({"enabled": all(demo_config())})


@viva_demo.post("")
@jwt_required()
def start_payment():
    client_id, secret, source_code = demo_config()
    if not all((client_id, secret, source_code)):
        return jsonify({"error": "Viva demo is not configured."}), 503

    try:
        order = request_json(
            f"{DEMO_API}/orders",
            {**authorization(client_id, secret), "Content-Type": "application/json"},
            json.dumps({
                "amount": 100,
                "sourceCode": source_code,
                "merchantTrns": DEMO_REFERENCE,
                "customerTrns": DEMO_REFERENCE,
                "paymentNotification": False,
            }).encode(),
        )
        order_code = str(order["orderCode"])
        if not order_code.isascii() or not order_code.isdecimal():
            raise ValueError("Invalid Viva order code")
    except (OSError, ValueError, KeyError, TypeError):
        return jsonify({"error": "Could not start the Viva demo payment."}), 502

    checkout_url = "https://demo.vivapayments.com/web/checkout?" + urlencode({"ref": order_code})
    return jsonify({"order_code": order_code, "checkout_url": checkout_url})


@viva_demo.post("/verify")
@jwt_required()
def verify_payment():
    client_id, secret, source_code = demo_config()
    if not all((client_id, secret, source_code)):
        return jsonify({"error": "Viva demo is not configured."}), 503

    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not isinstance(data.get("order_code"), str):
        return jsonify({"error": "Missing demo payment details."}), 400
    try:
        transaction_id = UUID(str(data.get("transaction_id")))
    except ValueError:
        return jsonify({"error": "Invalid demo transaction ID."}), 400

    try:
        transaction = request_json(
            f"{DEMO_API}/transactions/{transaction_id}",
            authorization(client_id, secret),
        )
    except (OSError, ValueError, KeyError, TypeError):
        return jsonify({"error": "Could not verify the Viva demo payment."}), 502

    verified = (
        transaction.get("statusId") == "F"
        and str(transaction.get("orderCode")) == data["order_code"]
        and transaction.get("amount") == 1
        and str(transaction.get("currencyCode")) == "978"
        and transaction.get("merchantTrns") == DEMO_REFERENCE
    )
    return jsonify({"verified": verified})
