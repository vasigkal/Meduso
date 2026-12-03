from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from sqlalchemy.dialects.sqlite import insert
from sqlalchemy.exc import IntegrityError

from models import db, Product, StoreCategory, StoreContent


store_content = Blueprint("store_content", __name__)
DEFAULT_CATEGORIES = ("Mugs", "Scrunchies", "Bags", "Earrings")


def category_names():
    saved = db.session.scalars(db.select(StoreCategory).order_by(StoreCategory.name)).all()
    hidden = {category.key for category in saved if category.is_hidden}
    legacy = db.session.scalars(
        db.select(Product.category)
        .where(Product.category.is_not(None), Product.category != "")
        .distinct()
        .order_by(Product.category)
    )
    names = [*DEFAULT_CATEGORIES, *(category.name for category in saved), *legacy]
    return list(dict.fromkeys(name for name in names if name.casefold() not in hidden))


def category_translations():
    rows = db.session.execute(
        db.select(StoreCategory.name, StoreCategory.name_el)
        .where(StoreCategory.is_hidden.is_(False), StoreCategory.name_el.is_not(None))
    )
    return {name: name_el for name, name_el in rows}


@store_content.get("/api/store-content")
def get_store_content():
    sewing = db.session.get(StoreContent, "sewing")
    sewing_el = db.session.get(StoreContent, "sewing_el")
    return jsonify({
        "categories": category_names(),
        "categoryTranslations": category_translations(),
        "sewing": sewing.content if sewing else None,
        "sewingEl": sewing_el.content if sewing_el else None,
    })


@store_content.post("/api/admin/categories")
@jwt_required()
def add_category():
    data = request.get_json(silent=True)
    name = data.get("name") if isinstance(data, dict) else None
    name = name.strip() if isinstance(name, str) else ""
    if not name or len(name) > 50 or name.casefold() == "all":
        return jsonify({"error": "Πρόσθεσε ένα όνομα κατηγορίας έως 50 χαρακτήρες, διαφορετικό από All."}), 400
    if any(existing.casefold() == name.casefold() for existing in category_names()):
        return jsonify({"error": "Η κατηγορία υπάρχει ήδη."}), 409

    key = name.casefold()
    statement = insert(StoreCategory).values(key=key, name=name, is_hidden=False)
    statement = statement.on_conflict_do_update(
        index_elements=["key"],
        set_={"is_hidden": False},
        where=StoreCategory.is_hidden.is_(True),
    )
    try:
        result = db.session.execute(statement)
        if result.rowcount == 0:
            db.session.rollback()
            return jsonify({"error": "Η κατηγορία υπάρχει ήδη."}), 409
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Η κατηγορία υπάρχει ήδη."}), 409
    return jsonify({"categories": category_names(), "categoryTranslations": category_translations()}), 201


@store_content.put("/api/admin/categories")
@jwt_required()
def translate_category():
    data = request.get_json(silent=True)
    name = data.get("name") if isinstance(data, dict) else None
    name_el = data.get("name_el") if isinstance(data, dict) else None
    if name not in category_names() or not isinstance(name_el, str) or len(name_el.strip()) > 50:
        return jsonify({"error": "Επίλεξε κατηγορία και γράψε μετάφραση έως 50 χαρακτήρες."}), 400

    translation = name_el.strip() or None
    statement = insert(StoreCategory).values(key=name.casefold(), name=name, name_el=translation)
    db.session.execute(statement.on_conflict_do_update(
        index_elements=["key"],
        set_={"name_el": translation},
        where=StoreCategory.is_hidden.is_(False),
    ))
    db.session.commit()
    return jsonify({"categoryTranslations": category_translations()})


@store_content.delete("/api/admin/categories")
@jwt_required()
def remove_category():
    data = request.get_json(silent=True)
    name = data.get("name") if isinstance(data, dict) else None
    if not isinstance(name, str) or not name.strip():
        return jsonify({"error": "Επίλεξε κατηγορία για διαγραφή."}), 400
    remove_products = data.get("remove_products", False)
    if not isinstance(remove_products, bool):
        return jsonify({"error": "Η επιλογή διαγραφής προϊόντων δεν είναι έγκυρη."}), 400

    key = name.casefold()
    existing_name = next(
        (category for category in category_names() if category.casefold() == key), None
    )
    if existing_name is None:
        return jsonify({"categories": category_names()})

    statement = insert(StoreCategory).values(key=key, name=existing_name, is_hidden=True)
    db.session.execute(
        statement.on_conflict_do_update(index_elements=["key"], set_={"is_hidden": True})
    )
    if remove_products:
        product_categories = db.session.scalars(
            db.select(Product.category).where(Product.category.is_not(None)).distinct()
        )
        matching_names = [category for category in product_categories if category.casefold() == key]
        db.session.execute(
            db.update(Product).where(Product.category.in_(matching_names)).values(is_active=False)
        )
    db.session.commit()
    return jsonify({"categories": category_names(), "categoryTranslations": category_translations()})


@store_content.put("/api/admin/sewing")
@jwt_required()
def update_sewing():
    data = request.get_json(silent=True)
    limits = {"title": 100, "body": 1200, "buttonLabel": 50}
    if not isinstance(data, dict) or any(
        not isinstance(data.get(field), str) or not 1 <= len(data[field].strip()) <= limit
        for field, limit in limits.items()
    ):
        return jsonify({"error": "Συμπλήρωσε τον τίτλο, το κείμενο και τη λεζάντα του κουμπιού."}), 400

    language = data.get("language", "en")
    if language not in ("en", "el"):
        return jsonify({"error": "Επίλεξε έγκυρη γλώσσα."}), 400
    content = {field: data[field].strip() for field in limits}
    section = "sewing_el" if language == "el" else "sewing"
    statement = insert(StoreContent).values(section=section, content=content)
    db.session.execute(
        statement.on_conflict_do_update(index_elements=["section"], set_={"content": content})
    )
    db.session.commit()
    return jsonify({"sewingEl" if language == "el" else "sewing": content})
