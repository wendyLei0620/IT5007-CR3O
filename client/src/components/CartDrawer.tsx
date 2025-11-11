import React from 'react';
import { X } from 'lucide-react';
import { useCart } from '../context/CartContext';

const CartDrawer: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { items, updateQty, removeItem, subtotal, clear } = useCart();

  return (
    <div
      className={`fixed top-0 right-0 h-full z-50 transform transition-transform duration-300 ${open ? 'translate-x-0' : 'translate-x-full'}`}
      style={{ width: '20vw', minWidth: 320 }}
      aria-hidden={!open}
    >
      <div className="h-full bg-gray-900 text-white shadow-2xl border-l border-gray-800 flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <h3 className="text-lg font-semibold">Your Cart</h3>
          <button onClick={onClose} aria-label="Close cart" className="p-2 rounded hover:bg-gray-800">
            <X className="w-5 h-5" />
          </button>
        </div>

  <div className="flex-1 overflow-auto p-6 space-y-6">
          {items.length === 0 ? (
            <div className="text-gray-400">Your cart is empty.</div>
          ) : (
            items.map((it) => (
              <div key={it.id} className="flex items-center justify-between bg-black/40 p-4 rounded-lg">
                <div className="flex items-center gap-5">
                  {it.thumbnail ? (
                    <img src={it.thumbnail} alt={it.title} className="w-16 h-16 object-cover rounded" />
                  ) : (
                    <div className="w-16 h-16 bg-gray-800 rounded flex items-center justify-center text-sm text-gray-400">No image</div>
                  )}
                  <div>
                    <div className="font-medium">{it.title}</div>
                    <div className="text-sm text-gray-400">${it.price.toFixed(2)}</div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-3">
                  <input type="number" min={1} value={it.qty} onChange={(e) => updateQty(it.id, Number(e.target.value))} className="w-20 p-2 rounded bg-gray-800 text-white text-center" />
                  <button onClick={() => removeItem(it.id)} className="text-sm text-red-400 hover:underline">Remove</button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 border-t border-gray-800">
          <div className="mb-4" />
          <div className="flex justify-between text-gray-400 mb-2">Subtotal</div>
          <div className="flex justify-between font-bold text-lg mb-4">${subtotal().toFixed(2)}</div>
          <div className="flex gap-2">
            <button onClick={() => { clear(); onClose(); }} className="flex-1 py-2 bg-gray-700 rounded hover:bg-gray-600">Clear</button>
            <button onClick={() => alert('Proceed to checkout (placeholder)')} className="flex-1 py-2 bg-cyan-400 text-black rounded hover:scale-105">Proceed to checkout</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartDrawer;
