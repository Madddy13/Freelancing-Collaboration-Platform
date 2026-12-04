import React, { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import API from '../api/axiosInstance';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Missing email verification token.');
      return;
    }

    API.get(`/auth/verify-email?token=${token}`)
      .then(res => {
        setStatus('success');
        setMessage(res.data?.message || 'Email verified successfully!');
        setTimeout(() => navigate('/login'), 2500);
      })
      .catch(err => {
        setStatus('error');
        setMessage(err.response?.data?.error || 'Verification token is invalid or has expired.');
      });
  }, [token, navigate]);

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#090A0F] font-sans p-5">
      <div className="animate-fade-up-lg bg-[#13141C] border border-[#2D2D3F] rounded-[24px] py-10 px-8 max-w-[440px] w-full text-center shadow-[0_8px_40px_rgba(0,0,0,0.5)]">
        <div className="text-[48px] mb-4">
          {status === 'verifying' ? '⏳' : status === 'success' ? '✅' : '❌'}
        </div>

        <h2 className="text-[22px] font-extrabold text-[#F9FAFB] m-0 mb-2">
          {status === 'verifying' ? 'Verifying Email...' : status === 'success' ? 'Email Verified!' : 'Verification Failed'}
        </h2>

        <p className="text-[14px] text-[#9CA3AF] m-0 leading-[1.6]">{message}</p>

        {status === 'verifying' && (
          <div className="flex justify-center mt-4">
            <div className="w-6 h-6 border-[3px] border-[rgba(124,58,237,0.2)] border-t-[#7C3AED] rounded-full animate-spin-fast" />
          </div>
        )}

        {status === 'success' && (
          <p className="text-[13px] text-[#10B981] mt-3">
            Redirecting to login in 2 seconds...
          </p>
        )}

        <div className="mt-6">
          <Link
            to="/login"
            className="inline-block py-3 px-6 bg-[linear-gradient(135deg,#7C3AED,#6366F1)] text-white rounded-[10px] font-bold text-[14px] no-underline shadow-[0_4px_16px_rgba(124,58,237,0.4)]"
          >
            Go to Login →
          </Link>
        </div>
      </div>
    </div>
  );
}
