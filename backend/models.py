from database import db
from datetime import datetime
import json


class Item(db.Model):
    __tablename__ = "item"

    barcode = db.Column(db.String, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    price = db.Column(db.Float, nullable=False)
    quantity = db.Column(db.Integer, nullable=False)

    def to_dict(self):
        return {
            "barcode": self.barcode,
            "name": self.name,
            "price": self.price,
            "quantity": self.quantity
        }


class CustomerPurchase(db.Model):

    __tablename__ = "customer_purchase"

    id = db.Column(db.Integer, primary_key=True)
    mobile = db.Column(db.String(15))
    total = db.Column(db.Float)
    payment = db.Column(db.String(20))
    date = db.Column(db.DateTime)

    items = db.Column(db.Text)

    def to_dict(self):
        import json
        return {
            "mobile": self.mobile,
            "total": self.total,
            "payment": self.payment,
            "date": self.date.strftime("%Y-%m-%d %H:%M:%S"),
            "items": json.loads(self.items)
        }
    

class PromoMessage(db.Model):
    __tablename__ = "promo_messages"

    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.String(255))
    active = db.Column(db.Integer, default=1)