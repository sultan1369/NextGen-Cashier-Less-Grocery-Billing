import { useState, useEffect } from "react";

export default function AdminItemForm({ onSubmit, editingItem, onCancel }) {
  const [form, setForm] = useState({
    barcode: "",
    name: "",
    price: "",
    quantity: "",
  });

  useEffect(() => {
    if (editingItem) setForm(editingItem);
  }, [editingItem]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <div className="glass glow p-6 rounded-xl mb-6">
      <h2 className="text-xl font-bold mb-4">
        {editingItem ? "✏ Edit Item" : "➕ Add Item"}
      </h2>

      <div className="grid grid-cols-2 gap-4">
        <input
          name="barcode"
          placeholder="Barcode"
          value={form.barcode}
          onChange={handleChange}
          className="input"
          disabled={!!editingItem}
        />
        <input
          name="name"
          placeholder="Item Name"
          value={form.name}
          onChange={handleChange}
          className="input"
        />
        <input
          name="price"
          placeholder="Price"
          type="number"
          value={form.price}
          onChange={handleChange}
          className="input"
        />
        <input
          name="quantity"
          placeholder="Quantity"
          type="number"
          value={form.quantity}
          onChange={handleChange}
          className="input"
        />
      </div>

      <div className="flex gap-3 mt-4">
        <button
          onClick={() => onSubmit(form)}
          className="btn-primary"
        >
          {editingItem ? "Update Item" : "Add Item"}
        </button>

        {editingItem && (
          <button onClick={onCancel} className="btn-danger">
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
