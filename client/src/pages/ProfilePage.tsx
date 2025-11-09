import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ColorBends from '../components/ColorBends';

interface User {
  id?: string;
  name?: string;
  email?: string;
  avatarUrl?: string;
  address?: string;
  joinedAt?: string;
}

// 测试用的模拟数据
const mockUser: User = {
  id: 'user123',
  name: 'Zhang Wei',
  email: 'zhangwei@example.com',
  avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ZhangWei',
  address: '123 Main Street, Apt 4B, Singapore 123456',
  joinedAt: '2024-01-15T08:30:00Z'
};

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false); // 改成 false，直接跳过 loading
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    // 直接使用模拟数据，跳过 API 调用
    setUser(mockUser);
    setLoading(false);
    
    /* 
    // 真实环境时取消注释这部分
    const token = localStorage.getItem('authToken');
    if (!token) {
      navigate('/signin');
      return;
    }

    fetch('/api/user', { headers: { Authorization: `Bearer ${token}` } })
      .then(async (r) => {
        if (!r.ok) throw new Error('Failed to load user');
        return r.json();
      })
      .then((data) => setUser(data))
      .catch(() => {
        const local = JSON.parse(localStorage.getItem('profile_demo') ?? 'null');
        if (local) setUser(local);
        else setError('Unable to load profile.');
      })
      .finally(() => setLoading(false));
    */
  }, [navigate]);

  const handleLogout = () => {
    // localStorage.removeItem('authToken');
    // navigate('/signin');
    alert('Logout clicked (disabled for testing)');
  };

  if (loading) return <div className="p-8 text-white">Loading profile...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;
  if (!user) return <div className="p-8 text-white">No profile found.</div>;

  return (
  <div className="min-h-screen relative" style={{ background: 'transparent' }}>
    {/* 背景层 */}
    <div className="fixed inset-0 -z-20">
      <ColorBends
        style={{ width: '100vw', height: '100vh' }}
        colors={["#ff5c7a", "#8a5cff", "#00ffd1"]}
        rotation={30}
        speed={0.3}
        scale={1.2}
        frequency={1.4}
        warpStrength={1.2}
        mouseInfluence={0.8}
        parallax={0.6}
        noise={0.08}
      />
    </div>

      {/* 顶部导航栏 */}
      <header className="relative z-10 border-b border-gray-800/30">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <div className="w-10 h-10 bg-white rounded-full"></div>
              <nav className="flex gap-4">
                <button 
                  onClick={() => alert('Navigate to Home')}
                  className="px-4 py-2 text-white hover:bg-gray-800 rounded"
                >
                  Home
                </button>
                <button 
                  onClick={() => alert('Navigate to Upload')}
                  className="px-4 py-2 text-white hover:bg-gray-800 rounded"
                >
                  Upload Model
                </button>
                <button 
                  onClick={() => alert('Navigate to Orders')}
                  className="px-4 py-2 text-white hover:bg-gray-800 rounded"
                >
                  My Orders
                </button>
                <button 
                  className="px-4 py-2 bg-gray-800 text-white rounded hover:bg-gray-700"
                >
                  Profile
                </button>
              </nav>
            </div>
            <div className="flex items-center gap-4">
              <input
                type="text"
                placeholder="Search models..."
                className="px-4 py-2 bg-gray-800 text-white rounded border-none outline-none"
              />
              <img 
                src={user.avatarUrl}
                alt="avatar"
                className="w-8 h-8 bg-white rounded-full cursor-pointer"
                onClick={() => setActiveTab('profile')}
              />
            </div>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <div className="relative z-10 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-6">
          {/* 标题 */}
          <h1 className="text-4xl font-bold text-white mb-8">My Profile</h1>

          {/* 设置面板 */}
          <div className="bg-white/95 backdrop-blur-md rounded-lg shadow-lg overflow-hidden">
            <div className="flex">
              {/* 左侧边栏 */}
              <nav className="w-64 bg-white border-r border-white/20">
                <ul>
                  <li
                    onClick={() => setActiveTab('profile')}
                    className={`flex items-center gap-3 px-6 py-4 cursor-pointer border-l-4 ${
                      activeTab === 'profile'
                        ? 'border-gray-500 bg-gray-100'
                        : 'border-transparent hover:bg-gray-50'
                    }`}
                  >
                    <div className="w-4 h-4 bg-black"></div>
                    <span className="text-gray-900">Profile</span>
                  </li>
                  <li
                    onClick={() => setActiveTab('account')}
                    className={`flex items-center gap-3 px-6 py-4 cursor-pointer border-l-4 ${
                      activeTab === 'account'
                        ? 'border-gray-500 bg-gray-100'
                        : 'border-transparent hover:bg-gray-50'
                    }`}
                  >
                    <div className="w-4 h-4 bg-black"></div>
                    <span className="text-gray-900">Account Info</span>
                  </li>
                  <li
                    onClick={() => setActiveTab('address')}
                    className={`flex items-center gap-3 px-6 py-4 cursor-pointer border-l-4 ${
                      activeTab === 'address'
                        ? 'border-gray-500 bg-gray-100'
                        : 'border-transparent hover:bg-gray-50'
                    }`}
                  >
                    <div className="w-4 h-4 bg-black rounded-full"></div>
                    <span className="text-gray-900">Shipping Address</span>
                  </li>
                  <li
                    onClick={() => setActiveTab('orders')}
                    className={`flex items-center gap-3 px-6 py-4 cursor-pointer border-l-4 ${
                      activeTab === 'orders'
                        ? 'border-gray-500 bg-gray-100'
                        : 'border-transparent hover:bg-gray-50'
                    }`}
                  >
                    <div className="w-4 h-4 bg-black rounded-full"></div>
                    <span className="text-gray-900">Order History</span>
                  </li>
                  <li
                    onClick={() => setActiveTab('preferences')}
                    className={`flex items-center gap-3 px-6 py-4 cursor-pointer border-l-4 ${
                      activeTab === 'preferences'
                        ? 'border-gray-500 bg-gray-100'
                        : 'border-transparent hover:bg-gray-50'
                    }`}
                  >
                    <div className="w-4 h-4 bg-black"></div>
                    <span className="text-gray-900">Print Preferences</span>
                  </li>
                  <li
                    onClick={() => setActiveTab('payment')}
                    className={`flex items-center gap-3 px-6 py-4 cursor-pointer border-l-4 ${
                      activeTab === 'payment'
                        ? 'border-gray-500 bg-gray-100'
                        : 'border-transparent hover:bg-gray-50'
                    }`}
                  >
                    <div className="w-4 h-4 bg-black rounded-full"></div>
                    <span className="text-gray-900">Payment Methods</span>
                  </li>
                </ul>
              </nav>

              {/* 右侧内容 */}
              <div className="flex-1">
                {/* Profile Tab */}
                {activeTab === 'profile' && (
                  <div className="p-8 border-b border-gray-200">
                    <div className="mb-8">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Profile</h2>
                      <p className="text-sm text-gray-500">
                        Manage your personal information and avatar
                      </p>
                    </div>

                    <div className="flex gap-8 mb-8">
                      <div className="flex-1 space-y-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-900 mb-2">
                            Display Name
                          </label>
                          <input
                            type="text"
                            defaultValue={user.name}
                            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-900 mb-2">
                            Bio
                          </label>
                          <textarea
                            rows={4}
                            placeholder="Tell us about yourself..."
                            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                          />
                          <p className="text-sm text-gray-500 mt-1">
                            Brief description for your profile
                          </p>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                          Avatar
                        </label>
                        <img
                          src={user.avatarUrl}
                          alt="Profile"
                          className="w-40 h-40 rounded-lg object-cover bg-black"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Account Info Tab */}
                {activeTab === 'account' && (
                  <div className="p-8 border-b border-gray-200">
                    <div className="mb-8">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Account Information</h2>
                      <p className="text-sm text-gray-500">
                        Update your account details and password
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                          Full Name
                        </label>
                        <input
                          type="text"
                          defaultValue={user.name}
                          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                          Email Address
                        </label>
                        <input
                          type="email"
                          defaultValue={user.email}
                          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          placeholder="+65 1234 5678"
                          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                          Change Password
                        </label>
                        <input
                          type="password"
                          placeholder="Enter new password"
                          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Shipping Address Tab */}
                {activeTab === 'address' && (
                  <div className="p-8 border-b border-gray-200">
                    <div className="mb-8">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Shipping Address</h2>
                      <p className="text-sm text-gray-500">
                        Where should we send your printed models?
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                          Street Address
                        </label>
                        <input
                          type="text"
                          defaultValue={user.address}
                          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                          City
                        </label>
                        <input
                          type="text"
                          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                          Postal Code
                        </label>
                        <input
                          type="text"
                          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                          Country
                        </label>
                        <input
                          type="text"
                          defaultValue="Singapore"
                          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Order History Tab */}
                {activeTab === 'orders' && (
                  <div className="p-8 border-b border-gray-200">
                    <div className="mb-8">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Order History</h2>
                      <p className="text-sm text-gray-500">
                        Track your 3D printing orders
                      </p>
                    </div>

                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-100">
                          <th className="p-3 border-b">Order ID</th>
                          <th className="p-3 border-b">Model Name</th>
                          <th className="p-3 border-b">Material</th>
                          <th className="p-3 border-b">Status</th>
                          <th className="p-3 border-b">Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="hover:bg-gray-50">
                          <td className="p-3 border-b">#00123</td>
                          <td className="p-3 border-b">GearBox_v2.stl</td>
                          <td className="p-3 border-b">PLA</td>
                          <td className="p-3 border-b text-green-600 font-medium">Completed</td>
                          <td className="p-3 border-b">S$18.50</td>
                        </tr>
                        <tr className="hover:bg-gray-50">
                          <td className="p-3 border-b">#00122</td>
                          <td className="p-3 border-b">Robot_Arm.stl</td>
                          <td className="p-3 border-b">ABS</td>
                          <td className="p-3 border-b text-yellow-600 font-medium">In Progress</td>
                          <td className="p-3 border-b">S$25.00</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Print Preferences Tab */}
                {activeTab === 'preferences' && (
                  <div className="p-8 border-b border-gray-200">
                    <div className="mb-8">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Print Preferences</h2>
                      <p className="text-sm text-gray-500">
                        Set your default printing options
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                          Preferred Material
                        </label>
                        <select className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400">
                          <option value="PLA">PLA</option>
                          <option value="ABS">ABS</option>
                          <option value="PETG">PETG</option>
                          <option value="Resin">Resin</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                          Preferred Color
                        </label>
                        <input
                          type="text"
                          defaultValue="#22D3EE"
                          className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                          Print Resolution
                        </label>
                        <select className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400">
                          <option value="0.1mm">High (0.1mm)</option>
                          <option value="0.2mm">Standard (0.2mm)</option>
                          <option value="0.3mm">Draft (0.3mm)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                          Infill Density
                        </label>
                        <select className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400">
                          <option value="20%">20%</option>
                          <option value="50%">50%</option>
                          <option value="80%">80%</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* Payment Methods Tab */}
                {activeTab === 'payment' && (
                  <div className="p-8 border-b border-gray-200">
                    <div className="mb-8">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Methods</h2>
                      <p className="text-sm text-gray-500">
                        Manage your payment options
                      </p>
                    </div>

                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                      <p className="text-gray-600 mb-4">No payment methods added yet</p>
                      <button className="px-6 py-2 bg-black text-white rounded hover:bg-gray-800">
                        Add Payment Method
                      </button>
                    </div>
                  </div>
                )}

                {/* 底部按钮 */}
                <div className="p-8 flex justify-end gap-4">
                  <button className="px-6 py-2 border border-black text-black rounded hover:bg-gray-50">
                    Cancel
                  </button>
                  <button className="px-6 py-2 bg-black text-white rounded hover:bg-gray-800">
                    Save Changes
                  </button>
                  <button 
                    onClick={handleLogout}
                    className="px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;