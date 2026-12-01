from sqlalchemy import text

from app import app
from models import db


with app.app_context():
    columns = db.session.execute(
        text("PRAGMA table_info('order')")
    ).fetchall()

    status_exists = any(
        column[1] == "status"
        for column in columns
    )

    if status_exists:
        print("Status column already exists.")
    else:
        db.session.execute(
            text(
                """
                ALTER TABLE "order"
                ADD COLUMN status VARCHAR(30)
                NOT NULL DEFAULT 'Pending'
                """
            )
        )

        db.session.commit()
        print("Status column added successfully.")
        