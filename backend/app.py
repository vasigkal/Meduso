import os
import json
from pathlib import Path
from uuid import uuid4

from flask_jwt_extended import (
    JWTManager,
    create_access_token,
    get_jwt_identity,
    jwt_required,
)
from werkzeug.security import check_password_hash, generate_password_hash
from sqlalchemy import update
from sqlalchemy.exc import IntegrityError
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from models import db, Product, RetiredProductId, Order, OrderItem, Admin
from store_content import store_content
from seo import seo, storefront
from viva_demo import viva_demo

app = Flask(__name__)

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///shop.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["SUPER_ADMIN_ID"] = os.environ.get("SUPER_ADMIN_ID", "1")
app.config["PUBLIC_SITE_URL"] = os.environ.get("PUBLIC_SITE_URL", "")
app.config["JWT_SECRET_KEY"] = os.environ.get(
    "JWT_SECRET_KEY",
    "meduso-development-secret-change-before-deployment",
)

db.init_app(app)
jwt = JWTManager(app)
CORS(app)
app.register_blueprint(viva_demo)
app.register_blueprint(store_content)
app.register_blueprint(seo)


@app.route("/")
def home():
    return storefront("")


@app.route("/api/products", methods=["GET"])
def products():
    active_products = Product.query.filter_by(is_active=True).all()

    return jsonify(
        [
            {
                "id": product.id,
                "name": product.name,
                "description": product.description,
                "name_el": product.name_el,
                "description_el": product.description_el,
                "price": product.price,
                "category": product.category,
                "image": product.image,
                "stock": product.stock,
                "is_active": product.is_active,
            }
            for product in active_products
        ]
    )


@app.route("/api/admin/products", methods=["GET"])
@jwt_required()
def admin_products():
    all_products = Product.query.all()

    return jsonify(
        [
            {
                "id": product.id,
                "name": product.name,
                "description": product.description,
                "name_el": product.name_el,
                "description_el": product.description_el,
                "price": product.price,
                "category": product.category,
                "image": product.image,
                "stock": product.stock,
                "is_active": product.is_active,
            }
            for product in all_products
        ]
    )


def product_request():
    photo = None
    if request.mimetype == "multipart/form-data":
        request.max_content_length = 5 * 1024 * 1024 + 128 * 1024
        try:
            data = json.loads(request.form.get("product", ""))
        except ValueError:
            raise ValueError("Μη έγκυρα στοιχεία προϊόντος.")
        photo = request.files.get("photo")
    else:
        data = request.get_json()

    if not isinstance(data, dict):
        raise ValueError("Μη έγκυρα στοιχεία προϊόντος.")

    photo_path = None
    content = None
    if photo and photo.filename:
        max_size = 5 * 1024 * 1024
        content = photo.stream.read(max_size + 1)
        if len(content) > max_size:
            raise ValueError("Η φωτογραφία πρέπει να είναι έως 5 MB.")
        if content.startswith(b"\xff\xd8\xff"):
            extension = "jpg"
        elif content.startswith(b"\x89PNG\r\n\x1a\n"):
            extension = "png"
        elif content.startswith(b"RIFF") and content[8:12] == b"WEBP":
            extension = "webp"
        else:
            raise ValueError("Διάλεξε φωτογραφία JPG, PNG ή WebP.")

        directory = Path(app.instance_path) / "product-images"
        photo_path = directory / f"{uuid4().hex}.{extension}"
        data["image"] = f"/api/product-images/{photo_path.name}"

    return data, photo_path, content


@app.route("/api/products", methods=["POST"])
@jwt_required()
def add_product():
    try:
        data, photo_path, content = product_request()
    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    if not data.get("name") or "price" not in data:
        return jsonify({"error": "Συμπλήρωσε το όνομα και την τιμή του προϊόντος."}), 400

    try:
        translations = product_translations(data)
    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    new_product = Product(
        id=db.func.max(
            db.func.coalesce(db.select(db.func.max(Product.id)).scalar_subquery(), 0),
            db.func.coalesce(db.select(db.func.max(RetiredProductId.id)).scalar_subquery(), 0),
        ) + 1,
        name=data["name"],
        description=data.get("description"),
        price=data["price"],
        category=data.get("category"),
        image=data.get("image"),
        stock=data.get("stock", 0),
        **translations,
    )

    try:
        if photo_path:
            photo_path.parent.mkdir(parents=True, exist_ok=True)
            photo_path.write_bytes(content)
        db.session.add(new_product)
        db.session.commit()
    except Exception:
        db.session.rollback()
        if photo_path:
            photo_path.unlink(missing_ok=True)
        app.logger.exception("Could not save product")
        return jsonify({"error": "Δεν ήταν δυνατή η αποθήκευση του προϊόντος."}), 500

    return jsonify({"message": "Product added successfully", "id": new_product.id}), 201


