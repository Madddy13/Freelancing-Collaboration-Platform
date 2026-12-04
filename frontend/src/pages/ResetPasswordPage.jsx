import React, { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import API from '../api/axiosInstance';
import Logo from '../components/ui/Logo';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [newPassword, setNewPassword]     = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [done, setDone]     = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.'); return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.'); return;
    }
    setLoading(true); setError('');
    try {
      await API.post('/auth/reset-password', { token, newPassword });
      setDone(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Reset link is invalid or expired.');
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
            Create New Password
          </h2>
        </div>

        {done ? (
          <div className="bg-[#d1fae5] border border-[#6ee7b7] rounded-[12px] p-5 text-center">
            <div className="text-[32px] mb-2">🎉</div>
            <p className="text-[#065f46] font-semibold m-0">Password reset successfully!</p>
            <p className="text-[#047857] text-[13px] mt-1">Redirecting you to login...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && (
              <div className="bg-[#fef2f2] border border-[#fca5a5] rounded-[10px] p-3 text-[#b91c1c] text-[13px] mb-4">
                {error}
              </div>
            )}
            {['New Password', 'Confirm Password'].map((label, i) => (
              <div key={label} className="mb-4">
                <label className="block text-[12px] font-bold text-[#475569] mb-2">
                  {label.toUpperCase()}
                </label>
                <input
                  type="password"
                  value={i === 0 ? newPassword : confirmPassword}
                  onChange={e => i === 0 ? setNewPassword(e.target.value) : setConfirmPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  required
                  className="w-full py-3 px-4 border border-[#e2e8f0] rounded-[10px] text-[14px] font-sans text-black bg-white box-border focus:outline-none focus:ring-0 focus:border-[#e2e8f0]"
                />
              </div>
            ))}
            <button
              type="submit"
              disabled={loading || !token}
              className="w-full p-[13px] bg-[linear-gradient(135deg,#4f46e5,#3b82f6)] text-white border-0 rounded-[10px] text-[14px] font-bold cursor-pointer"
            >
              {loading ? 'Resetting...' : '🔑 Reset Password'}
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