export default function AdminItemTable({ items, onEdit, onDelete }) {
  return (
    <div className="glass glow p-6 rounded-xl">
      <h2 className="text-xl font-bold mb-4">📦 Inventory</h2>

      <table className="w-full text-left">
        <thead className="opacity-70">
          <tr>
            <th>Barcode</th>
            <th>Name</th>
            <th>Price</th>
            <th>Qty</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {items.map((i) => (
            <tr key={i.barcode} className="border-t border-white/10">
              <td>{i.barcode}</td>
              <td>{i.name}</td>
              <td>₹{i.price}</td>
              <td>{i.quantity}</td>
              <td className="flex gap-2">
                <button
                  onClick={() => onEdit(i)}
                  className="btn-secondary"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(i.barcode)}
                  className="btn-danger"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
