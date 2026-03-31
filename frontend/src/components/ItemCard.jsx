export default function ItemCard({ item, onAdd }) {
  return (
    <div className="glass glow p-4 rounded-xl mb-4">
      <h3 className="text-xl font-semibold">{item.name}</h3>
      <p>₹{item.price}</p>

      <button
        className="btn-primary mt-2"
        onClick={() => onAdd(item)}
      >
        Add to Cart
      </button>
    </div>
  );
}
