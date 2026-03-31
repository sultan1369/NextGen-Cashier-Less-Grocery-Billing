import QRCode from "react-qr-code";
import Barcode from "react-barcode";

/* ================= WALLET HELPERS ================= */
const getWalletBalance = (mobile) => {
  return Number(localStorage.getItem(`wallet_${mobile}`)) || 0;
};

const setWalletBalance = (mobile, amount) => {
  localStorage.setItem(`wallet_${mobile}`, amount.toFixed(2));
};

export default function Receipt({
  cart,
  total,
  mobile,
  payment,
  cashGiven,
  walletUsed,
  finalAmount
}) {

  const handleRefresh = () => {
    window.location.reload(); // 🔄 New Bill
  };

  const now = new Date();
  const date = now.toLocaleDateString();
  const time = now.toLocaleTimeString();

  /* ================= BILL IDS ================= */
  const billNo = `NG-${now.getFullYear()}-${Math.floor(
    10000 + Math.random() * 90000
  )}`;
  const invoiceNo = `INV-${billNo}`;

  /* ================= CALCULATIONS ================= */
  const subtotal = total || 0;
  const discount = subtotal * 0.05; // 5%
  const taxableAmount = subtotal - discount;
  const cgst = taxableAmount * 0.005; // 0.5%
  const sgst = taxableAmount * 0.005; // 0.5%
  const grandTotal = taxableAmount + cgst + sgst;
  const payableAmount = finalAmount - walletUsed;


  


  /* ================= WALLET LOGIC ================= */
  const previousWalletBalance = getWalletBalance(mobile);

  const cashPaid = payment === "CASH" ? Number(cashGiven || 0) : 0;

  const changeAmount =
    payment === "CASH" && cashPaid > grandTotal
      ? cashPaid - grandTotal
      : 0;

  // ✅ ADD CHANGE TO WALLET (ONLY CASH)
  

  const updatedWalletBalance =
    payment === "CASH"
      ? previousWalletBalance + changeAmount
      : previousWalletBalance;

  return (
    <div className="flex justify-center mt-6">
      <div className="glass glow w-[360px] p-4 text-black text-[13px] font-mono">

        {/* HEADER */}
        <h2 className="text-center font-bold text-lg">
          NEXTGEN CASHIER-LESS GROCERY MALL
        </h2>
        <hr className="my-2" />

        {/* STORE */}
        <p><b>Store ID</b> : NG-HYD-001</p>
        <p><b>Location</b> : Madhapur, Hyderabad – 500081</p>

        <p className="mt-2"><b>Invoice No</b> : {invoiceNo}</p>
        <p><b>Bill No</b> : {billNo}</p>
        <p><b>Date</b> : {date}</p>
        <p><b>Time</b> : {time}</p>

        <hr className="my-2" />

        {/* CUSTOMER */}
        <p><b>Customer Mobile</b> : {mobile}</p>

        <hr className="my-2" />

        {/* ITEMS */}
        <div className="flex justify-between font-bold border-b">
          <span>Item</span>
          <span>Amount</span>
        </div>

        {cart.map((i, idx) => (
          <div key={idx} className="flex justify-between mt-1">
            <span>
              {idx + 1}. {i.name} ({i.qty})
            </span>
            <span>₹{(i.price * i.qty).toFixed(2)}</span>
          </div>
        ))}

        <hr className="my-2" />

        {/* TOTALS */}
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>₹{subtotal.toFixed(2)}</span>
        </div>

        <div className="flex justify-between">
          <span>Discount (5%)</span>
          <span>-₹{discount.toFixed(2)}</span>
        </div>

        <div className="flex justify-between">
          <span>CGST (0.5%)</span>
          <span>₹{cgst.toFixed(2)}</span>
        </div>

        <div className="flex justify-between">
          <span>SGST (0.5%)</span>
          <span>₹{sgst.toFixed(2)}</span>
        </div>

        <hr className="my-2" />

        <div className="flex justify-between font-bold">
          <span>Total Payable</span>
          <span>₹{grandTotal.toFixed(2)}</span>
        </div>

        <hr className="my-2" />

        {/* CASH + WALLET */}
        {payment === "CASH" && (
          <>
            <p><b>Cash Given</b> : ₹{cashPaid.toFixed(2)}</p>
            <p><b>Change Added to Wallet</b> : ₹{changeAmount.toFixed(2)}</p>

            <hr className="my-2" />

            <p><b>Previous Wallet Balance</b> : ₹{previousWalletBalance.toFixed(2)}</p>
            <p className="font-bold text-green-700">
              Updated Wallet Balance : ₹{updatedWalletBalance.toFixed(2)}
            </p>

            <hr className="my-2" />
          </>
        )}

        {/* PAYMENT */}
        <p><b>Payment Mode</b> : {payment}</p>
        <p><b>Status</b> : SUCCESS</p>

        <hr className="my-3" />

        {/* SYSTEM NOTES */}
        <p className="text-center font-semibold">AI SMART BILLING</p>
        <p className="text-center text-xs">
          Items detected using AI-enabled Smart Billing
        </p>

        <p className="text-center font-semibold mt-2">ADMIN NOTE</p>
        <p className="text-center text-xs">
          Transaction data securely recorded for analytics & audit
        </p>

        <p className="text-center font-semibold mt-2">ECO FRIENDLY INITIATIVE</p>
        <p className="text-center text-xs">
          Save paper – Digital receipt only
        </p>

        <hr className="my-3" />

        {/* QR */}
        <div className="flex justify-center">
          <QRCode
  size={110}
  value={`upi://pay?pa=demo@upi&pn=NextGenStore&am=${payableAmount.toFixed(2)}`}
/>


        </div>

        {/* BARCODE */}
        <div className="my-3 flex justify-center">
          <Barcode value={billNo} height={45} />
        </div>

        {/* FOOTER */}
        <p className="text-center font-semibold">
          Thank you for shopping with us
        </p>
        <p className="text-center text-xs">
          NextGen Cashier-less Grocery Mall
        </p>

        <p className="text-center text-xs mt-1">
          Smart • Fast • Contactless
        </p>

        <hr className="my-2" />

        <p className="text-center text-xs font-bold">
          Bill Generated by NextGen
        </p>

        {/* REFRESH */}
        <button
          type="button"
          onClick={handleRefresh}
          className="w-full mt-3 py-2 rounded-lg font-semibold text-black
                     bg-gradient-to-r from-[#ffe81c] via-[#fff38b] to-[#fa6e10] 
                     hover:opacity-90 transition"
        >
          Exit
        </button>

      </div>
    </div>
  );
}
