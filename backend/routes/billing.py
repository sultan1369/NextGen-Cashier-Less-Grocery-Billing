from flask import Blueprint, request, jsonify
from models import Item, CustomerPurchase
from database import db
from datetime import datetime
import json

billing_bp = Blueprint("billing", __name__)

@billing_bp.route("/complete-payment", methods=["POST"])
def complete_payment():

    data = request.get_json(silent=True) or {}

    mobile = data.get("mobile")
    cart = data.get("cart", [])
    total = data.get("total")
    payment = data.get("payment")

    if not all([mobile, cart, total, payment]):
        return jsonify({"error": "Invalid payment data"}), 400

    # 🔻 Reduce stock automatically
    for item in cart:

        db_item = Item.query.filter_by(barcode=item["barcode"]).first()

        if db_item:
            db_item.quantity -= item["qty"]

            if db_item.quantity < 0:
                db_item.quantity = 0

    # 🧾 Save purchase
    purchase = CustomerPurchase(
    mobile=mobile,
    total=total,
    payment=payment,
    items=json.dumps(cart),
    date=datetime.now()
    )

    db.session.add(purchase)
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Payment completed"
    })