@app.get("/api/product-images/<filename>")
def product_image(filename):
    response = send_from_directory(Path(app.instance_path) / "product-images", filename)
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


@app.route("/api/products/<int:product_id>", methods=["GET"])
def get_product(product_id):
    product = Product.query.filter_by(
        id=product_id,
        is_active=True,
    ).first()

    if product is None:
        return jsonify({"error": "Product not found"}), 404

    return jsonify(
        {
            "id": product.id,
            "name": product.name,
            "description": product.description,
            "name_el": product.name_el,
            "description_el": product.description_el,
            "price": product.price,
            "category": product.category,
            "image": product.image,
            "stock": product.stock,
        }
    )


def get_pickup_location():
    location = {
        "name": os.getenv("MEDUSO_PICKUP_NAME", "Meduso").strip(),
        "address": os.getenv("MEDUSO_PICKUP_ADDRESS", "Philippou 10").strip(),
        "city": os.getenv("MEDUSO_PICKUP_CITY", "Veria").strip(),
        "postal_code": os.getenv("MEDUSO_PICKUP_POSTAL_CODE", "591 32").strip(),
    }
    return location if all(location.values()) else None


@app.get("/api/checkout-options")
def checkout_options():
    return jsonify({"pickup_location": get_pickup_location()})


@app.route("/api/orders", methods=["POST"])
def create_order():
    data = request.get_json()

    if not isinstance(data, dict) or any(
        not data.get(field) for field in ("name", "email", "items")
    ):
        return jsonify({"error": "Missing required order information"}), 400

    method = data.get("delivery_method", "shipping")
    if method not in ("shipping", "pickup"):
        return jsonify({"error": "Invalid delivery method"}), 400

    address_fields = ("address", "city", "postal_code")
    delivery = get_pickup_location() if method == "pickup" else data
    if not delivery or any(not delivery.get(field) for field in address_fields):
        return jsonify({"error": "Delivery address or pickup location is unavailable"}), 400

    billing = data.get("billing_address")
    if billing is not None or method == "pickup":
        if not isinstance(billing, dict) or any(
            not isinstance(billing.get(field), str) or not billing[field].strip()
            for field in address_fields
        ):
            return jsonify({"error": "Missing billing address"}), 400
        billing = {field: billing[field].strip() for field in address_fields}

    try:
        total = 0
        order_items = []
        unavailable_product_id = None

        for item in data["items"]:
            product = db.session.get(Product, item.get("product_id"))
            quantity = item.get("quantity", 0)

            if product is None:
                unavailable_product_id = item.get("product_id")
                raise ValueError("Product not found")
            if not product.is_active:
                unavailable_product_id = product.id
                raise ValueError(f"{product.name} is no longer available")

            if not isinstance(quantity, int) or quantity <= 0:
                raise ValueError("Invalid quantity")

            if product.stock < quantity:
                unavailable_product_id = product.id

                raise ValueError(f"Not enough stock for {product.name}")

            product.stock -= quantity
            total += product.price * quantity

            order_items.append(
                OrderItem(
                    product_id=product.id,
                    product_name=product.name,
                    quantity=quantity,
                    price=product.price,
                )
            )

        new_order = Order(
            name=data["name"],
            email=data["email"],
            phone=data.get("phone", ""),
            address=delivery["address"],
            city=delivery["city"],
            postal_code=delivery["postal_code"],
            checkout_details={
                "delivery_method": method,
                "pickup_location": delivery["name"] if method == "pickup" else None,
                "billing_address": billing,
            },
            total=round(total, 2),
        )

        new_order.items = order_items

        db.session.add(new_order)
        db.session.commit()

        return (
            jsonify(
                {
                    "message": "Order created successfully",
                    "order_id": new_order.id,
                    "total": new_order.total,
                }
            ),
            201,
        )

    except ValueError as error:
        db.session.rollback()

        return (
            jsonify(
                {
                    "error": str(error),
                    "unavailable_product_id": unavailable_product_id,
                }
            ),
            400,
        )

    except Exception:
        db.session.rollback()

        return jsonify({"error": "Could not create order"}), 500


