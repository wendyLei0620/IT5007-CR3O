import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SignUp: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const resp = await fetch('/api/users/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const body = await resp.json();
      if (resp.ok) {
        alert('Registration successful. Please check your email to verify.');
        navigate('/');
      } else {
        setError(body.message || 'Registration failed');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white py-12">
      <div className="w-full max-w-md bg-gray-900 p-8 rounded-lg border border-gray-800">
        <h2 className="text-2xl font-semibold mb-4">Create an account</h2>
        {error && <div className="text-sm text-red-400 mb-3">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="w-full p-2 rounded bg-black/60" />
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" className="w-full p-2 rounded bg-black/60" />
          <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" type="password" className="w-full p-2 rounded bg-black/60" />
          <div className="flex gap-2">
            <button type="submit" disabled={loading} className="flex-1 py-2 bg-cyan-400 text-black rounded">Sign up</button>
            <button type="button" onClick={() => navigate('/')} className="flex-1 py-2 bg-gray-700 rounded">Cancel</button>
          </div>
        </form>
        <p className="text-sm text-gray-400 mt-4">Already have an account? <button onClick={() => navigate('/signin')} className="text-cyan-400">Sign in</button></p>
      </div>
    </div>
  );
};

export default SignUp;
