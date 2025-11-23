import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { useCart } from '../context/CartContext';

const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const { items, subtotal, clear } = useCart();
  
  // Form states
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [mailingAddress, setMailingAddress] = useState('');
  const [city, setCity] = useState('');
  const [postCode, setPostCode] = useState('');
  const [country, setCountry] = useState('');
  const [sameAddress, setSameAddress] = useState(true);
  const [couponCode, setCouponCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successModal, setSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  
  // Section collapse states
  const [personalOpen, setPersonalOpen] = useState(true);
  const [paymentOpen, setPaymentOpen] = useState(false);

  const shipping = items.length > 0 ? 10.85 : 0;
  const discount = 0.0;
  const total = subtotal() + shipping - discount;

  // 加载已保存的地址和用户邮箱
  useEffect(() => {
    const loadSavedAddress = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      // 首先从 localStorage 获取用户注册邮箱
      const userStr = localStorage.getItem('user');
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          if (user.email) {
            setEmail(user.email);
          }
        } catch (err) {
          console.warn('Failed to parse user from localStorage:', err);
        }
      }

      try {
        const res = await fetch('/api/addresses/', {
          method: 'GET',
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.ok) {
          const data = await res.json();
          // 获取最后一条地址（最新保存的）
          const addresses = data?.data || [];
          if (Array.isArray(addresses) && addresses.length > 0) {
            const latestAddress = addresses[addresses.length - 1];
            setFirstName(latestAddress.recipient || '');
            setPhone(latestAddress.phone || '');
            setCountry(latestAddress.country || '');
            setCity(latestAddress.city || '');
            setMailingAddress(latestAddress.detail || '');
            setPostCode(latestAddress.postalCode || '');
            // 如果已保存的地址有 email，使用它；否则使用用户注册邮箱
            if (latestAddress.email) {
              setEmail(latestAddress.email);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to load saved address:', err);
        // 不阻止用户继续
      }
    };

    loadSavedAddress();
  }, []);

  const placeOrder = async () => {
    setError('');
    setLoading(true);

    try {
      // 验证必填字段
      if (!firstName || !email || !phone || !mailingAddress || !city || !postCode || !country) {
        setError('Please fill in all required fields');
        setLoading(false);
        return;
      }

      // 验证购物车不为空
      if (items.length === 0) {
        setError('Your cart is empty');
        setLoading(false);
        return;
      }

      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please login first');
        setLoading(false);
        return;
      }
      
      try {
        const cartRes = await fetch('/api/cart/', {
          method: 'GET',
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const cartJson = await cartRes.json().catch(() => ({}));
        if (!cartRes.ok) {
          throw new Error(cartJson?.error || `Failed to fetch cart (${cartRes.status})`);
        }
        const serverItems = cartJson?.data?.items || [];
        if (!Array.isArray(serverItems) || serverItems.length === 0) {
          setError('Your cart is empty on server. Please add items before placing order.');
          setLoading(false);
          return;
        }
        const anySelected = serverItems.some((it: any) => !!it.selected || (it.quantity && Number(it.quantity) > 0));
        if (!anySelected) {
          setError('No items selected for checkout on server. Please select items in your cart.');
          setLoading(false);
          return;
        }
      } catch (verifyErr: any) {
        console.error('Server cart verification failed:', verifyErr);
        setError(verifyErr?.message || 'Failed to verify cart on server');
        setLoading(false);
        return;
      }

      // 保存地址到数据库并获取 addressId
      const addressPayload = {
        recipient: firstName,
        phone,
        country,
        city,
        detail: mailingAddress,
        postalCode: postCode,
        // email: email
      };

      let addressId: string | null = null;
      try {
        const addressRes = await fetch('/api/addresses/add', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(addressPayload)
        });

        const addressJson = await addressRes.json().catch(() => ({}));
        if (addressRes.ok && addressJson?.data?._id) {
          addressId = addressJson.data._id;
          // 保存地址 ID 以备下次使用
          if (addressId) {
            localStorage.setItem('selectedAddressId', addressId);
          }
        } else {
          throw new Error(addressJson?.error || 'Failed to save address');
        }
      } catch (addressErr: any) {
        setError(addressErr?.message || 'Failed to save address');
        setLoading(false);
        return;
      }

      // 调用后端 API 创建订单（使用 addressId）
      const response = await fetch('/api/orders/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          // items: items.map(item => ({ productId: item.id, quantity: item.qty })),
          addressId: addressId
        }),
      });

      const data = await response.json();

      if (data.ok) {
        const orderNumber = data?.data?.orderNumber ?? data?.data?._id ?? '';
        const orderId = data?.data?._id;
        if (orderNumber) {
          localStorage.setItem('lastOrderNumber', orderNumber);
        }
        
        // 立即发起打印任务
        if (orderId) {
          try {
            const printRes = await fetch('/api/print', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
              },
              body: JSON.stringify({ orderId }),
            });
            
            const printData = await printRes.json();
            if (printRes.ok) {
              console.log('✅ Print job enqueued:', printData.jobIds);
            } else {
              console.warn('⚠️ Print job failed:', printData.message);
              // 订单已创建，打印失败不阻止用户
            }
          } catch (printErr) {
            console.error('Print API error:', printErr);
            // 订单已创建，打印失败不阻止用户
          }
        }
        
        setSuccessMessage('Order placed successfully!\nPrinting starts soon.');
        setSuccessModal(true);
        clear();
      } else {
        setError(data.error || 'Failed to create order');
      }
    } catch (err) {
      console.error('Error placing order:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

    const saveAddress = async () => {
    setError('');
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Please login first');

      const payload = {
        recipient: firstName,
        phone,
        country,
        city,
        detail: mailingAddress,
        postalCode: postCode,
        email: email
      };

      const res = await fetch('/api/addresses/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || json?.message || `Status ${res.status}`);
      
      if (json?.ok) {
        const addressId = json?.data?._id;
        if (addressId) {
          localStorage.setItem('selectedAddressId', addressId);
        }
        alert('Address saved successfully!');
      } else {
        throw new Error(json?.error || 'Failed to save address');
      }
    } catch (err: any) {
      console.error('Save address error:', err);
      setError(err?.message || 'Failed to save address');
    } finally {
      setLoading(false);
    }
  };

  const applyCoupon = () => {
    alert('Coupon applied!');
  };

  return (
    <div className="min-h-screen bg-black py-8 pt-24">
      {/* Success Modal */}
      {successModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 text-center shadow-2xl font-space-grotesk">
            <div className="mb-4">
              <svg className="w-16 h-16 mx-auto text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-black mb-2">Success!</h2>
            <p className="text-gray-600 mb-6 whitespace-pre-line leading-loose">{successMessage}</p>
            <button
              onClick={() => {
                setSuccessModal(false);
                navigate('/');
              }}
              className="bg-[#0891b2] text-white font-semibold py-2 px-6 rounded-lg hover:bg-[#0891b2]/80 transition-colors"
            >
              Back to Home
            </button>
          </div>
        </div>
      )}

      {/* Back to Home Button */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors font-zen-dots text-sm uppercase"
        >
          ← Back to Home
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Shopping Cart & Coupon */}
          <div className="space-y-6 font-space-grotesk">
            {/* Shopping Cart */}
            <div className="gradient-card">
              <h2 className="text-xl font-semibold text-white mb-2">Shopping Cart</h2>
              <p className="text-sm text-gray-400 mb-6">You have {items.length} items in your cart</p>
              
              {items.length === 0 ? (
                <p className="text-gray-400 text-center py-8">Your cart is empty.</p>
              ) : (
                <div className="space-y-4 mb-6">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-4">
                      {item.thumbnail ? (
                        <img 
                          src={item.thumbnail} 
                          className="w-16 h-16 object-cover rounded-lg" 
                          alt={item.title} 
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                          <span className="text-xs text-gray-400">No image</span>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-white text-sm truncate">{item.title}</h3>
                        <p className="text-xs text-gray-400 mt-0.5">
                          Product item
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-white">${item.price.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Price Summary */}
              <div className="border-t border-gray-800 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Subtotal</span>
                  <span className="font-medium text-white">${subtotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Shipping Cost (+)</span>
                  <span className="font-medium text-white">${shipping.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Discount (-)</span>
                  <span className="font-medium text-white">${discount.toFixed(2)}</span>
                </div>
                <div className="border-t border-gray-800 pt-2 mt-2">
                  <div className="flex justify-between">
                    <span className="font-semibold text-white">Total Payable</span>
                    <span className="font-bold text-white text-lg">${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {error && (
                <div className="mt-4 bg-red-900/50 border border-red-700 text-red-300 px-3 py-2 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <button
                onClick={placeOrder}
                disabled={loading || items.length === 0}
                className="w-full mt-6 bg-[#0891b2] text-white text-center py-3 rounded-lg font-medium hover:bg-[#0891b2]/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Processing...' : 'Place Order'}
              </button>

              <p className="text-xs text-gray-400 mt-4 text-center">
                By placing your order, you agree to our company{' '}
                <a href="#" className="text-blue-400 hover:underline">Privacy Policy</a>
                {' '}and{' '}
                <a href="#" className="text-blue-400 hover:underline">Conditions of Use</a>.
              </p>
            </div>

            {/* Coupon Code */}
            <div className="gradient-card">
              <h3 className="font-semibold text-white mb-1">Coupon Code</h3>
              <p className="text-sm text-gray-400 mb-4">Enter code to get discount instantly</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Coupon code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1 gradient-input"
                />
                <button
                  onClick={applyCoupon}
                  className="px-6 py-2 bg-white text-black rounded-lg font-medium hover:bg-gray-100 transition-colors"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>

          {/* Right Column - Form Sections */}
          <div className="lg:col-span-2 space-y-6 font-space-grotesk">
            {/* Personal Details */}
            <div className="gradient-card overflow-hidden p-0">
              <button
                onClick={() => setPersonalOpen(!personalOpen)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-800/50 transition-colors"
              >
                <h2 className="text-lg font-semibold text-white">Your Personal Details</h2>
                <ChevronDown
                  className={`w-5 h-5 text-gray-400 transition-transform ${
                    personalOpen ? 'transform rotate-180' : ''
                  }`}
                />
              </button>
              
              {personalOpen && (
                <div className="px-6 pb-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        First Name
                      </label>
                      <input
                        type="text"
                        placeholder="First Name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="gradient-input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Phone
                      </label>
                      <input
                        type="text"
                        placeholder="Phone Number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="gradient-input"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="gradient-input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Mailing Address
                      </label>
                      <input
                        type="text"
                        placeholder="Enter your address"
                        value={mailingAddress}
                        onChange={(e) => setMailingAddress(e.target.value)}
                        className="gradient-input"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Country
                      </label>
                      <input
                        type="text"
                        placeholder="Country"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="gradient-input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        City
                      </label>
                      <input
                        type="text"
                        placeholder="City"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="gradient-input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Post Code
                      </label>
                      <input
                        type="text"
                        placeholder="Post Code"
                        value={postCode}
                        onChange={(e) => setPostCode(e.target.value)}
                        className="gradient-input"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sameAddress}
                      onChange={(e) => setSameAddress(e.target.checked)}
                      className="w-5 h-5 text-blue-600 border-gray-700 bg-gray-800 rounded focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-300">
                      My delivery and mailing addresses are the same.
                    </span>
                  </label>

                  <button
                    onClick={saveAddress}
                    disabled={loading}
                    className="mt-6 px-6 py-2.5 bg-[#0891b2] text-white rounded-lg font-medium hover:bg-[#0891b2]/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Saving...' : 'Save Address'}
                  </button>
                </div>
              )}
            </div>

            {/* Payment Info */}
            <div className="gradient-card overflow-hidden p-0">
              <button
                onClick={() => setPaymentOpen(!paymentOpen)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-800/50 transition-colors"
              >
                <h2 className="text-lg font-semibold text-white">Payment Info</h2>
                <ChevronDown
                  className={`w-5 h-5 text-gray-400 transition-transform ${
                    paymentOpen ? 'transform rotate-180' : ''
                  }`}
                />
              </button>
              
              {paymentOpen && (
                <div className="px-6 pb-6">
                  <p className="text-sm text-gray-400">Payment options will be displayed here.</p>
                  {/* Add payment fields here */}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;