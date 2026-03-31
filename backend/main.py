from flask import Flask
from flask_cors import CORS
from database import db

from routes.items import items_bp
from routes.billing import billing_bp
from routes.admin import admin_bp
from routes.sales import sales_bp

app = Flask(__name__)
CORS(app)

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///grocery.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db.init_app(app)

# ✅ GLOBAL CORS (handles OPTIONS automatically)
CORS(app, resources={r"/*": {"origins": "*"}})

# ✅ REGISTER BLUEPRINTS WITH PREFIX
app.register_blueprint(items_bp)              # /item, /ai-scan
app.register_blueprint(billing_bp)            # /complete-payment
app.register_blueprint(admin_bp, url_prefix="/admin")
app.register_blueprint(sales_bp, url_prefix="/admin")

# ======================================================
# 🏠 HOME ROUTE (ADDED ONLY)
# ======================================================
@app.route("/")
def home():
    return {"status": "AI Billing Backend Running"}

with app.app_context():
    db.create_all()

if __name__ == "__main__":
    app.run(debug=True)
