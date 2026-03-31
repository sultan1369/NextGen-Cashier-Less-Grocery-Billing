## 🛒 Smart Retail Cashier-less Billing & Analytics System

_An AI-powered retail billing solution that enables barcode scanning, AI-based product detection, automated billing, and real-time analytics._
Designed to eliminate billing queues and provide a fast, smart, and seamless shopping experience.

---

## 🚀 Features

🧾 Billing System

- Barcode-based product scanning
- AI-powered product detection (YOLOv8)
- Real-time cart management
- Automatic bill generation with:
  - Discount (5%)
  - CGST & SGST calculation
- Multiple payment methods:
  - UPI
  - Cash
  - Card

---

## 🤖 AI Product Detection

- Detects items without barcode using camera
- Supports fruits, vegetables, and loose items
- Uses YOLOv8 + OpenCV
- Dynamic quantity selection

---

## 📦 Inventory Management (Admin)

- Add / Edit / Delete products
- Bulk upload via CSV
- Auto barcode-based product lookup (API)
- Real-time stock updates after purchase

---

## 📊 Analytics Dashboard

- Total sales overview
- Best-selling products
- Line chart (sales trend)
- Bar chart (product performance)
- Pie chart (sales distribution)
- Export analytics as image (PNG)

---

## 👥 Customer Management

- Track customer purchases via mobile number
- View visit count and total spending
- Detailed bill history with:
  - Items
  - Taxes
  - Payment method

---

## 🎁 Smart Wallet System

- Cashback on every purchase
- Wallet balance tracking
- Auto deduction during checkout

---

## 📢 Promo & Offers System

- Admin can:
  - Add promos
  - Edit promos
  - Delete promos
- Dynamic promo display in billing screen
- Smooth animated promo transitions

---

## 💬 AI Help Bot

- Smart assistant for user guidance
- Multi-response system (non-repetitive)
- Handles queries:
  - Barcode
  - AI scan
  - Payment
  - Errors
  - Cart usage

---

## _📷 Barcode & Ai Scan using DroidCam (Installation of DroidCam process Below 👇)_

---

## 🏗️ Tech Stack

Frontend

- React.js (Vite)
- Tailwind CSS / Glass UI
- Framer Motion (animations)
- Recharts (analytics charts)
- Axios (API calls)

---

Backend

- Flask (Python)
- Flask-RESTful APIs
- Flask-CORS

---

Database

- SQLite / MySQL
- SQLAlchemy ORM

---

AI / ML

- YOLOv8 (object detection)
- OpenCV (image processing)

---

Tools & Integrations

- ZXing (Barcode Scanner)
- HTML2Canvas (export charts)
- PapaParse (CSV handling)

---

## 📂 Project Structure

A-CASHIERLESS-GROCERY/
│
├── backend/
│   │
│   ├── ai/                          # 🤖 AI MODULE
│   │   ├── datasets/
│   │   │   └── fruits/
│   │   │
│   │   ├── models/
│   │   │   └── yolo_grocery.pt
│   │   │
│   │   ├── classifier.py
│   │   ├── train.py
│   │   └── dacnet_placeholder.py
│   │
│   ├── instance/                   # 🗄 DATABASE FILES
│   │   ├── grocery.db
│   │   └── store.db
│   │
│   ├── routes/                     # 🔌 API ROUTES
│   │   ├── admin.py
│   │   ├── billing.py
│   │   ├── items.py
│   │   └── sales.py
│   │
│   ├── __pycache__/
│   ├── venv/
│   │
│   ├── database.py                 # DB connection
│   ├── models.py                   # Models (items, customers, promos)
│   ├── main.py                     # 🚀 Entry point
│   ├── check_db.py                 # Debug script
│   │
│   ├── requirements.txt
│   │
│   ├── yolov5su.pt                 # ⚠️ Move → ai/models/
│   └── yolov8n.pt                  # ⚠️ Move → ai/models/
│
├── frontend/
│   │
│   ├── public/
│   │
│   ├── src/
│   │   │
│   │   ├── assets/                 # Images / icons
│   │   │
│   │   ├── components/             # ♻️ Reusable UI
│   │   │   ├── AdminItemForm.jsx
│   │   │   ├── AdminItemTable.jsx
│   │   │   ├── CartStack.jsx
│   │   │   ├── HelpBot.jsx
│   │   │   ├── HelpBot.css
│   │   │   ├── ItemCard.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Receipt.jsx
│   │   │   └── UPIModal.jsx
│   │   │
│   │   ├── pages/                  # 📄 Main Screens
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── AdminLogin.jsx
│   │   │   └── Billing.jsx
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   │   ├── styles/                 # 🎨 Styles
│   │   │   ├── App.css
│   │   │   ├── index.css
│   │   │   └── styles.css
│   │
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── eslint.config.js
│
│   ├── node_modules/
│   └── README.md
│
├── .gitignore
└── README.md                      # Main project README
---

