import os

from flask_jwt_extended import (
    JWTManager,
    create_access_token,
    jwt_required,
)
from werkzeug.security import check_password_hash
from sqlalchemy import update
from flask import Flask, jsonify, request
from flask_cors import CORS
from models import db, Product, Order, OrderItem, Admin

app = Flask(__name__)

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///shop.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["JWT_SECRET_KEY"] = os.environ.get(
    "JWT_SECRET_KEY",
    "meduso-development-secret-change-before-deployment",
)

db.init_app(app)
jwt = JWTManager(app)
CORS(app)


@app.route("/")
def home():
    return jsonify({"message": "Meduso API is running"})


@app.route("/api/products", methods=["GET"])
def products():
    active_products = Product.query.filter_by(is_active=True).all()

    return jsonify(
        [
            {
                "id": product.id,
                "name": product.name,
                "description": product.description,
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
                "price": product.price,
                "category": product.category,
                "image": product.image,
                "stock": product.stock,
                "is_active": product.is_active,
            }
            for product in all_products
        ]
    )


@app.route("/api/products", methods=["POST"])
@jwt_required()
def add_product():
    data = request.get_json()

    new_product = Product(
        name=data["name"],
        description=data.get("description"),
        price=data["price"],
        category=data.get("category"),
        image=data.get("image"),
        stock=data.get("stock", 0),
    )

    db.session.add(new_product)
    db.session.commit()

    return jsonify({"message": "Product added successfully", "id": new_product.id}), 201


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
            "price": product.price,
            "category": product.category,
            "image": product.image,
            "stock": product.stock,
        }
    )


@app.route("/api/orders", methods=["POST"])
def create_order():
    data = request.get_json()

    required_fields = [
        "name",
        "email",
        "address",
        "city",
        "postal_code",
        "items",
    ]

    if not data or any(not data.get(field) for field in required_fields):
        return jsonify({"error": "Missing required order information"}), 400

    try:
        total = 0
        order_items = []
        unavailable_product_id = None

        for item in data["items"]:
            product = db.session.get(Product, item.get("product_id"))
            quantity = item.get("quantity", 0)

            if product is None:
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
                    quantity=quantity,
                    price=product.price,
                )
            )

        new_order = Order(
            name=data["name"],
            email=data["email"],
            phone=data.get("phone", ""),
            address=data["address"],
            city=data["city"],
            postal_code=data["postal_code"],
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
                "total": order.total,
                "status": order.status,
                "created_at": order.created_at.isoformat(),
                "items": [
                    {
                        "product_id": item.product_id,
                        "product_name": (
                            item.product.name if item.product else "Unknown product"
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


@app.route("/api/products/<int:product_id>", methods=["PATCH"])
@jwt_required()
def update_product(product_id):
    product = db.session.get(Product, product_id)

    if product is None:
        return jsonify({"error": "Product not found"}), 404

    data = request.get_json()

    if not data:
        return jsonify({"error": "No product data provided"}), 400

    try:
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

        db.session.commit()

        return jsonify(
            {
                "message": "Product updated successfully",
                "product": {
                    "id": product.id,
                    "name": product.name,
                    "description": product.description,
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

        return jsonify({"error": "Could not update product"}), 500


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
