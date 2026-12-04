import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axiosInstance';
import Logo from '../components/ui/Logo';

export default function ForgotPasswordPage() {
  const [email, setEmail]     = useState('');
  const [sent, setSent]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await API.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[linear-gradient(135deg,#0f172a_0%,#1e293b_100%)]">
      <div className="bg-white rounded-[20px] p-10 w-full max-w-[420px] shadow-[0_20px_60px_rgba(0,0,0,0.3)] font-sans">
        <div className="text-center mb-7">
          <div className="flex justify-center">
            <Logo dark={false} />
          </div>
          <h2 className="text-[22px] font-extrabold text-[#0f172a] mt-5 mb-1">
            Forgot Password?
          </h2>
          <p className="text-[#64748b] text-[14px]">
            Enter your email to receive a password reset link.
          </p>
        </div>

        {sent ? (
          <div className="bg-[#d1fae5] border border-[#6ee7b7] rounded-[12px] p-5 text-center">
            <div className="text-[32px] mb-2">📬</div>
            <p className="text-[#065f46] font-semibold m-0">Email sent!</p>
            <p className="text-[#047857] text-[13px] mt-1">
              Check your inbox for the password reset link. It expires in 30 minutes.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && (
              <div className="bg-[#fef2f2] border border-[#fca5a5] rounded-[10px] p-3 text-[#b91c1c] text-[13px] mb-4">
                {error}
              </div>
            )}
            <div className="mb-4">
              <label className="block text-[12px] font-bold text-[#475569] mb-2">
                EMAIL ADDRESS
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full py-3 px-4 border border-black rounded-[10px] text-[14px] font-sans text-black bg-white box-border focus:outline-none focus:ring-0 focus:border-black"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className={`w-full p-[13px] bg-[linear-gradient(135deg,#4f46e5,#3b82f6)] text-white border-0 rounded-[10px] text-[14px] font-bold ${
                loading ? 'cursor-not-allowed opacity-70' : 'cursor-pointer opacity-100'
              }`}
            >
              {loading ? 'Sending...' : '📧 Send Reset Link'}
            </button>
          </form>
        )}

        <p className="text-center mt-5 text-[13px] text-[#64748b]">
          <Link to="/login" className="text-[#6366f1] font-semibold">← Back to Login</Link>
        </p>
      </div>
    </div>
  );
}