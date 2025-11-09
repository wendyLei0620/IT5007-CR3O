import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface User {
  id?: string;
  name?: string;
  email?: string;
  avatarUrl?: string;
  address?: string;
  joinedAt?: string;
}

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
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
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    navigate('/signin');
  };

  const goEdit = () => navigate('/profile/edit');

  if (loading) return <div className="p-8 text-white">Loading profile...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;
  if (!user) return <div className="p-8 text-white">No profile found.</div>;

  return (
    <main className="min-h-screen bg-black text-white py-10 px-4">
      <style>{`
        .cube-container {
          width: 200px;
          height: 200px;
          perspective: 800px;
        }
        .cube {
          position: relative;
          width: 100%;
          height: 100%;
          transform-style: preserve-3d;
          animation: rotate 15s infinite linear;
        }
        .face {
          position: absolute;
          width: 200px;
          height: 200px;
          color: rgb(21, 153, 214);
          font-size: 18px;
          text-align: center;
          line-height: 200px;
          background: transparent;
          opacity: 0.9;
          border: 2px solid;
          border-image: linear-gradient(
            90deg,
            rgba(14, 8, 110, 1) 0%,
            rgba(15, 15, 167, 1) 26%,
            rgba(20, 45, 255, 1) 85%
          );
          box-shadow: 0 0 100px rgba(8, 178, 245, 0.61);
        }
        .front {
          transform: translateZ(100px);
          background-color: #0093e9;
          background-image: linear-gradient(160deg, #0093e9 0%, #80d0c7 100%);
        }
        .back {
          transform: rotateY(180deg) translateZ(100px);
          background-color: #0093e9;
          background-image: linear-gradient(160deg, #0093e9 0%, #80d0c7 100%);
        }
        .right {
          transform: rotateY(90deg) translateZ(100px);
          background-color: #0093e9;
          background-image: linear-gradient(160deg, #0093e9 0%, #80d0c7 100%);
        }
        .left {
          transform: rotateY(-90deg) translateZ(100px);
          background-color: #0093e9;
          background-image: linear-gradient(160deg, #0093e9 0%, #80d0c7 100%);
        }
        .top {
          transform: rotateX(90deg) translateZ(100px);
          background-color: #0093e9;
          background-image: linear-gradient(160deg, #0093e9 0%, #80d0c7 100%);
        }
        .bottom {
          transform: rotateX(-90deg) translateZ(100px);
          background-color: #0093e9;
          background-image: linear-gradient(160deg, #0093e9 0%, #80d0c7 100%);
        }
        .cube-container:hover .cube {
          animation-play-state: paused;
        }
        @keyframes rotate {
          0% {
            transform: rotateX(0) rotateY(0) rotateZ(0);
          }
          100% {
            transform: rotateX(360deg) rotateY(360deg) rotateZ(360deg);
          }
        }
      `}</style>

      <div className="max-w-7xl mx-auto">
        <div className="flex gap-8">
          {/* 左侧用户信息卡片 */}
          <div className="w-96 bg-gray-900 rounded-lg p-6">
            {/* 头像和基本信息 */}
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-700">
              <img
                src={user.avatarUrl ?? `https://api.dicebear.com/7.x/identicon/svg?seed=${user.email ?? user.id}`}
                alt={user.name}
                className="w-20 h-20 rounded-full object-cover border-2 border-gray-700"
              />
              <div>
                <h1 className="text-xl font-bold">{user.name ?? 'Anonymous'}</h1>
                <p className="text-sm text-gray-400">{user.email}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Joined: {user.joinedAt ? new Date(user.joinedAt).toLocaleDateString() : '—'}
                </p>
              </div>
            </div>

            {/* 地址信息 */}
            <div className="mb-6">
              <h2 className="font-semibold text-lg mb-3">Shipping Address</h2>
              <div className="bg-gray-800 p-4 rounded">
                <p className="text-sm text-gray-300">{user.address ?? 'No address on file'}</p>
              </div>
              <button 
                onClick={goEdit} 
                className="w-full mt-3 px-4 py-2 bg-cyan-600 rounded hover:bg-cyan-500 transition"
              >
                Edit Address
              </button>
            </div>

            {/* 支付方式 */}
            <div className="mb-6">
              <h2 className="font-semibold text-lg mb-3">Payment Methods</h2>
              <div className="bg-gray-800 p-4 rounded">
                <p className="text-sm text-gray-300">No payment methods added</p>
              </div>
              <button 
                onClick={goEdit} 
                className="w-full mt-3 px-4 py-2 bg-cyan-600 rounded hover:bg-cyan-500 transition"
              >
                Add Payment Method
              </button>
            </div>

            {/* 操作按钮 */}
            <div className="space-y-2 pt-6 border-t border-gray-700">
              <button 
                onClick={goEdit} 
                className="w-full px-4 py-2 bg-gray-800 rounded hover:bg-gray-700 transition"
              >
                Edit Profile
              </button>
              <button 
                onClick={handleLogout} 
                className="w-full px-4 py-2 bg-red-600 rounded hover:bg-red-500 transition"
              >
                Logout
              </button>
            </div>
          </div>

          {/* 右侧内容区域 */}
          <div className="flex-1 flex flex-col">
            {/* 3D立方体动效 - 居中显示 */}
            <div className="flex items-center justify-center mb-8" style={{ minHeight: '300px' }}>
              <div className="cube-container">
                <div className="cube">
                  <div className="face front"></div>
                  <div className="face back"></div>
                  <div className="face right"></div>
                  <div className="face left"></div>
                  <div className="face top"></div>
                  <div className="face bottom"></div>
                </div>
              </div>
            </div>

            {/* 订单和快捷操作 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-900 p-6 rounded-lg">
                <h2 className="font-semibold text-lg mb-3">Recent Orders</h2>
                <p className="text-sm text-gray-300 mb-4">Order history will appear here.</p>
                <button 
                  onClick={() => navigate('/orders')} 
                  className="px-4 py-2 bg-cyan-600 rounded hover:bg-cyan-500 transition"
                >
                  View Orders
                </button>
              </div>

              <div className="bg-gray-900 p-6 rounded-lg">
                <h2 className="font-semibold text-lg mb-3">Quick Actions</h2>
                <div className="flex flex-col gap-3">
                  <button 
                    onClick={() => navigate('/checkout')} 
                    className="px-4 py-2 bg-yellow-500 rounded text-black hover:bg-yellow-400 transition font-medium"
                  >
                    Go to Checkout
                  </button>
                  <button 
                    onClick={() => navigate('/cart')} 
                    className="px-4 py-2 bg-gray-700 rounded hover:bg-gray-600 transition"
                  >
                    Open Cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ProfilePage;