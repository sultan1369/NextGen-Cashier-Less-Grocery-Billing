from database import db
from models import CustomerPurchase
from main import app

with app.app_context():

    purchases = CustomerPurchase.query.all()

    for p in purchases:
        print(p.mobile, p.total, p.payment, p.cart, p.date)