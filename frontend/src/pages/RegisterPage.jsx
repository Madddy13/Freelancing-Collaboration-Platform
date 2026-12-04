import React, { useState, useEffect } from 'react';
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

const BriefcaseIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
  </svg>
);

const CodeIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 18 22 12 16 6"></polyline>
    <polyline points="8 6 2 12 8 18"></polyline>
  </svg>
);

export default function RegisterPage() {
  const [step, setStep]           = useState(1);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName]   = useState('');
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [showPwd, setShowPwd]     = useState(false);
  const [role, setRole]           = useState('');
  const [skills, setSkills]       = useState('');
  const [error, setError]         = useState('');
  const [loading, setLoading]     = useState(false);
  const [strength, setStrength]   = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    let s = 0;
    if (password.length >= 6) s++;
    if (password.length >= 10) s++;
    if (/[A-Z]/.test(password)) s++;
    if (/[0-9]/.test(password)) s++;
    if (/[^A-Za-z0-9]/.test(password)) s++;
    setStrength(s);
  }, [password]);

  const strengthBgClasses = ['bg-[#2D2D3F]','bg-[#EF4444]','bg-[#F97316]','bg-[#F59E0B]','bg-[#10B981]','bg-[#7C3AED]'];
  const strengthTextClasses = ['text-[#2D2D3F]','text-[#EF4444]','text-[#F97316]','text-[#F59E0B]','text-[#10B981]','text-[#7C3AED]'];
  const strengthLabels = ['','Too Weak','Weak','Fair','Good','Strong'];

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await API.post('/auth/register', {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        skills: role === 'ROLE_FREELANCER' ? skills.trim() : undefined,
      });
      if (res.data?.token) {
        sessionStorage.setItem('token', res.data.token);
        sessionStorage.setItem('user', JSON.stringify(res.data));
        navigate('/dashboard');
      } else {
        navigate('/login');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || err.message;
      setError(typeof msg === 'string' ? msg : 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex font-sans bg-[#090A0F] relative overflow-x-hidden">
      <div className="fixed -top-[10%] left-[20%] w-[60vw] h-[50vh] bg-[radial-gradient(ellipse,rgba(124,58,237,0.1)_0%,transparent_70%)] pointer-events-none z-0" />

      <div className="flex-1 flex items-center justify-center py-[60px] px-[5%] relative z-[1]">
        <div className="max-w-[480px] w-full">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-11 h-11 rounded-[12px] bg-[linear-gradient(135deg,#7C3AED,#6366F1)] flex items-center justify-center shadow-[0_4px_16px_rgba(124,58,237,0.5)]">
              <RocketIcon />
            </div>
            <span className="text-[22px] font-extrabold text-[#F9FAFB] tracking-[-0.5px]">
              Collab<span className="text-[#7C3AED]">Lance</span>
            </span>
          </div>
          <h1 className="text-[40px] font-extrabold text-[#F9FAFB] leading-[1.2] m-0 mb-4 tracking-[-0.5px]">
            Join thousands of professionals today.
          </h1>
          <p className="text-[15px] text-[#6B7280] leading-[1.7] m-0 mb-10">
            Whether you're a client or a freelancer — CollabLance is where careers are built.
          </p>

          <div className="flex flex-col gap-5">
            {[
              [<BoltIcon key="bolt"/>,'Fast Hiring','Get proposals within 24 hours'],
              [<ShieldIcon key="shield"/>,'Secure Payments','Milestone-based with full protection'],
              [<GlobeIcon key="globe"/>,'Global Network','Access talent from 150+ countries'],
            ].map(([icon, title, desc]) => (
              <div key={title} className="flex items-start gap-4">
                <div className="w-[42px] h-[42px] rounded-[12px] bg-[rgba(124,58,237,0.1)] border border-[rgba(124,58,237,0.2)] flex items-center justify-center shrink-0">
                  {icon}
                </div>
                <div>
                  <div className="font-bold text-[#F9FAFB] text-[15px] mb-[3px]">{title}</div>
                  <div className="text-[13px] text-[#6B7280] leading-[1.5]">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-[640px] flex items-center justify-center py-12 px-[5%] border-l border-[#2D2D3F] bg-[rgba(13,14,21,0.6)] backdrop-blur-[20px] relative z-[1]">
        <div className="animate-fade-up-lg bg-[#13141C] border border-[#2D2D3F] rounded-[24px] p-10 w-full max-w-[520px] shadow-[0_8px_40px_rgba(0,0,0,0.5)]">
          <div className="mb-6">
            <h2 className="text-[24px] font-extrabold text-[#F9FAFB] m-0 mb-1.5 tracking-[-0.3px]">
              Create Your Account
            </h2>
            <p className="text-[14px] text-[#6B7280] m-0">Join CollabLance as a Client or Freelancer</p>
          </div>

          {error && (
            <div className="bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.25)] text-[#F87171] rounded-[10px] py-3 px-3.5 text-[13px] mb-4 flex items-center gap-2">
              <span className="text-[#EF4444] font-bold">!</span> {error}
            </div>
          )}

          {step === 1 && (
            <div>
              <p className="text-[13px] text-[#9CA3AF] mb-4 font-medium">First, tell us who you are:</p>
              <div className="grid grid-cols-2 gap-4 mb-6">
                {[
                  {
                    val: 'ROLE_CLIENT',
                    icon: <BriefcaseIcon />,
                    title: "I'm a Client",
                    sub: 'I want to hire talent',
                    activeClasses: 'border-[#7C3AED] bg-[rgba(124,58,237,0.12)] shadow-[0_0_24px_#7C3AED25]',
                    badgeClass: 'bg-[#7C3AED]',
                  },
                  {
                    val: 'ROLE_FREELANCER',
                    icon: <CodeIcon />,
                    title: "I'm a Freelancer",
                    sub: 'I want to find work',
                    activeClasses: 'border-[#10B981] bg-[rgba(16,185,129,0.1)] shadow-[0_0_24px_#10B98125]',
                    badgeClass: 'bg-[#10B981]',
                  },
                ].map(opt => (
                  <div
                    key={opt.val}
                    onClick={() => setRole(opt.val)}
                    className={`py-6 px-4 rounded-[14px] text-center cursor-pointer border-2 transition-all duration-200 hover:-translate-y-0.5 ${
                      role === opt.val ? opt.activeClasses : 'border-[#2D2D3F] bg-[#0D0E15] shadow-none'
                    }`}
                  >
                    <div className="flex justify-center mb-2.5">{opt.icon}</div>
                    <div className="font-bold text-[15px] text-[#F9FAFB] mb-1">{opt.title}</div>
                    <div className="text-[12px] text-[#6B7280]">{opt.sub}</div>
                    {role === opt.val && (
                      <div className={`mt-2.5 ${opt.badgeClass} text-white rounded-[20px] py-[3px] px-3 text-[11px] font-bold inline-block`}>
                        Selected ✓
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <button
                onClick={() => {
                  if (!role) { setError('Please select your role.'); return; }
                  setError(''); setStep(2);
                }}
                className={`w-full p-3.5 border-0 rounded-[10px] text-[15px] font-bold font-sans flex items-center justify-center gap-2 transition-all duration-200 hover:enabled:-translate-y-0.5 hover:enabled:shadow-[0_8px_28px_rgba(124,58,237,0.55)] ${
                  role
                    ? 'bg-[linear-gradient(135deg,#7C3AED,#6366F1)] text-[#F9FAFB] cursor-pointer shadow-[0_4px_16px_rgba(124,58,237,0.4)]'
                    : 'bg-[#1A1B26] text-[#4B5563] cursor-default shadow-none'
                }`}
              >Continue</button>
            </div>
          )}

          {step === 2 && (
            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              <div className="flex items-center justify-between mb-1">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="bg-transparent border-0 text-[#7C3AED] cursor-pointer text-[13px] font-semibold p-0 font-sans"
                >
                  ← Change Role
                </button>
                <span
                  className={`py-[3px] px-3 rounded-[20px] text-[11px] font-bold border ${
                    role === 'ROLE_CLIENT'
                      ? 'bg-[rgba(124,58,237,0.15)] text-[#A855F7] border-[rgba(124,58,237,0.3)]'
                      : 'bg-[rgba(16,185,129,0.12)] text-[#34D399] border-[rgba(16,185,129,0.3)]'
                  }`}
                >
                  {role === 'ROLE_CLIENT' ? 'Client' : 'Freelancer'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#6B7280] uppercase tracking-[0.5px] mb-1.5">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={e => setFirstName(e.target.value)}
                    placeholder="John"
                    required
                    className="w-full py-3 px-3.5 bg-[#0D0E15] border-[1.5px] border-[#2D2D3F] rounded-[10px] text-[#F9FAFB] text-[14px] font-sans outline-none focus:outline-none focus:ring-0 focus:border-[#7C3AED] focus:shadow-[0_0_0_3px_rgba(124,58,237,0.2)] focus:bg-[#0D0E15] transition-all duration-200 box-border"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#6B7280] uppercase tracking-[0.5px] mb-1.5">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={e => setLastName(e.target.value)}
                    placeholder="Doe"
                    required
                    className="w-full py-3 px-3.5 bg-[#0D0E15] border-[1.5px] border-[#2D2D3F] rounded-[10px] text-[#F9FAFB] text-[14px] font-sans outline-none focus:outline-none focus:ring-0 focus:border-[#7C3AED] focus:shadow-[0_0_0_3px_rgba(124,58,237,0.2)] focus:bg-[#0D0E15] transition-all duration-200 box-border"
                  />
                </div>
              </div>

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
                    placeholder="john@example.com"
                    required
                    className="w-full py-3 pr-3.5 pl-10 bg-[#0D0E15] border-[1.5px] border-[#2D2D3F] rounded-[10px] text-[#F9FAFB] text-[14px] font-sans outline-none focus:outline-none focus:ring-0 focus:border-[#7C3AED] focus:shadow-[0_0_0_3px_rgba(124,58,237,0.2)] focus:bg-[#0D0E15] transition-all duration-200 box-border"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#6B7280] uppercase tracking-[0.5px] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute left-[13px] top-1/2 -translate-y-1/2 flex items-center pointer-events-none z-[1]">
                    <LockIcon />
                  </span>
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Min. 6 characters"
                    minLength={6}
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
                {password && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1">
                      {[1,2,3,4,5].map(i => (
                        <div
                          key={i}
                          className={`flex-1 h-[3px] rounded-[4px] transition-[background] duration-300 ${
                            i <= strength ? strengthBgClasses[strength] : 'bg-[#2D2D3F]'
                          }`}
                        />
                      ))}
                    </div>
                    <span className={`text-[11px] font-semibold ${strengthTextClasses[strength]}`}>
                      {strengthLabels[strength]}
                    </span>
                  </div>
                )}
              </div>

              {role === 'ROLE_FREELANCER' && (
                <div>
                  <label className="block text-[11px] font-bold text-[#6B7280] uppercase tracking-[0.5px] mb-1.5">
                    Skills (Comma-Separated) *
                  </label>
                  <input
                    type="text"
                    value={skills}
                    onChange={e => setSkills(e.target.value)}
                    placeholder="e.g. React, Java, Spring Boot, MySQL"
                    required
                    className="w-full py-3 px-3.5 bg-[#0D0E15] border-[1.5px] border-[#2D2D3F] rounded-[10px] text-[#F9FAFB] text-[14px] font-sans outline-none focus:outline-none focus:ring-0 focus:border-[#7C3AED] focus:shadow-[0_0_0_3px_rgba(124,58,237,0.2)] focus:bg-[#0D0E15] transition-all duration-200 box-border"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`w-full p-3.5 mt-1.5 bg-[linear-gradient(135deg,#7C3AED,#6366F1)] text-[#F9FAFB] border-0 rounded-[10px] text-[15px] font-bold font-sans flex items-center justify-center gap-2 shadow-[0_4px_16px_rgba(124,58,237,0.4)] transition-all duration-200 hover:enabled:-translate-y-0.5 hover:enabled:shadow-[0_8px_28px_rgba(124,58,237,0.55)] ${
                  loading ? 'opacity-70 cursor-not-allowed' : 'opacity-100 cursor-pointer'
                }`}
              >
                {loading
                  ? <><span className="inline-block w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin-fast" /> Creating Account...</>
                  : 'Create Account'
                }
              </button>
            </form>
          )}

          <p className="text-center mt-6 text-[14px] text-[#6B7280]">
            Already have an account?{' '}
            <Link to="/login" className="text-[#A855F7] font-bold">Log In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}