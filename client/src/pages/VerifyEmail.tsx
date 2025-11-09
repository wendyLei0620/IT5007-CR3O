import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Loader } from 'lucide-react';

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verifyToken = async () => {
      const token = searchParams.get('token');
      // const email = searchParams.get('email'); //
      if (!token) {
        setStatus('error');
        setMessage('Invalid verification link: Token is missing.');
        return;
      }

      try {

        const response = await fetch(`/api/auth/verify-email?token=${token}`);
        const body = await response.json();

        if (!response.ok) {
          // 如果后端返回错误 (e.g., 400, 404)
          throw new Error(body.error || 'Verification failed.');
        }

        // 验证成功
        setStatus('success');
        setMessage(body.message || 'Email verified successfully!');

        // 3秒后自动跳转到登录页
        setTimeout(() => {
          navigate('/signin');
        }, 3000);

      } catch (error: any) {
        
        setStatus('error');
        setMessage(error.message || 'A network error occurred. Please try again.');
      }
    };

    verifyToken();
  }, [searchParams, navigate]); 

  const renderContent = () => {
    switch (status) {
      case 'success':
        return (
          <>
            <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <h2 className="text-2xl font-zen-dots text-white mb-2">Email Verified!</h2>
            <p className="text-gray-400 mb-6">{message}</p>
            <p className="text-sm text-gray-500">Redirecting to sign-in page...</p>
          </>
        );
      case 'error':
        return (
          <>
            <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-2xl font-zen-dots text-white mb-2">Verification Failed</h2>
            <p className="text-gray-400 mb-6">{message}</p>
            <div className="flex gap-3 justify-center">
              <Link to="/" className="px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors">
                Go Home
              </Link>
            </div>
          </>
        );
      case 'verifying':
      default:
        return (
          <>
            <Loader className="w-16 h-16 text-cyan-400 animate-spin mx-auto mb-4" />
            <h2 className="text-2xl font-zen-dots text-white mb-2">Verifying Email...</h2>
            <p className="text-gray-400">Please wait while we verify your email address.</p>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white">
      <div className="w-full max-w-lg mx-4 bg-gray-800 p-10 rounded-2xl shadow-2xl border border-gray-700 text-center">
        {renderContent()}
      </div>
    </div>
  );
};

export default VerifyEmail;