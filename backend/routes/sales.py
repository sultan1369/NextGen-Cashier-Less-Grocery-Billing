from flask import Blueprint, request, jsonify
from models import Item, CustomerPurchase
from database import db
import json

sales_bp = Blueprint("sales", __name__)

@sales_bp.route("/complete-payment", methods=["POST"])
def complete_payment():
    data = request.get_json()

    for i in data["cart"]:
        item = Item.query.filter_by(barcode=i["barcode"]).first()
        if item:
            item.quantity -= i["qty"]

    purchase = CustomerPurchase(
        mobile=data["mobile"],
        total=data["total"],
        payment=data["payment"],
        items=json.dumps(data["cart"])
    )

    db.session.add(purchase)
    db.session.commit()

    return jsonify({"success": True})