## ⚙️ Installation & Setup

🔹 Backend Setup

cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt

🔹 Run Backend

python main.py

---

🔹 Frontend Setup

cd frontend
npm install
npm run dev

---

## 🌐 API Endpoints

Admin

- "GET /admin/items"
- "POST /admin/add-item"
- "POST /admin/delete-item"
- "GET /admin/analytics"
- "GET /admin/customers"

Promo System

- "GET /admin/get-promos"
- "POST /admin/add-promo"
- "POST /admin/update-promo"
- "POST /admin/delete-promo"

Billing

- "POST /billing/complete-payment"
- "POST /item" (barcode lookup)
- "POST /ai-scan"

---

## 📊 Key Highlights

- ⚡ Real-time billing system
- 🤖 AI-powered product recognition
- 📈 Advanced analytics dashboard
- 🛒 Cashier-less shopping experience
- 🎯 SaaS-ready architecture (multi-store scalable)

---

## 💡 Future Enhancements

- Multi-store SaaS support
- Subscription plans (Basic / Pro / Enterprise)
- AI theft detection (object tracking)
- Voice-enabled assistant
- Cloud deployment (AWS / Render)

---

## 📷 DroidCam Setup & Installation Guide (For Barcode / AI Camera)

To enable camera functionality (Barcode Scan & AI Scan) using your mobile device, you can use DroidCam as a virtual webcam.

---

🔹 Step 1: Install DroidCam

📱 On Mobile (Android)

1. Open Google Play Store
2. Search for DroidCam
3. Install the app: DroidCam – Webcam for PC

---

💻 On PC (Windows)

1. Go to official website:
   👉 https://www.dev47apps.com/
2. Download DroidCam Client for Windows
3. Install the software
4. Restart your PC (recommended)

---

🔹 Step 2: Connect Mobile Camera to PC

📡 Option 1: WiFi (Recommended)

1. Connect PC and Mobile to same WiFi
2. Open DroidCam app on mobile
3. Note:
   - IP Address (e.g., "xxx.xxx.xx.xx")
   - Port (default: "xxxx")
4. Open DroidCam Client on PC
5. Enter:
   - Device IP
   - Port
6. Click Start

---

🔌 Option 2: USB (More Stable)

1. Enable USB Debugging on your phone
2. Connect phone via USB cable
3. Open DroidCam on mobile
4. Open DroidCam Client on PC
5. Select USB option
6. Click Start

---

🔹 Step 3: Verify Camera Connection

- Open Camera App (Windows) or browser
- Select DroidCam Source
- You should see mobile camera feed

---

🔹 Step 4: Use in Your Project (React + ZXing)

Your app automatically uses available camera devices.
If DroidCam is active, it appears as a webcam.

🔥 Recommended Code Update

📄 "Billing.jsx" & "AdminDashboard.jsx"

const startBarcodeScan = async () => {

setBarcodeCam(true);

try {
const reader = new BrowserMultiFormatReader();
readerRef.current = reader;

    const devices = await BrowserMultiFormatReader.listVideoInputDevices();

    // 🔥 Prefer DroidCam if available
    const droidCam = devices.find(d =>
      d.label.toLowerCase().includes("droid")
    );

    const selectedDeviceId = droidCam
      ? droidCam.deviceId
      : devices[0]?.deviceId;

    reader.decodeFromVideoDevice(
      selectedDeviceId,
      barcodeVideoRef.current,
      (result) => {
        if (result) {
          setBarcode(result.getText());
          stopBarcodeScan();
        }
      }
    );

} catch (err) {
console.error("Camera error:", err);
setBarcodeCam(false);
}
};

---

🔹 Step 5: Permissions Fix (Important)

If camera not working:

✔ Allow camera in browser
✔ Use HTTPS or localhost
✔ Close other apps using camera
✔ Restart DroidCam

---

🔹 Step 6: Common Issues & Fixes

     Issue           |      Solution

Camera not detected| Restart DroidCam
Black screen| Check USB/WiFi connection
ZXing not scanning| Improve lighting
Multiple cameras| Select DroidCam manually
Permission denied| Allow browser camera access

---

## 📜 License

This project is developed for educational and research purposes.
