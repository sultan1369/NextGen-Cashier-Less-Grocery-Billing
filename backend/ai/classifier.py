from ultralytics import YOLO

# ================= LOAD YOLO MODEL =================
# Using COCO pretrained model (supports fruits & vegetables)

model = YOLO("yolov8n.pt")


# ================= AI SUPPORTED ITEMS =================
# These items can be detected without custom training

SUPPORTED_ITEMS = {
    "apple": {
        "price": 35,
        "unit": "piece",
        "quantity": 50
    },
    "banana": {
        "price": 15,
        "unit": "piece",
        "quantity": 80
    },
    "orange": {
        "price": 25,
        "unit": "piece",
        "quantity": 60
    },
    "broccoli": {
        "price": 40,
        "unit": "kg",
        "quantity": 25
    },
    "carrot": {
        "price": 45,
        "unit": "kg",
        "quantity": 40
    }
}


# ================= GET AI ITEMS =================
# Used by Admin Dashboard

def get_ai_items():
    return SUPPORTED_ITEMS


# ================= UPDATE AI ITEM =================
# Used by Admin Dashboard to update price & quantity

def update_ai_item(name, price, quantity):

    name = name.lower()

    if name in SUPPORTED_ITEMS:
        SUPPORTED_ITEMS[name]["price"] = float(price)
        SUPPORTED_ITEMS[name]["quantity"] = int(quantity)

    return SUPPORTED_ITEMS


# ================= DETECT ITEM =================
# Used by AI camera scanning

def detect_item(image_path):

    results = model(image_path, conf=0.4)

    for r in results:

        if r.boxes is not None and len(r.boxes.cls) > 0:

            cls_id = int(r.boxes.cls[0])
            name = r.names[cls_id].lower()

            if name in SUPPORTED_ITEMS:

                item = SUPPORTED_ITEMS[name]

                return {
                    "found": True,
                    "name": name.title(),
                    "price": item["price"],
                    "unit": item["unit"],
                    "quantity": item["quantity"]
                }

    return {
        "found": False
    }