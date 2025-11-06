import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useCart } from '../context/CartContext';

const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const { items, updateQty, removeItem, subtotal, clear } = useCart();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const shipping = items.length > 0 ? 5.0 : 0;
  const total = subtotal() + shipping;

  const placeOrder = () => {
    // Minimal placeholder behaviour: clear cart and show confirmation
    clear();
    alert('Order placed! We will email you a receipt shortly.');
  };

  return (
    <div className="min-h-screen bg-black text-white py-24">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold">Checkout</h2>
          {/* Close / Exit button */}
          <button
            onClick={() => navigate(-1)}
            aria-label="Close checkout"
            className="ml-4 p-2 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart items */}
          <div className="lg:col-span-2 bg-gray-900 rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-4">Your cart</h3>
            {items.length === 0 ? (
              <p className="text-gray-400">Your cart is empty.</p>
            ) : (
              <div className="space-y-4">
                {items.map((it) => (
                  <div key={it.id} className="flex items-center justify-between bg-black/50 p-3 rounded">
                    <div className="flex items-center gap-4">
                      {it.thumbnail ? (
                        <img src={it.thumbnail} className="w-20 h-20 object-cover rounded" alt={it.title} />
                      ) : (
                        <div className="w-20 h-20 bg-gray-800 rounded flex items-center justify-center text-sm text-gray-400">No image</div>
                      )}
                      <div>
                        <div className="font-semibold">{it.title}</div>
                        <div className="text-sm text-gray-400">${it.price.toFixed(2)}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <input type="number" min={1} value={it.qty} onChange={(e) => updateQty(it.id, Number(e.target.value))} className="w-16 p-1 rounded bg-gray-800 text-white text-center" />
                      <div className="text-right">
                        <div className="font-medium">${(it.price * it.qty).toFixed(2)}</div>
                        <button onClick={() => removeItem(it.id)} className="text-sm text-red-400 hover:underline">Remove</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Checkout form / summary */}
          <aside className="bg-gray-900 rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-4">Payment & Shipping</h3>
            <div className="space-y-3 mb-4">
              <input placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-2 rounded bg-black/60" />
              <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-2 rounded bg-black/60" />
              <textarea placeholder="Shipping address" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full p-2 rounded bg-black/60" rows={4} />
            </div>

            <div className="border-t border-gray-800 pt-4">
              <div className="flex justify-between text-gray-400 mb-1">Subtotal</div>
              <div className="flex justify-between mb-1">${subtotal().toFixed(2)}</div>
              <div className="flex justify-between text-gray-400 mb-1">Shipping</div>
              <div className="flex justify-between mb-4">${shipping.toFixed(2)}</div>
              <div className="flex justify-between font-bold text-lg mb-4">Total <span>${total.toFixed(2)}</span></div>

              <button onClick={placeOrder} className="w-full py-3 bg-cyan-400 text-black font-semibold rounded hover:scale-105 transition-transform">Place Order</button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
