import QRCode from "react-qr-code";

export default function UPIModal({ amount, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="glass glow p-6 rounded-xl text-center w-72">

        <h2 className="text-lg font-bold mb-2">UPI Payment</h2>

        <p className="mb-3 font-semibold">
          Payable Amount: ₹{amount.toFixed(2)}
        </p>

        {/* ✅ PAYABLE AMOUNT QR */}
        <div className="bg-white p-2 inline-block rounded">
          <QRCode
            size={160}
            value={`upi://pay?pa=test@upi&pn=DemoStore&am=${amount.toFixed(2)}`}
          />
        </div>

        <p className="text-xs mt-2 text-gray-300">
          (Test QR – no real payment)
        </p>

        <button
          onClick={onClose}
          className="btn-pay mt-4 w-full"
        >
          Payment Done
        </button>
      </div>
    </div>
  );
}
