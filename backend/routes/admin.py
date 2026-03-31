from flask import Blueprint, request, jsonify
from models import Item, CustomerPurchase
from database import db
from ai.classifier import get_ai_items, update_ai_item
from models import PromoMessage

admin_bp = Blueprint("admin", __name__)
ADMIN_CODE = "159"


# ================= ADMIN LOGIN =================
@admin_bp.route("/login", methods=["POST"])
def admin_login():
    data = request.get_json(silent=True) or {}

    if data.get("code") == ADMIN_CODE:
        return jsonify({"success": True})

    return jsonify({"error": "Invalid Admin Code"}), 401


# ================= ADD ITEM =================
@admin_bp.route("/add-item", methods=["POST"])
def add_item():
    data = request.get_json(silent=True) or {}

    if data.get("code") != ADMIN_CODE:
        return jsonify({"error": "Unauthorized"}), 401

    barcode = data.get("barcode")
    name = data.get("name")
    price = data.get("price")
    quantity = data.get("quantity")

    if not all([barcode, name, price, quantity]):
        return jsonify({"error": "Missing fields"}), 400

    item = Item.query.filter_by(barcode=barcode).first()

    if item:
        # update existing
        item.name = name
        item.price = price
        item.quantity = quantity
    else:
        # create new
        item = Item(
            barcode=barcode,
            name=name,
            price=price,
            quantity=quantity
        )
        db.session.add(item)

    db.session.commit()
    return jsonify({"success": True})


# ================= ALL ITEMS =================
@admin_bp.route("/items", methods=["GET"])
def get_items():
    if request.args.get("code") != ADMIN_CODE:
        return jsonify({"error": "Unauthorized"}), 401

    items = Item.query.all()
    return jsonify([i.to_dict() for i in items])


# ================= CUSTOMERS =================
@admin_bp.route("/customers", methods=["GET"])
def get_customers():
    if request.args.get("code") != ADMIN_CODE:
        return jsonify({"error": "Unauthorized"}), 401

    purchases = CustomerPurchase.query.order_by(CustomerPurchase.date.desc()).all()
    return jsonify([p.to_dict() for p in purchases])


from collections import defaultdict
import json


# ================= ANALYTICS =================
from datetime import datetime, timedelta
from collections import defaultdict
import json

@admin_bp.route("/analytics", methods=["GET"])
def analytics():

    if request.args.get("code") != ADMIN_CODE:
        return jsonify({"error": "Unauthorized"}), 401

    range_type = request.args.get("range", "today")
    month = request.args.get("month")

    purchases = CustomerPurchase.query.all()

    now = datetime.utcnow()

    filtered = []

    for p in purchases:

        if range_type == "today":
            if p.date.date() == now.date():
                filtered.append(p)

        elif range_type == "week":
            if now - p.date <= timedelta(days=7):
                filtered.append(p)

        elif range_type == "month":
            if month:
                if p.date.month == int(month):
                    filtered.append(p)
            else:
                if p.date.month == now.month:
                    filtered.append(p)

        else:
            filtered.append(p)

    total_sales = sum(p.total for p in filtered)

    product_sales = defaultdict(int)

    for p in filtered:

        if p.items:
            cart = json.loads(p.items)

            for item in cart:
                product_sales[item["name"]] += item["qty"]

    best_selling = [
        {"item": k, "sold": v}
        for k, v in product_sales.items()
    ]

    return jsonify({
        "total_sales": total_sales,
        "best_selling": best_selling
    })
# ================= BULK PRODUCT UPLOAD =================
@admin_bp.route("/bulk-upload", methods=["POST"])
def bulk_upload():

    data = request.get_json(silent=True) or {}

    if data.get("code") != ADMIN_CODE:
        return jsonify({"error": "Unauthorized"}), 401

    products = data.get("products", [])

    if not products:
        return jsonify({"error": "No products provided"}), 400

    for p in products:

        barcode = p.get("barcode")
        name = p.get("name")
        price = p.get("price")
        quantity = p.get("quantity")

        if not all([barcode, name, price, quantity]):
            continue

        item = Item.query.filter_by(barcode=barcode).first()

        if item:
            # update existing item
            item.name = name
            item.price = price
            item.quantity = quantity
        else:
            # create new item
            new_item = Item(
                barcode=barcode,
                name=name,
                price=price,
                quantity=quantity
            )
            db.session.add(new_item)

    db.session.commit()

    return jsonify({"success": True})

# ================= AI ITEMS =================
@admin_bp.route("/ai-items", methods=["GET"])
def get_ai_supported_items():

    if request.args.get("code") != ADMIN_CODE:
        return jsonify({"error": "Unauthorized"}), 401

    return jsonify(get_ai_items())

# ================= UPDATE AI ITEM =================
@admin_bp.route("/update-ai-item", methods=["POST"])
def update_ai_supported_item():

    data = request.get_json()

    if data.get("code") != ADMIN_CODE:
        return jsonify({"error": "Unauthorized"}), 401

    name = data.get("name")
    price = data.get("price")
    quantity = data.get("quantity")

    update_ai_item(name, price, quantity)

    return jsonify({"success": True})

@admin_bp.route("/delete-item", methods=["POST"])
def delete_item():

    data = request.get_json()

    if data.get("code") != ADMIN_CODE:
        return jsonify({"error": "Unauthorized"}), 401

    barcode = data.get("barcode")

    item = Item.query.filter_by(barcode=barcode).first()

    if not item:
        return jsonify({"error": "Item not found"}), 404

    db.session.delete(item)
    db.session.commit()

    return jsonify({"success": True})

@admin_bp.route("/add-promo", methods=["POST"])
def add_promo():

    data = request.get_json()
    text = data.get("text")

    promo = PromoMessage(text=text)

    db.session.add(promo)
    db.session.commit()

    return jsonify({"success": True})

@admin_bp.route("/get-promos", methods=["GET"])
def get_promos():

    promos = PromoMessage.query.filter_by(active=1).all()

    return jsonify([
        {"id": p.id, "text": p.text}
        for p in promos
    ])

@admin_bp.route("/delete-promo", methods=["POST"])
def delete_promo():

    data = request.get_json()
    pid = data.get("id")

    promo = PromoMessage.query.get(pid)

    if promo:
        db.session.delete(promo)
        db.session.commit()

    return jsonify({"success": True})

@admin_bp.route("/update-promo", methods=["POST"])
def update_promo():

    data = request.get_json()
    pid = data.get("id")
    text = data.get("text")

    promo = PromoMessage.query.get(pid)

    if promo:
        promo.text = text
        db.session.commit()

    return jsonify({"success": True})