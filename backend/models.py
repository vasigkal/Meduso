from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class Product(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    description = db.Column(db.String(500))
    name_el = db.Column(db.String(100))
    description_el = db.Column(db.String(500))
    price = db.Column(db.Float, nullable=False)
    category = db.Column(db.String(50))
    image = db.Column(db.String(300))
    stock = db.Column(db.Integer, default=0)
    is_active = db.Column(
    db.Boolean,
    nullable=False,
    default=True,
    server_default="1",
)

class RetiredProductId(db.Model):
    id = db.Column(db.Integer, primary_key=True)


class StoreCategory(db.Model):
    key = db.Column(db.String(150), primary_key=True)
    name = db.Column(db.String(50), nullable=False)
    name_el = db.Column(db.String(50))
    is_hidden = db.Column(db.Boolean, nullable=False, default=False, server_default="0")


class StoreContent(db.Model):
    section = db.Column(db.String(50), primary_key=True)
    content = db.Column(db.JSON, nullable=False)


class Order(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False)
    phone = db.Column(db.String(30))
    address = db.Column(db.String(200), nullable=False)
    city = db.Column(db.String(100), nullable=False)
    postal_code = db.Column(db.String(20), nullable=False)
    checkout_details = db.Column(db.JSON, nullable=True)
    total = db.Column(db.Float, nullable=False)
    status = db.Column(
    db.String(30),
    nullable=False,
    default="Pending",
    server_default="Pending",
)
    created_at = db.Column(db.DateTime, server_default=db.func.now())

    items = db.relationship(
        "OrderItem",
        backref="order",
        cascade="all, delete-orphan",
    )


class OrderItem(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(
        db.Integer,
        db.ForeignKey("order.id"),
        nullable=False,
    )
    product_id = db.Column(
        db.Integer,
        db.ForeignKey("product.id", ondelete="SET NULL"),
        nullable=True,
    )
    product_name = db.Column(db.String(100))
    quantity = db.Column(db.Integer, nullable=False)
    price = db.Column(db.Float, nullable=False)
    product = db.relationship("Product")

class Admin(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(
        db.String(100),
        unique=True,
        nullable=False,
    )
    password_hash = db.Column(
        db.String(255),
        nullable=False,
    )
