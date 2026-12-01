from sqlalchemy import text

from app import app
from models import db


with app.app_context():
    columns = db.session.execute(
        text("PRAGMA table_info('product')")
    ).fetchall()

    is_active_exists = any(
        column[1] == "is_active"
        for column in columns
    )

    if is_active_exists:
        print("is_active column already exists.")
    else:
        db.session.execute(
            text(
                """
                ALTER TABLE product
                ADD COLUMN is_active BOOLEAN
                NOT NULL DEFAULT 1
                """
            )
        )

        db.session.commit()
        print("is_active column added successfully.")