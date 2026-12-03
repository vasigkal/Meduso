from app import app
from models import db
from sqlalchemy import inspect, text

with app.app_context():
    db.create_all()
    with db.engine.begin() as connection:
        connection.exec_driver_sql("BEGIN IMMEDIATE")
        product_columns = {column["name"] for column in inspect(connection).get_columns("product")}
        if "name_el" not in product_columns:
            connection.exec_driver_sql("ALTER TABLE product ADD COLUMN name_el VARCHAR(100)")
        if "description_el" not in product_columns:
            connection.exec_driver_sql("ALTER TABLE product ADD COLUMN description_el VARCHAR(500)")
        columns = inspect(connection).get_columns("order")
        if all(column["name"] != "checkout_details" for column in columns):
            connection.execute(text('ALTER TABLE "order" ADD COLUMN checkout_details JSON'))
        category_columns = {
            column["name"] for column in inspect(connection).get_columns("store_category")
        }
        if "key" not in category_columns:
            connection.execute(text('ALTER TABLE store_category ADD COLUMN "key" VARCHAR(150)'))
            names = connection.scalars(text("SELECT name FROM store_category")).all()
            for name in names:
                connection.execute(
                    text('UPDATE store_category SET "key" = :key WHERE name = :name'),
                    {"key": name.casefold(), "name": name},
                )
            connection.execute(text('CREATE UNIQUE INDEX store_category_key ON store_category ("key")'))
        if "is_hidden" not in category_columns:
            connection.execute(text("ALTER TABLE store_category ADD COLUMN is_hidden BOOLEAN NOT NULL DEFAULT 0"))
        if "name_el" not in category_columns:
            connection.exec_driver_sql("ALTER TABLE store_category ADD COLUMN name_el VARCHAR(50)")
        item_columns = {
            column["name"]: column for column in inspect(connection).get_columns("order_item")
        }
        if not item_columns["product_id"]["nullable"] or "product_name" not in item_columns:
            snapshot = "COALESCE(item.product_name, product.name)" if "product_name" in item_columns else "product.name"
            connection.exec_driver_sql("""
                CREATE TABLE order_item_new (
                    id INTEGER PRIMARY KEY,
                    order_id INTEGER NOT NULL REFERENCES "order"(id),
                    product_id INTEGER REFERENCES product(id) ON DELETE SET NULL,
                    product_name VARCHAR(100),
                    quantity INTEGER NOT NULL,
                    price FLOAT NOT NULL
                )
            """)
            connection.exec_driver_sql(f"""
                INSERT INTO order_item_new (id, order_id, product_id, product_name, quantity, price)
                SELECT item.id, item.order_id, product.id, {snapshot}, item.quantity, item.price
                FROM order_item AS item LEFT JOIN product ON product.id = item.product_id
            """)
            connection.exec_driver_sql("DROP TABLE order_item")
            connection.exec_driver_sql("ALTER TABLE order_item_new RENAME TO order_item")
    print("Database tables created successfully.")
