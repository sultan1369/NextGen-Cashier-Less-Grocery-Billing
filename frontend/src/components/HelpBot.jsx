import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./HelpBot.css";

/* ================= SPELL FIX ================= */
const SPELL_FIXES = {
  barcdoe: "barcode",
  barcod: "barcode",
  scaner: "scanner",
  pyment: "payment",
  paymant: "payment",
  faild: "failed",
  reciept: "receipt",
  quntity: "quantity",
  camra: "camera",
  mobil: "mobile"
};

const normalizeText = (text) => {
  let t = text.toLowerCase();
  Object.entries(SPELL_FIXES).forEach(([w, c]) => {
    t = t.replaceAll(w, c);
  });
  return t;
};

/* ================= BOT RULES ================= */
const BOT_RULES = [

  /* 🔥 BARCODE */
  {
    q: ["barcode"],
    a: [
      "📦 Scan barcode to instantly add product.",
      "⚡ Barcode makes billing faster.",
      "🔍 You can type barcode manually.",
      "🧾 Barcode fetches product automatically.",
      "📲 Use scanner for quick billing.",
      "🚀 Avoid manual entry using barcode.",
      "📦 Scan or enter barcode easily.",
      "🔎 Barcode ensures accurate billing.",
      "🛒 Add items quickly using barcode.",
      "⚡ Fast checkout with barcode scan."
    ]
  },

  /* 🔥 AI */
  {
    q: ["ai", "camera"],
    a: [
      "🤖 AI scan detects items using camera.",
      "📷 Scan items without barcode using AI.",
      "🧠 AI recognizes grocery products.",
      "📸 Capture image to detect item.",
      "⚡ Works for loose items like fruits.",
      "🚀 AI replaces barcode scanning.",
      "📷 Just point camera to scan.",
      "🧠 Smart detection improves speed.",
      "📦 AI identifies products instantly.",
      "⚡ AI scan is fast and intelligent."
    ]
  },

  /* 🔥 PAYMENT */
  {
    q: ["payment", "pay"],
    a: [
      "💳 Use CASH, UPI, CARD.",
      "🧾 Payment generates receipt.",
      "⚡ Fast and secure payment.",
      "💰 Select payment method.",
      "📲 UPI is fastest option.",
      "💵 Cash also supported.",
      "🔐 Secure transactions.",
      "🧾 Finish payment to view bill.",
      "🚀 Checkout is smooth.",
      "💳 Multiple payment options."
    ]
  },

  /* 🔥 CART */
  {
    q: ["cart"],
    a: [
      "🛒 Add/remove items anytime.",
      "📦 Cart holds selected items.",
      "➕ Update quantity easily.",
      "🛍️ Modify before checkout.",
      "📊 Cart updates instantly.",
      "➖ Remove unwanted items.",
      "🛒 Track items before pay.",
      "📦 View all products in cart.",
      "⚡ Real-time cart update.",
      "🛍️ Manage items easily."
    ]
  },

  /* 🔥 ADMIN */
  {
    q: ["admin"],
    a: [
      "🔐 Admin controls system.",
      "📊 View analytics in dashboard.",
      "📦 Manage inventory.",
      "⚙️ Update products.",
      "📈 Track sales.",
      "🧾 Monitor purchases.",
      "🔧 Admin settings available.",
      "📊 Real-time data view.",
      "🛠️ Full control panel.",
      "🔐 Secure admin access."
    ]
  },

  /* 🔥 PROJECT QUESTIONS */
  {
    q: ["how", "why", "what", "which", "explain", "system"],
    a: [
      "🧠 This is an AI-based billing system.",
      "⚡ It uses barcode + AI scanning.",
      "📦 Automates billing process.",
      "🚀 Faster than manual billing.",
      "🛒 Improves customer experience.",
      "📊 Provides analytics dashboard.",
      "🤖 AI detects products without barcode.",
      "💳 Supports multiple payment methods.",
      "🧾 Generates digital receipts.",
      "📈 Helps in business growth.",
      "⚙️ Works by scanning → cart → payment.",
      "📷 Camera used for AI detection.",
      "🔍 Barcode fetches product details.",
      "🧠 AI improves accuracy.",
      "🚀 Reduces human effort.",
      "📦 Useful for retail stores.",
      "⚡ Speeds up checkout process.",
      "📊 Tracks sales automatically.",
      "🔐 Admin manages entire system.",
      "🛒 Smart cashier-less concept."
    ]
  },

  /* 🔥 GREETING */
  {
    q: ["hi", "hello", "hey"],
    a: [
      "👋 Hello! Need help?",
      "😊 Hi! How can I assist?",
      "🤖 Hey! Ask me anything.",
      "👋 Welcome!",
      "😊 Hi there!",
      "🤖 Hello! Ready to help.",
      "👋 Hey!",
      "😊 Ask me anything.",
      "🤖 I’m here for you.",
      "👋 Let’s get started!"
    ]
  }

];

