import React from 'react';
import { X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const CartDrawer: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const { items, updateQty, removeItem, subtotal, clear } = useCart();

  // 调试：看看items是否有数据
  React.useEffect(() => {
    console.log('CartDrawer - items:', items);
    console.log('CartDrawer - items length:', items.length);
  }, [items]);

  return (
    <>
      {/* 背景遮罩 */}
      {open && (
        <div 
          className="fixed inset-0 bg-black/50 z-40"
          onClick={onClose}
        />
      )}
      
      {/* Cart Drawer */}
      <div
        className={`fixed top-0 right-0 z-50 transform transition-transform duration-300 ${open ? 'translate-x-0' : 'translate-x-full'}`}
        style={{ width: '30vw', minWidth: 400, pointerEvents: open ? 'auto' : 'none', maxHeight: '100vh' }}
      >
        <div className="text-white shadow-2xl flex flex-col overflow-hidden font-space-grotesk max-h-screen" style={{ background: '#22272b', border: '1px solid #22D3EE', borderRadius: '0 0 0 8px' }}>
          <div className="flex items-center justify-between p-6 border-b flex-shrink-0" style={{ background: '#22272b', borderBottomColor: '#22272b' }}>
            <h3 className="text-lg font-semibold font-zen-dots">Your Cart</h3>
            <button onClick={onClose} aria-label="Close cart" className="p-2 rounded hover:opacity-80">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6" style={{ background: '#22272b' }}>
            {items.length === 0 ? (
              <div className="text-gray-400 text-center py-8">Your cart is empty.</div>
            ) : (
              <div className="space-y-4">
                {items.map((it) => (
                  <div key={it.id} className="p-3 rounded-lg border transition-colors" style={{ background: '#1a1f24', borderColor: '#1a1f24' }}>
                    {/* 顶部：缩略图、名称、价格&数量 */}
                    <div className="flex gap-3 mb-3">
                      {it.thumbnail ? (
                        <img src={it.thumbnail} alt={it.title} className="w-16 h-16 object-cover rounded flex-shrink-0" />
                      ) : (
                        <div className="w-16 h-16 rounded flex-shrink-0 flex items-center justify-center text-xs text-gray-400" style={{ background: '#1a1f24' }}>No image</div>
                      )}
                      <div className="flex-1 min-w-0 flex flex-col">
                        <h4 className="text-sm font-medium text-white truncate">{it.title}</h4>
                        <div className="flex justify-between items-center mt-auto">
                          <p className="text-sm text-gray-300">${it.price.toFixed(2)}</p>
                          <div className="flex gap-2 items-center">
                            <span className="text-sm font-bold text-gray-300">Qty:</span>
                            <input 
                              type="number" 
                              min={1} 
                              value={it.qty} 
                              onChange={(e) => updateQty(it.id, Number(e.target.value))} 
                              className="w-16 px-2 py-1 rounded text-white text-sm text-center focus:outline-none" 
                              style={{ background: '#1a1f24', border: '1px solid #1a1f24' }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Remove 按钮单独一行 */}
                    <button 
                      onClick={() => removeItem(it.id)} 
                      className="w-full px-3 py-1 text-sm text-white hover:text-cyan-400 rounded transition-colors text-center"
                      style={{ background: 'none' }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 border-t flex-shrink-0" style={{ background: '#22272b', borderTopColor: '#22272b' }}>
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-300">Subtotal:</span>
              <span className="font-bold text-white">${subtotal().toFixed(2)}</span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => { clear(); onClose(); }} className="flex-1 py-2 px-3 text-gray-200 text-sm font-medium rounded hover:opacity-80 transition-colors font-zen-dots" style={{ background: '#1a1f24' }}>
                Clear
              </button>
              <button onClick={() => { onClose(); navigate('/checkout'); }} className="flex-1 py-2 px-3 bg-cyan-500 text-white text-sm font-medium rounded hover:bg-cyan-400 transition-colors font-zen-dots">
                Checkout
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CartDrawer;
