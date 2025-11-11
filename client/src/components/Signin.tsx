import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const SignIn: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Get the "continue" or "redirect" parameter from URL (like YouTube does)
  const continueUrl = searchParams.get('continue') || searchParams.get('redirect') || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('📝 Sending login request:', { email, password });
      
      const response = await fetch('/api/users/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      console.log('📨 Response status:', response.status);
      
      const data = await response.json();
      console.log('📦 Response data:', data);

      // 兼容两种格式
      if (data.ok || data.success) {
        console.log('✅ Login successful!');
        
        // 处理新格式 { ok: true, data: { token, user } }
        if (data.data && data.data.token) {
          localStorage.setItem('token', data.data.token);
          localStorage.setItem('user', JSON.stringify(data.data.user));
        }
        // 处理旧格式 { success: true, token, user }
        else if (data.token) {
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', JSON.stringify(data.user));
        }
        
        // Redirect to the "continue" URL (YouTube-style redirect)
        // Decode in case it's URL-encoded
        const decodedUrl = decodeURIComponent(continueUrl);
        navigate(decodedUrl);
      } else {
        console.log('❌ Login failed:', data.error);
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      console.error('🔴 Error:', err);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-16 relative">
      {/* Custom CSS for the form design */}
      <style>{`
        * {
          font-family: 'Space Grotesk', sans-serif;
        }

        .font-zen-dots {
          font-family: 'Zen Dots', cursive !important;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .form-container {
          animation: slideIn 0.5s ease-out;
        }

        .form-inp-wrapper {
          padding: 11px 25px;
          background: transparent;
          border: 1px solid #e3e3e3;
          line-height: 1;
          border-radius: 8px;
          transition: all 0.3s ease;
        }

        .form-inp-wrapper:focus-within {
          border: 1px solid #22D3EE;
        }

        .form-inp-wrapper input {
          width: 100%;
          background: none;
          font-size: 16px;
          color: #22D3EE;
          border: none;
          padding: 0;
          margin: 0;
        }

        .form-inp-wrapper input:focus {
          outline: none;
        }

        .form-inp-wrapper input::placeholder {
          color: #868686;
        }

        .form-inp-wrapper input:-webkit-autofill,
        .form-inp-wrapper input:-webkit-autofill:hover,
        .form-inp-wrapper input:-webkit-autofill:focus,
        .form-inp-wrapper input:-webkit-autofill:active {
          -webkit-box-shadow: 0 0 0 30px #161616 inset !important;
          -webkit-text-fill-color: #22D3EE !important;
          transition: background-color 5000s ease-in-out 0s;
        }
          
        .submit-btn {
          transition: all ease-in-out 0.3s;
        }

        .submit-btn:hover:not(:disabled) {
          background-color: #22D3EE;
          color: #161616;
        }

        .bar-indicator {
          position: relative;
          width: 28px;
          height: 8px;
          background-color: #22D3EE;
          border-radius: 10px;
        }
      `}</style>

      <div className="form-container w-[500px] h-[500px] bg-[#161616] rounded-[10px] shadow-[0px_15px_60px_#22D3EE] outline outline-1 outline-[#1e90b0] flex items-center justify-center p-[25px] relative">
        {/* Form Body */}
        <div className="w-[400px] absolute top-1/2 -translate-y-1/2">
          {/* Welcome Lines */}
          <div className="text-center leading-none">
            <button
              onClick={() => navigate('/')}
              className="text-[#22D3EE] font-semibold text-[40px] font-zen-dots hover:text-[#22D3EE]/80 transition-colors cursor-pointer bg-transparent border-none"
            >
              CR3O
            </button>
            <div className="text-white text-[22px] mt-[17px]">
              Welcome Back
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="mt-5 bg-red-900/50 border border-red-700 text-red-300 px-3 py-2 rounded-lg text-xs text-center">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-10">
            {/* Input Area */}
            <div className="space-y-[15px]">
              <div className="form-inp-wrapper">
                <input
                  type="email"
                  placeholder="Email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="form-inp-wrapper">
                <input
                  type="password"
                  placeholder="Password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="mt-5 w-full">
              <button
                type="submit"
                disabled={loading}
                className="submit-btn w-full text-[#22D3EE] bg-transparent font-semibold text-[16px] py-[14px] px-[13px] border-0 outline outline-1 outline-[#22D3EE] rounded-[8px] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </div>

            {/* Forgot Password */}
            <div className="text-center mt-[10px]">
              <a href="#" className="text-[#868686] text-[14px] no-underline hover:text-[#22D3EE] transition-colors">
                Forgot password?
              </a>
            </div>
          </form>

          {/* Bar Indicator */}
          <div className="flex justify-center mt-12">
            <div className="bar-indicator"></div>
          </div>

          {/* Sign Up Link */}
          <div className="text-center mt-8">
            <p className="text-[16px] text-[#868686]">
              Don't have an account?{' '}
              <button
                onClick={() => navigate('/signup')}
                className="text-[#22D3EE] hover:text-[#22D3EE]/80 font-medium transition-colors bg-transparent border-none cursor-pointer"
              >
                Sign up
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;