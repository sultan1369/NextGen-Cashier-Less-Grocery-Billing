import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BrowserMultiFormatReader } from "@zxing/browser";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";

import ItemCard from "../components/ItemCard";
import CartStack from "../components/CartStack";
import Receipt from "../components/Receipt";
import UPIModal from "../components/UPIModal";
import HelpBot from "../components/HelpBot";

/* ================= WALLET HELPERS ================= */
const getWalletBalance = (mobile) => {
  if (!mobile) return 0;
  return Number(localStorage.getItem(`wallet_${mobile}`)) || 0;
};

const setWalletBalance = (mobile, amount) => {
  if (!mobile) return;
  localStorage.setItem(`wallet_${mobile}`, amount.toFixed(2));
};

export default function Billing() {
  const navigate = useNavigate();

  /* ================= STATE ================= */
  const [cart, setCart] = useState([]);
  const [item, setItem] = useState(null);
  const [barcode, setBarcode] = useState("");
  const [mobile, setMobile] = useState("");
  const [walletBalance, setWalletBalanceState] = useState(0);

  const [payment, setPayment] = useState("");
  const [cashGiven, setCashGiven] = useState("");

  const [showReceipt, setShowReceipt] = useState(false);
  const [showUPI, setShowUPI] = useState(false);
  const [toast, setToast] = useState("");

  /* Barcode camera */
  const [barcodeCam, setBarcodeCam] = useState(false);

  /* AI camera */
  const [aiCamera, setAiCamera] = useState(false);
  const [aiItem, setAiItem] = useState(null);
  const [qty, setQty] = useState(1);

  /* ================= REFS ================= */
  const barcodeVideoRef = useRef(null);
  const aiVideoRef = useRef(null);
  const canvasRef = useRef(null);
  const readerRef = useRef(null);

  /* ================= TOTAL ================= */
  const total = cart.reduce(
    (sum, i) => sum + Number(i.price) * Number(i.qty),
    0
  );

  /* ================= BILL CALCULATIONS ================= */
  const discount = total * 0.05;        // 5%
  const taxableAmount = total - discount;
  const cgst = taxableAmount * 0.005;   // 0.5%
  const sgst = taxableAmount * 0.005;   // 0.5%

  const finalAmount = taxableAmount + cgst + sgst;


  /* ================= WALLET CALC ================= */
  const walletUsed = Math.min(walletBalance, finalAmount);
  const payableAfterWallet = finalAmount - walletUsed;

  const [promos, setPromos] = useState([]);
  const [currentPromo, setCurrentPromo] = useState("");

  useEffect(() => {
  const loadPromos = async () => {
    const res = await axios.get("http://127.0.0.1:5000/admin/get-promos");
    setPromos(res.data);
  };

  loadPromos();
}, []);

  useEffect(() => {
  if (promos.length === 0) return;

  let i = 0;

  setCurrentPromo(promos[0].text);

  const interval = setInterval(() => {
    i = (i + 1) % promos.length;
    setCurrentPromo(promos[i].text);
  }, 4000);

  return () => clearInterval(interval);
}, [promos]);


  /* ================= TOAST ================= */
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  /* ================= BARCODE FETCH ================= */
  const fetchItem = async (code) => {
    if (!code) return;
    try {
      const res = await axios.post("http://127.0.0.1:5000/item", { barcode: code });
      if (res.data.found) {
        setItem({
          name: res.data.item.name,
          price: Number(res.data.item.price),
          qty: 1,
          barcode: res.data.item.barcode,
        });
      } else showToast("❌ Item not found");
    } catch {
      showToast("⚠ Backend error");
    }
  };

  /* ================= BARCODE CAMERA ================= */
  const startBarcodeScan = async () => {
    setBarcodeCam(true);
    try {
      const reader = new BrowserMultiFormatReader();
      readerRef.current = reader;

      const result = await reader.decodeOnceFromVideoDevice(
        null,
        barcodeVideoRef.current
      );

      fetchItem(result.getText());
      reader.reset();
      setBarcodeCam(false);
    } catch {
      showToast("📷 Scan cancelled");
      setBarcodeCam(false);
    }
  };

  /* ================= AI CAMERA ================= */
  const startAICamera = async () => {
    setAiCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      aiVideoRef.current.srcObject = stream;
    } catch {
      showToast("❌ Camera denied");
      setAiCamera(false);
    }
  };

  const stopAICamera = () => {
    const stream = aiVideoRef.current?.srcObject;
    if (stream) stream.getTracks().forEach((t) => t.stop());
    setAiCamera(false);
  };

  const captureAIScan = async () => {
    const video = aiVideoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);

    canvas.toBlob(async (blob) => {
      const formData = new FormData();
      formData.append("image", blob, "scan.jpg");

      try {
        const res = await axios.post("http://127.0.0.1:5000/ai-scan", formData);
        if (res.data.found) {
          setAiItem({
            name: res.data.name,
            price: Number(res.data.price),
            unit: res.data.unit || "piece",
          });
          setQty(1);
          stopAICamera();
        } else showToast("❌ Item not recognised");
      } catch {
        showToast("⚠ AI scan failed");
      }
    });
  };

  /* ================= CART ================= */
  const addToCart = (p) => {
    setCart((prev) => {
      const found = prev.find((i) => i.name === p.name);
      if (found)
        return prev.map((i) =>
          i.name === p.name ? { ...i, qty: i.qty + p.qty } : i
        );
      return [...prev, p];
    });
    setItem(null);
    setAiItem(null);
    showToast("✅ Added to cart");
  };

