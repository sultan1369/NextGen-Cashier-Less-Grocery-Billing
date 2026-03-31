export default function CartStack({ cart, updateQty, total }) {

  return (
    <div className="mt-6 space-y-3">

      {cart.map((item) => (

        <div
          key={item.barcode}
          className="glass p-4 flex justify-between items-center"
        >

          <div>
            <h3 className="font-semibold">{item.name}</h3>
            <p className="opacity-70">
              ₹{item.price} × {item.qty}
            </p>
          </div>

          <div className="flex gap-3 items-center">

            <button
              className="px-3 py-1 bg-red-500 rounded"
              onClick={() => updateQty(item.barcode, item.qty - 1)}
            >
              -
            </button>

            <span className="font-semibold">{item.qty}</span>

            <button
              className="px-3 py-1 bg-green-500 rounded"
              onClick={() => updateQty(item.barcode, item.qty + 1)}
            >
              +
            </button>

          </div>

        </div>

      ))}

      {cart.length > 0 && (

        <div className="glass p-4 text-right font-bold text-xl">
          Total: ₹{total}
        </div>

      )}

    </div>
  );

}