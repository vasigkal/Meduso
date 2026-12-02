from app import app
from models import Product, db


PRODUCTS = [
    ("Painted Face Bag", "A colorful bag featuring an expressive painted face.", 38, "Bags", "/hero/paint-face-bag.png"),
    ("Sunshine Bag", "A bright yellow and orange bag for everyday adventures.", 32, "Bags", "/hero/yellow-orange-bag.png"),
    ("Green Pouch", "A green pouch to keep your essentials together.", 24, "Bags", "/hero/green-bag-pouch.png"),
    ("Purple and Cyan Mug", "A colorful mug to brighten your daily coffee or tea.", 18, "Mugs", "/hero/mug-purple-cyan.png"),
    ("Red and Cyan Scrunchie", "A playful scrunchie in red and cyan.", 9, "Scrunchies", "/hero/scrunchie-red-cyan.png"),
    ("Blue Earrings", "A pair of blue earrings for a colorful finishing touch.", 16, "Earrings", "/hero/blue-earrings.png"),
    ("Yellow Pyramid Earrings", "A pair of yellow pyramid earrings with a bold shape.", 16, "Earrings", "/hero/yellow-pyramid-earrings.png"),
    ("Blue and Red Cushions", "Colorful cushions in blue and red for your space.", 35, "Wall Pillows", "/hero/wall-pillows-blue-red.png"),
]


with app.app_context():
    db.create_all()
    existing_images = {product.image for product in Product.query.all()}
    for name, description, price, category, image in PRODUCTS:
        if image not in existing_images:
            db.session.add(Product(
                name=name,
                description=description,
                price=price,
                category=category,
                image=image,
                stock=1,
            ))
    db.session.commit()