const updateQty = (barcode, qty) => {

  if (qty <= 0) {
    setCart((prev) => prev.filter((i) => i.barcode !== barcode));
    return;
  }

  setCart((prev) =>
    prev.map((i) =>
      i.barcode === barcode ? { ...i, qty } : i
    )
  );

};
  /* ================= PAYMENT ================= */
  const processPayment = () => {
    if (!mobile || mobile.length < 10)
      return showToast("📱 Invalid mobile number");

    if (!payment)
      return showToast("💳 Select payment method");

    if (payment === "CASH" && Number(cashGiven) < payableAfterWallet)
      return showToast("❌ Insufficient cash");

    if (payment === "UPI") setShowUPI(true);
    else finish();



    if (payment === "UPI") setShowUPI(true);
    else finish();
  };

  const finish = async () => {
    try {
      await axios.post("http://127.0.0.1:5000/complete-payment", {
        mobile,
        cart,
        total,
        payment,
      });
    } catch {
      console.warn("Backend payment failed – demo continued");
    }

    /* ===== WALLET UPDATE (CASH ONLY) ===== */
    let newWalletBalance = walletBalance - walletUsed;

// CASH → add change
if (payment === "CASH") {
  const cashPaid = Number(cashGiven);
  const change = cashPaid - payableAfterWallet;
  if (change > 0) newWalletBalance += change;
}

// UPI / CARD → no extra wallet credit
setWalletBalance(mobile, newWalletBalance);



    setShowReceipt(true);
  };

  /* ================= UI ================= */
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0e2715] via-[#5a899c] to-[#195a71] text-white">

      <AnimatePresence>
        {toast && <motion.div className="toast">{toast}</motion.div>}
      </AnimatePresence>

      {!showReceipt ? (
        <>
          {/* HEADER */}
          <div className="flex justify-between mb-6">
            <h1 className="text-4xl font-bold flex-1 text-center">
              🛒 NextGen Cashier-Less Grocery Billing
            </h1>
            <button onClick={() => navigate("/admin")} className="glass px-4 py-2">
              🔐 Admin
            </button>
          </div>

          {/* PROMO */}
          <AnimatePresence mode="wait">
  <motion.div
    key={currentPromo}   // 🔥 important for animation
    className="glass p-4 mb-6 text-center font-semibold"
    
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}

    transition={{ duration: 0.5 }}
  >
    {currentPromo || "Loading..."}
  </motion.div>
</AnimatePresence>

          {/* BENTO */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="glass p-5 text-center">📦 Items<p className="text-3xl">{cart.length}</p></div>
            <div className="glass p-5 text-center">💰 Total<p className="text-3xl">₹{total}</p></div>
            <div className="glass p-5 text-center">👛 Wallet<p>₹{walletBalance.toFixed(2)}</p></div>
            <div className="glass p-5 text-center">💳 Mode<p>{payment || "—"}</p></div>
          </div>

          {/* INPUTS */}
          <div className="flex gap-3 justify-center mb-4">
            <input
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              placeholder="Enter barcode"
              className="glass px-3 py-2 text-black"
            />
            <button onClick={() => fetchItem(barcode)} className="btn-primary">Add</button>
            <button onClick={startBarcodeScan} className="btn-scan1">📷 Barcode</button>
            <button onClick={startAICamera} className="btn-scan">🤖 AI Scan</button>
          </div>

          {barcodeCam && (
            <div className="glass p-4 text-center mb-4">
              <video ref={barcodeVideoRef} autoPlay playsInline className="mx-auto rounded" />
            </div>
          )}

          {item && <ItemCard item={item} onAdd={() => addToCart(item)} />}

          {aiCamera && (
            <div className="glass p-4 text-center mb-4">
              <video ref={aiVideoRef} autoPlay playsInline className="mx-auto rounded" />
              <canvas ref={canvasRef} className="hidden" />
              <button onClick={captureAIScan} className="btn-primary mt-3">📸 Capture</button>
              <button onClick={stopAICamera} className="btn-danger mt-2">Cancel</button>
            </div>
          )}

          {aiItem && (
            <div className="glass p-4">
              <h3 className="font-bold">{aiItem.name}</h3>
              <p>₹{aiItem.price} / {aiItem.unit}</p>
              <input type="number" min="1" value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                className="glass px-3 py-2 text-black"
              />
              <p>Total: ₹{aiItem.price * qty}</p>
              <button className="btn-primary mt-2"
                onClick={() => addToCart({
  name: aiItem.name,
  price: aiItem.price,
  qty,
  barcode: `AI-${aiItem.name}`   // 🔥 UNIQUE ID REQUIRED
})}
              >
                ➕ Add to Cart
              </button>
            </div>
          )}

          <CartStack cart={cart} updateQty={updateQty} total={total} />

          {/* MOBILE */}
          <input
            placeholder="Customer Mobile"
            className="glass w-full mt-4 px-3 py-2 text-black"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            onBlur={() => {
              const bal = getWalletBalance(mobile);
              setWalletBalanceState(bal);
              if (bal > 0) showToast(`💰 Wallet Balance ₹${bal.toFixed(2)}`);
            }}
          />

          {/* PAYMENT */}
          <div className="flex gap-3 mt-4">
            {["CASH", "UPI", "CARD"].map((p) => (
              <button key={p} onClick={() => setPayment(p)} className="payment-btn">{p}</button>
            ))}
          </div>

          {payment === "CASH" && (
            <>
              <p className="mt-2 text-sm text-center">
                Wallet Used: ₹{walletUsed.toFixed(2)} | Payable: ₹{payableAfterWallet.toFixed(2)}
              </p>
              <input
                placeholder="Cash Given"
                className="glass mt-3 px-3 py-2 text-black"
                value={cashGiven}
                onChange={(e) => setCashGiven(e.target.value)}
              />
            </>
          )}

          <button onClick={processPayment} className="btn-pay w-fit mx-auto px-8 mt-6">
            Complete Payment
          </button>
        </>
      ) : (
        <Receipt
  cart={cart}
  total={total}
  mobile={mobile}
  payment={payment}
  cashGiven={cashGiven}
  walletUsed={walletUsed}
  finalAmount={finalAmount}
/>

      )}

      {showUPI && (
  <UPIModal
    amount={payableAfterWallet}
    onClose={() => {
      setShowUPI(false);
      finish();
    }}
  />
)}


      <HelpBot />
    </div>
  );
}
