import json
import re
from html import escape
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree as XML

from flask import Blueprint, Response, current_app, jsonify, redirect, request, send_from_directory
from werkzeug.utils import safe_join

from models import Product, db


seo = Blueprint("seo", __name__)
FRONTEND = Path(__file__).resolve().parents[1] / "frontend"
GREEK_CATALOG = json.loads((FRONTEND / "src/catalogGreek.json").read_text(encoding="utf-8"))
LANGUAGES = ("en", "el")
PAGES = {
    "": (
        ("Handmade Creations & Sewing Workshops", "Discover Meduso’s handmade creations and sewing workshops with Vaso in Veria."),
        ("Χειροποίητες δημιουργίες και εργαστήρια ραπτικής", "Ανακάλυψε τις χειροποίητες δημιουργίες της Μεδουσώς και τα εργαστήρια ραπτικής με τη Βάσω στη Βέροια."),
    ),
    "/products": (
        ("Handmade Creations", "Explore Meduso’s handmade bags, mugs, earrings and accessories."),
        ("Χειροποίητες δημιουργίες", "Δες τις χειροποίητες τσάντες, κούπες, σκουλαρίκια και αξεσουάρ της Μεδουσώς."),
    ),
    "/about": (
        ("About Meduso & Contact", "Meet Vaso and find Meduso’s shop address, phone number and opening hours in Veria."),
        ("Σχετικά με τη Μεδουσώ και επικοινωνία", "Γνώρισε τη Βάσω και δες τη διεύθυνση, το τηλέφωνο και το ωράριο του καταστήματος στη Βέροια."),
    ),
    "/payment": (
        ("Payment", "Information about payments at Meduso."),
        ("Πληρωμή", "Πληροφορίες για τις πληρωμές στη Μεδουσώ."),
    ),
    "/shipping": (
        ("Shipping & Pickup", "Information about delivery and store pickup at Meduso in Veria."),
        ("Αποστολή και παραλαβή", "Πληροφορίες για την αποστολή και την παραλαβή από τη Μεδουσώ στη Βέροια."),
    ),
    "/privacy-policy": (
        ("Privacy Policy", "Learn how Meduso uses personal information."),
        ("Πολιτική απορρήτου", "Μάθε πώς χρησιμοποιεί η Μεδουσώ τα προσωπικά δεδομένα."),
    ),
    "/terms-of-use": (
        ("Terms of Use", "Read the terms for using and shopping at Meduso."),
        ("Όροι χρήσης", "Διάβασε τους όρους χρήσης και αγορών της Μεδουσώς."),
    ),
}
PRIVATE = {"/cart", "/checkout"}
ADMIN = {"/admin", "/admin/products", "/admin/orders", "/admin/content", "/admin/login"}
DISCOVERY_PAGES = ("", "/products", "/about")
PRODUCT_PATH = re.compile(r"/products/([1-9][0-9]{0,18})")


def public_origin():
    try:
        url = urlsplit(current_app.config.get("PUBLIC_SITE_URL", ""))
    except ValueError:
        return ""
    if url.scheme in ("http", "https") and url.netloc and not url.username and not url.password and url.path in ("", "/") and not url.query and not url.fragment:
        return f"{url.scheme}://{url.netloc}"
    return ""


def localized_product(product, language):
    if language == "en":
        return product.name, product.description
    return (
        product.name_el or GREEK_CATALOG.get(product.name),
        product.description_el or GREEK_CATALOG.get(product.description),
    )


def product_languages(product):
    name, description = localized_product(product, "el")
    return LANGUAGES if name and (description or not product.description) else ("en",)


def product_image_url(origin, image):
    if not image:
        return ""
    try:
        url = urljoin(origin + "/", image)
        parsed = urlsplit(url)
        return url if parsed.scheme in ("http", "https") and parsed.netloc else ""
    except ValueError:
        return ""