@app.route("/api/orders", methods=["GET"])
@jwt_required()
def get_orders():
    all_orders = Order.query.order_by(Order.created_at.desc()).all()

    return jsonify(
        [
            {
                "id": order.id,
                "name": order.name,
                "email": order.email,
                "phone": order.phone,
                "address": order.address,
                "city": order.city,
                "postal_code": order.postal_code,
                "checkout_details": order.checkout_details,
                "total": order.total,
                "status": order.status,
                "created_at": order.created_at.isoformat(),
                "items": [
                    {
                        "id": item.id,
                        "product_id": item.product_id,
                        "product_name": (
                            item.product_name or (item.product.name if item.product else "Unknown product")
                        ),
                        "quantity": item.quantity,
                        "price": item.price,
                    }
                    for item in order.items
                ],
            }
            for order in all_orders
        ]
    )


@app.route("/api/orders/<int:order_id>/status", methods=["PATCH"])
@jwt_required()
def update_order_status(order_id):
    order = db.session.get(Order, order_id)

    if order is None:
        return jsonify({"error": "Order not found"}), 404

    data = request.get_json()
    new_status = data.get("status") if data else None

    allowed_statuses = [
        "Pending",
        "Processing",
        "Shipped",
        "Completed",
        "Cancelled",
    ]

    if new_status not in allowed_statuses:
        return jsonify({"error": "Invalid order status"}), 400
    if order.status == "Cancelled" and new_status != "Cancelled":
        return jsonify({"error": "Cancelled orders cannot change status"}), 400

    try:
        if new_status == "Cancelled" and order.status != "Cancelled":
            for item in order.items:
                if item.product:
                    item.product.stock += item.quantity

        order.status = new_status
        db.session.commit()

        return jsonify(
            {
                "message": "Order status updated",
                "order_id": order.id,
                "status": order.status,
            }
        )

    except Exception:
        db.session.rollback()

        return jsonify({"error": "Could not update order status"}), 500


@app.route("/api/admin/login", methods=["POST"])
def admin_login():
    data = request.get_json()

    username = data.get("username", "").strip() if data else ""
    password = data.get("password", "") if data else ""

    if not username or not password:
        return jsonify({"error": "Username and password are required"}), 400

    admin = Admin.query.filter_by(username=username).first()

    if admin is None or not check_password_hash(
        admin.password_hash,
        password,
    ):
        return jsonify({"error": "Invalid username or password"}), 401

    access_token = create_access_token(
        identity=str(admin.id),
    )

    return jsonify(
        {
            "message": "Login successful",
            "access_token": access_token,
            "username": admin.username,
        }
    )


@app.route("/api/admin/accounts", methods=["GET", "POST"])
@jwt_required()
def admin_accounts():
    admin_id = get_jwt_identity()
    if db.session.get(Admin, admin_id) is None:
        return jsonify({"error": "Η σύνδεσή σου έχει λήξει."}), 401

    if admin_id != app.config["SUPER_ADMIN_ID"]:
        return jsonify({"error": "Μόνο ο υπερδιαχειριστής μπορεί να δημιουργεί διαχειριστές."}), 403

    if request.method == "GET":
        return jsonify({"can_create_admins": True})

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Συμπλήρωσε τα στοιχεία του λογαριασμού."}), 400

    username = data.get("username")
    password = data.get("password")
    if not isinstance(username, str) or not 1 <= len(username.strip()) <= 100:
        return jsonify({"error": "Το όνομα χρήστη πρέπει να έχει 1 έως 100 χαρακτήρες."}), 400
    if not isinstance(password, str) or not 12 <= len(password) <= 128 or not password.strip():
        return jsonify({"error": "Ο κωδικός πρέπει να έχει 12 έως 128 χαρακτήρες."}), 400

    username = username.strip()
    db.session.add(Admin(username=username, password_hash=generate_password_hash(password)))
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Το όνομα χρήστη χρησιμοποιείται ήδη."}), 409

    return jsonify({"username": username}), 201


