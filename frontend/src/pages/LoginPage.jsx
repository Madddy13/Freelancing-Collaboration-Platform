import React, { useState } from 'react';
import API from '../api/axiosInstance';
import { useNavigate, Link } from 'react-router-dom';

const MailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2"></rect>
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
  </svg>
);

const LockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
  </svg>
);

const EyeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
    <circle cx="12" cy="12" r="3"></circle>
  </svg>
);

const EyeOffIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path>
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path>
    <path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path>
    <line x1="2" x2="22" y1="2" y2="22"></line>
  </svg>
);

const RocketIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.71 1.26-1.55 1.66-2.45c.42.02.84.05 1.26.05c7 0 10-7 10-7s-7 3-7 10c0 .42.03.84.05 1.26c-.9-.4-1.74-.95-2.45-1.66z"></path>
    <path d="M12 15l-3-3"></path>
  </svg>
);

const ShieldIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
  </svg>
);

const BoltIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
  </svg>
);

const GlobeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="2" y1="12" x2="22" y2="12"></line>
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
  </svg>
);

export default function LoginPage() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd]   = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await API.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password,
      });
      if (res.data?.token) {
        sessionStorage.setItem('token', res.data.token);
        sessionStorage.setItem('user', JSON.stringify(res.data));
        navigate('/dashboard');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || err.message;
      setError(typeof msg === 'string' ? msg : 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex font-sans bg-[#090A0F] relative overflow-x-hidden">
      <div className="fixed -top-[10%] left-[20%] w-[60vw] h-[50vh] bg-[radial-gradient(ellipse,rgba(124,58,237,0.1)_0%,transparent_70%)] pointer-events-none z-0" />
      <div className="fixed bottom-[5%] right-[5%] w-[30vw] h-[30vh] bg-[radial-gradient(ellipse,rgba(99,102,241,0.07)_0%,transparent_70%)] pointer-events-none z-0" />

      <div className="flex-1 flex items-center justify-center py-[60px] px-[5%] relative z-[1]">
        <div className="max-w-[480px] w-full">
          <div className="flex items-center gap-3 mb-11">
            <div className="w-11 h-11 rounded-[12px] bg-[linear-gradient(135deg,#7C3AED,#6366F1)] flex items-center justify-center shadow-[0_4px_16px_rgba(124,58,237,0.5)]">
              <RocketIcon />
            </div>
            <span className="text-[22px] font-extrabold text-[#F9FAFB] tracking-[-0.5px]">
              Collab<span className="text-[#7C3AED]">Lance</span>
            </span>
          </div>
          <h1 className="text-[42px] font-extrabold text-[#F9FAFB] leading-[1.15] m-0 mb-5 tracking-[-1px] whitespace-pre-line">
            The Future of{'\n'}
            <span className="bg-[linear-gradient(135deg,#A855F7,#6366F1)] bg-clip-text text-transparent block">
              Freelance Work
            </span>
          </h1>
          <p className="text-[15px] text-[#6B7280] leading-[1.7] m-0 mb-10">
            Connect with world-class talent, manage projects seamlessly, and build teams — all in one obsidian-dark workspace.
          </p>

          <div className="flex gap-4 mb-9">
            {[['12K+','Freelancers'],['3K+','Projects'],['98%','Success Rate']].map(([val,lab]) => (
              <div
                key={lab}
                className="bg-[rgba(124,58,237,0.08)] border border-[rgba(124,58,237,0.2)] rounded-[12px] py-3.5 px-[18px] flex-1"
              >
                <div className="text-[22px] font-extrabold text-[#A855F7] leading-none">{val}</div>
                <div className="text-[11px] text-[#6B7280] mt-1 uppercase tracking-[0.5px]">{lab}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            {[
              [<BoltIcon key="bolt"/>, 'Instant Matching'],
              [<ShieldIcon key="shield"/>, 'Secure Payments'],
              [<GlobeIcon key="globe"/>, 'Global Talent']
            ].map(([icon,txt]) => (
              <div key={txt} className="flex items-center gap-3">
                <div className="w-[34px] h-[34px] rounded-[8px] bg-[rgba(124,58,237,0.1)] flex items-center justify-center shrink-0">
                  {icon}
                </div>
                <span className="text-[#9CA3AF] text-[14px]">{txt}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-[600px] flex items-center justify-center py-12 px-[5%] border-l border-[#2D2D3F] bg-[rgba(13,14,21,0.6)] backdrop-blur-[20px] relative z-[1]">
        <div className="animate-fade-up-lg bg-[#13141C] border border-[#2D2D3F] rounded-[24px] p-10 w-full max-w-[480px] shadow-[0_8px_40px_rgba(0,0,0,0.5)]">
          <div className="mb-7">
            <h2 className="text-[24px] font-extrabold text-[#F9FAFB] m-0 mb-1 tracking-[-0.3px]">Welcome Back</h2>
            <p className="text-[14px] text-[#6B7280] m-0">Sign in to your workspace to continue</p>
          </div>

          {error && (
            <div className="bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.25)] text-[#F87171] rounded-[10px] py-3 px-3.5 text-[13px] flex items-center gap-2 mb-1">
              <span className="text-[#EF4444] font-bold">!</span> {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div>
              <label className="block text-[11px] font-bold text-[#6B7280] uppercase tracking-[0.5px] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute left-[13px] top-1/2 -translate-y-1/2 flex items-center pointer-events-none z-[1]">
                  <MailIcon />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full py-3 pr-3.5 pl-10 bg-[#0D0E15] border-[1.5px] border-[#2D2D3F] rounded-[10px] text-[#F9FAFB] text-[14px] font-sans outline-none focus:outline-none focus:ring-0 focus:border-[#7C3AED] focus:shadow-[0_0_0_3px_rgba(124,58,237,0.2)] focus:bg-[#0D0E15] transition-all duration-200 box-border"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-[11px] font-bold text-[#6B7280] uppercase tracking-[0.5px] mb-1.5">
                  Password
                </label>
                <Link to="/forgot-password" className="text-[12px] text-[#7C3AED] font-semibold">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <span className="absolute left-[13px] top-1/2 -translate-y-1/2 flex items-center pointer-events-none z-[1]">
                  <LockIcon />
                </span>
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full py-3 pr-[42px] pl-10 bg-[#0D0E15] border-[1.5px] border-[#2D2D3F] rounded-[10px] text-[#F9FAFB] text-[14px] font-sans outline-none focus:outline-none focus:ring-0 focus:border-[#7C3AED] focus:shadow-[0_0_0_3px_rgba(124,58,237,0.2)] focus:bg-[#0D0E15] transition-all duration-200 box-border"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-0 cursor-pointer flex items-center p-0"
                  title={showPwd ? "Hide Password" : "Show Password"}
                >
                  {showPwd ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full p-3.5 bg-[linear-gradient(135deg,#7C3AED,#6366F1)] text-[#F9FAFB] border-0 rounded-[10px] text-[15px] font-bold font-sans flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(124,58,237,0.4)] transition-all duration-200 hover:enabled:-translate-y-0.5 hover:enabled:shadow-[0_8px_28px_rgba(124,58,237,0.55)] ${
                loading ? 'opacity-70 cursor-not-allowed' : 'opacity-100 cursor-pointer'
              }`}
            >
              {loading
                ? <><span className="inline-block w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin-fast" /> Signing in...</>
                : 'Sign In'
              }
            </button>
          </form>

          <p className="text-center mt-5 text-[14px] text-[#6B7280]">
            Don't have an account?{' '}
            <Link to="/register" className="text-[#A855F7] font-bold">Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}