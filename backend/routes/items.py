from flask import Blueprint, request, jsonify
from models import Item
from ai.classifier import detect_item
import os

# ✅ SINGLE blueprint (IMPORTANT)
items_bp = Blueprint("items", __name__)

# ======================================================
# 📦 BARCODE ITEM FETCH (UNCHANGED)
# ======================================================
@items_bp.route("/item", methods=["POST"])
def get_item():
    data = request.get_json(silent=True)
    if not data:
        return jsonify({"found": False}), 400

    barcode = data.get("barcode")
    if not barcode:
        return jsonify({"found": False}), 400

    item = Item.query.filter_by(barcode=barcode).first()
    if not item:
        return jsonify({"found": False})

    return jsonify({
        "found": True,
        "item": item.to_dict()
    })


# ======================================================
# 🤖 AI SCAN (NEW – ADDED ONLY)
# ======================================================
@items_bp.route("/ai-scan", methods=["POST"])
def ai_scan():
    if "image" not in request.files:
        return jsonify({"found": False, "error": "No image uploaded"}), 400

    image = request.files["image"]
    path = "temp.jpg"
    image.save(path)

    try:
        result = detect_item(path)
    except Exception as e:
        os.remove(path)
        return jsonify({
            "found": False,
            "error": str(e)
        }), 500

    os.remove(path)
    return jsonify(result), 200