/* ================= FALLBACK ================= */
const FALLBACK = [
  "🤖 Ask me about billing, AI scan, or payment.",
  "📘 I can help with your shopping.",
  "🛒 Try asking about cart or checkout.",
  "ℹ I’m here to assist you."
];

export default function HelpBot() {

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: "bot", text: "👋 Hello! This is Next-Gen Ai Chatbot, How can I help you?" }
  ]);
  const [input, setInput] = useState("");

  const chatRef = useRef(null);
  const lastReplies = useRef([]);

  /* ================= AUTO SCROLL ================= */
  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages]);

  /* ================= BOT LOGIC ================= */
  const getReply = (msg) => {

    const text = normalizeText(msg);

    let best = null;
    let score = 0;

    BOT_RULES.forEach(rule => {
      let s = 0;
      rule.q.forEach(k => {
        if (text.includes(k)) s++;
      });
      if (s > score) {
        score = s;
        best = rule;
      }
    });

    if (best) {

      let reply;
      let tries = 0;

      do {
        reply = best.a[Math.floor(Math.random() * best.a.length)];
        tries++;
      } while (lastReplies.current.includes(reply) && tries < 10);

      lastReplies.current.push(reply);
      if (lastReplies.current.length > 5) {
        lastReplies.current.shift();
      }

      return reply;
    }

    return FALLBACK[Math.floor(Math.random() * FALLBACK.length)];
  };

  /* ================= SEND ================= */
  const send = () => {

    if (!input.trim()) return;

    const user = { from: "user", text: input };
    setMessages(prev => [...prev, user]);

    setTimeout(() => {
      const bot = { from: "bot", text: getReply(input) };
      setMessages(prev => [...prev, bot]);
    }, 400);

    setInput("");
  };

  /* ================= UI ================= */
  return (
    <>
      <button className="helpbot-btn" onClick={() => setOpen(!open)}>🤖</button>

      <AnimatePresence>
        {open && (
          <motion.div
  className="helpbot-window"
  drag
  dragMomentum={false}
  initial={{ opacity: 0, scale: 0.9, x: "-50%", y: 20 }}
  animate={{ opacity: 1, scale: 1 }}
  exit={{ opacity: 0, scale: 0.8 }}
  style={{
    position: "fixed",
    top: "20px",
    left: "50%",
    transform: "translateX(-50%)",
    zIndex: 9999
  }}
>

            <div className="helpbot-header">
              🤖 Help Bot
              <span onClick={() => setOpen(false)}>✖</span>
            </div>

            <div className="helpbot-body" ref={chatRef}>
              {messages.map((m, i) => (
                <div key={i} className={`msg ${m.from}`}>
                  {m.text}
                </div>
              ))}
            </div>

            <div className="helpbot-input">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything..."
                onKeyDown={(e) => e.key === "Enter" && send()}
              />
              <button onClick={send}>➤</button>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}