def product_translations(data):
    translations = {}
    for field, limit in (("name_el", 100), ("description_el", 500)):
        if field in data:
            value = data[field]
            if not isinstance(value, str) or len(value.strip()) > limit:
                raise ValueError("Invalid Greek product text")
            translations[field] = value.strip() or None
    return translations


@app.route("/api/products/<int:product_id>", methods=["PATCH"])
@jwt_required()
def update_product(product_id):
    product = db.session.get(Product, product_id)

    if product is None:
        return jsonify({"error": "Product not found"}), 404

    try:
        data, photo_path, content = product_request()
    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    if not data:
        return jsonify({"error": "No product data provided"}), 400

    try:
        for field, value in product_translations(data).items():
            setattr(product, field, value)
        if "name" in data:
            name = data["name"].strip()

            if not name:
                raise ValueError("Product name is required")

            product.name = name

        if "description" in data:
            product.description = data["description"]

        if "price" in data:
            price = float(data["price"])

            if price < 0:
                raise ValueError("Price cannot be negative")

            product.price = price

        if "category" in data:
            product.category = data["category"]

        if "image" in data:
            product.image = data["image"]

        if "stock" in data:
            stock = int(data["stock"])

            if stock < 0:
                raise ValueError("Stock cannot be negative")

            product.stock = stock

        if photo_path:
            photo_path.parent.mkdir(parents=True, exist_ok=True)
            photo_path.write_bytes(content)
        db.session.commit()

        return jsonify(
            {
                "message": "Product updated successfully",
                "product": {
                    "id": product.id,
                    "name": product.name,
                    "description": product.description,
                    "name_el": product.name_el,
                    "description_el": product.description_el,
                    "price": product.price,
                    "category": product.category,
                    "image": product.image,
                    "stock": product.stock,
                    "is_active": product.is_active,
                },
            }
        )

    except (ValueError, TypeError) as error:
        db.session.rollback()

        return jsonify({"error": str(error)}), 400

    except Exception:
        db.session.rollback()
        if photo_path:
            photo_path.unlink(missing_ok=True)

        return jsonify({"error": "Could not update product"}), 500


@app.delete("/api/products/<int:product_id>")
@jwt_required()
def delete_product(product_id):
    product = db.session.get(Product, product_id)
    if product is None:
        return "", 204

    try:
        db.session.add(RetiredProductId(id=product_id))
        db.session.execute(
            update(OrderItem)
            .where(OrderItem.product_id == product_id)
            .values(
                product_id=None,
                product_name=db.func.coalesce(OrderItem.product_name, product.name),
            )
        )
        db.session.delete(product)
        db.session.commit()
    except Exception:
        db.session.rollback()
        app.logger.exception("Could not delete product")
        return jsonify({"error": "Δεν ήταν δυνατή η διαγραφή του προϊόντος."}), 500
    return "", 204


@app.route(
    "/api/products/<int:product_id>/active",
    methods=["PATCH"],
)
@jwt_required()
def update_product_active(product_id):
    product = db.session.get(Product, product_id)

    if product is None:
        return jsonify({"error": "Product not found"}), 404

    data = request.get_json()
    is_active = data.get("is_active") if data else None

    if not isinstance(is_active, bool):
        return jsonify({"error": "is_active must be true or false"}), 400

    try:
        product.is_active = is_active
        db.session.commit()

        return jsonify(
            {
                "message": (
                    "Product activated successfully"
                    if product.is_active
                    else "Product deactivated successfully"
                ),
                "product_id": product.id,
                "is_active": product.is_active,
            }
        )

    except Exception:
        db.session.rollback()

        return jsonify({"error": "Could not update product status"}), 500


if __name__ == "__main__":
    with app.app_context():
        db.create_all()

    app.run(debug=True, port=5000)