def page_metadata(path, filtered=False):
    parts = path.rstrip("/").split("/", 2)
    language = parts[1] if len(parts) > 1 and parts[1] in LANGUAGES else "en"
    suffix = f"/{parts[2]}" if len(parts) == 3 else ""
    is_localized = len(parts) > 1 and parts[1] in LANGUAGES
    origin = public_origin()
    greek = language == "el"
    brand = "Μεδουσώ" if greek else "Meduso"
    data = {"language": language, "title": brand, "robots": "noindex,follow", "status": 200}

    if path.rstrip("/") in ADMIN:
        data["title"] = "Store administration | Meduso"
        return data
    if is_localized and suffix in PRIVATE:
        title = {"en": {"/cart": "Your Cart", "/checkout": "Checkout"},
                 "el": {"/cart": "Το καλάθι σου", "/checkout": "Ολοκλήρωση παραγγελίας"}}
        data["title"] = f"{title[language][suffix]} | {brand}"
        return data

    languages = LANGUAGES
    indexable = suffix in DISCOVERY_PAGES
    match = PRODUCT_PATH.fullmatch(suffix)
    product = None
    if is_localized and match and int(match[1]) <= 9223372036854775807:
        product = db.session.scalar(
            db.select(Product).where(Product.id == int(match[1]), Product.is_active.is_(True))
        )
    if product:
        languages = product_languages(product)
        name, description = localized_product(product, language)
        title = name or product.name
        description = description or product.description
        indexable = language in languages
    elif is_localized and suffix in PAGES:
        title, description = PAGES[suffix][greek]
    else:
        data["title"] = f"{'Η σελίδα δεν βρέθηκε' if greek else 'Page not found'} | {brand}"
        data["status"] = 404
        return data

    data["title"] = f"{title} | {brand}"
    data["description"] = " ".join((description or "").split())
    if not origin or not indexable:
        return data

    canonical = f"{origin}/{language}{suffix}"
    data["canonical"] = canonical
    if filtered:
        return data

    data["robots"] = "index,follow"
    data["alternates"] = {code: f"{origin}/{code}{suffix}" for code in languages}
    data["alternates"]["x-default"] = f"{origin}/en{suffix}"
    if product:
        image = product_image_url(origin, product.image)
        data["schema"] = {
            "@context": "https://schema.org",
            "@type": "Product",
            "name": title,
            "description": data["description"],
            "sku": str(product.id),
            **({"image": image} if image else {}),
            "offers": {
                "@type": "Offer", "url": canonical, "price": product.price,
                "priceCurrency": "EUR",
                "availability": f"https://schema.org/{'InStock' if (product.stock or 0) > 0 else 'OutOfStock'}",
            },
        }
    return data


def head_tags(data):
    def meta(name, value):
        return f'<meta data-page-seo name="{name}" content="{escape(value, quote=True)}">'

    tags = [meta("robots", data["robots"])]
    if data.get("description"):
        tags.append(meta("description", data["description"]))
    if data.get("canonical"):
        tags.append(f'<link data-page-seo rel="canonical" href="{escape(data["canonical"], quote=True)}">')
    for language, url in data.get("alternates", {}).items():
        tags.append(f'<link data-page-seo rel="alternate" hreflang="{language}" href="{escape(url, quote=True)}">')
    if data.get("schema"):
        payload = json.dumps(data["schema"], ensure_ascii=False).replace("<", "\\u003c")
        tags.append(f'<script data-page-seo type="application/ld+json">{payload}</script>')
    return "\n    ".join(tags)


@seo.get("/api/page-seo")
def seo_metadata():
    return jsonify(page_metadata(request.args.get("path", ""), request.args.get("filtered") == "1"))


@seo.get("/robots.txt")
def robots():
    origin = public_origin()
    text = f"User-agent: *\nAllow: /\nSitemap: {origin}/sitemap.xml\n" if origin else "User-agent: *\nDisallow: /\n"
    return Response(text, mimetype="text/plain")


@seo.get("/sitemap.xml")
def sitemap():
    origin = public_origin()
    if not origin:
        return Response(status=404)
    root = XML.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    paths = [(path, LANGUAGES) for path in DISCOVERY_PAGES]
    paths.extend(
        (f"/products/{product.id}", product_languages(product))
        for product in db.session.scalars(
            db.select(Product).where(Product.is_active.is_(True)).order_by(Product.id)
        )
    )
    for path, languages in paths:
        for language in languages:
            XML.SubElement(XML.SubElement(root, "url"), "loc").text = f"{origin}/{language}{path}"
    return Response(XML.tostring(root, encoding="utf-8", xml_declaration=True), mimetype="application/xml")


def storefront(path):
    dist = Path(current_app.config.get("FRONTEND_DIST", FRONTEND / "dist"))
    index = dist / "index.html"
    if not index.is_file():
        return jsonify({"message": "Meduso API is running"}) if not path else ("Not found", 404)

    if path.startswith("api/"):
        return jsonify({"error": "Not found"}), 404
    asset = safe_join(str(dist), path)
    if path and asset and Path(asset).is_file() and path != "index.html":
        return send_from_directory(dist, path)

    suffix = "/" + path.strip("/") if path.strip("/") else ""
    if suffix in PAGES or suffix in PRIVATE or PRODUCT_PATH.fullmatch(suffix) or path == "index.html":
        target = "/en" if path == "index.html" else "/en" + suffix
        if request.query_string:
            target += "?" + request.query_string.decode("latin-1")
        return redirect(target, code=301)
    if path.endswith("/") and suffix != "/":
        return redirect(suffix + ("?" + request.query_string.decode("latin-1") if request.query_string else ""), code=301)

    data = page_metadata(suffix, any(key in request.args for key in ("category", "search")))
    html = index.read_text(encoding="utf-8")
    html = html.replace('<html lang="en">', f'<html lang="{data["language"]}">', 1)
    html = html.replace("<title>Meduso</title>", f"<title>{escape(data['title'])}</title>", 1)
    html = html.replace("</head>", f"    {head_tags(data)}\n  </head>", 1)
    return Response(html, status=data["status"], mimetype="text/html")


@seo.get("/<path:path>")
def public_page(path):
    return storefront(path)
