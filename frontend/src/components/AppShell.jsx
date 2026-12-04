import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import API from '../api/axiosInstance';

const PAGE_TITLES = {
  '/dashboard':         'Dashboard',
  '/projects':          'Projects',
  '/create-project':    'Post a Project',
  '/profile':           'My Profile',
  '/team':              'My Team',
  '/kanban':            'Task Board',
  '/chat':              'Team Chat',
  '/manage-applicants': 'Manage Applicants',
};

export default function AppShell({ children }) {
  const [collapsed, setCollapsed]   = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [showReportModal, setShowReportModal] = useState(false);
  const [reportSubject, setReportSubject]     = useState('');
  const [reportDesc, setReportDesc]           = useState('');
  const [reportLoading, setReportLoading]     = useState(false);
  const [reportSuccess, setReportSuccess]     = useState('');
  const [reportError, setReportError]         = useState('');

  const location = useLocation();
  const navigate = useNavigate();

  const token = sessionStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;

  const user = JSON.parse(sessionStorage.getItem('user') || '{}');
  const displayName = user.firstName || user.email?.split('@')[0] || 'User';
  const initials = (user.firstName?.[0] || user.email?.[0] || 'U').toUpperCase();

  const title = Object.entries(PAGE_TITLES).find(([k]) => location.pathname.startsWith(k))?.[1] || 'CollabLance';

  const handleSendReport = async (e) => {
    e.preventDefault();
    if (!reportSubject.trim() || !reportDesc.trim()) return;
    setReportLoading(true);
    setReportSuccess('');
    setReportError('');
    try {
      await API.post('/reports/submit', {
        subject: reportSubject.trim(),
        description: reportDesc.trim(),
        email: user.email,
        role: user.role
      });
      setReportSuccess('Your issue report has been submitted to the Admin!');
      setReportSubject('');
      setReportDesc('');
      setTimeout(() => {
        setShowReportModal(false);
        setReportSuccess('');
      }, 2000);
    } catch (err) {
      setReportError(err.response?.data?.message || 'Failed to submit report. Please try again.');
    } finally {
      setReportLoading(false);
    }
  };

  return (
    <div className="flex w-full min-h-screen bg-[#090A0F] font-sans relative overflow-x-hidden">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div
        className={`flex-1 flex flex-col min-h-screen max-w-full transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] max-[768px]:!ml-0 max-[768px]:!w-full ${
          collapsed ? 'ml-[72px] w-[calc(100%-72px)]' : 'ml-[240px] w-[calc(100%-240px)]'
        }`}
      >
        <header className="animate-header-slide sticky top-0 z-50 bg-[rgba(9,10,15,0.92)] backdrop-blur-[16px] border-b border-[#2D2D3F] px-7 h-[62px] flex items-center justify-between gap-4 w-full box-border shadow-[0_1px_0_rgba(124,58,237,0.08)]">
          <button
            className="hidden max-[768px]:flex relative bg-[#13141C] border border-[#2D2D3F] rounded-[10px] w-[38px] h-[38px] items-center justify-center cursor-pointer text-[16px] transition-all duration-200 hover:bg-[#1A1B26] hover:border-[#7C3AED]"
            onClick={() => setMobileOpen(true)}
          >☰</button>

          <div className="flex items-center gap-2 text-[15px] font-bold text-[#F9FAFB] shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] inline-block shadow-[0_0_8px_rgba(124,58,237,0.6)]" />
            {title}
          </div>

          <div className="flex items-center gap-2.5">
            {user.role !== 'ROLE_ADMIN' && (
              <button
                className="relative rounded-[10px] h-[38px] w-auto px-3 flex items-center justify-center gap-1.5 bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.3)] text-[#F87171] text-[13px] font-semibold cursor-pointer transition-all duration-200 hover:bg-[#1A1B26] hover:border-[#7C3AED]"
                onClick={() => setShowReportModal(true)}
                title="Report an issue to platform admin"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
                  <line x1="4" y1="22" x2="4" y2="15"></line>
                </svg>
                Report Issue
              </button>
            )}
            <div
              className="flex items-center gap-2 bg-[#13141C] border border-[#2D2D3F] rounded-[10px] py-[5px] pr-3 pl-[5px] cursor-pointer transition-all duration-200 hover:border-[#7C3AED] hover:bg-[rgba(124,58,237,0.15)] hover:-translate-y-px"
              onClick={() => navigate('/profile')}
              title="View My Profile"
            >
              <div className="w-7 h-7 rounded-[8px] bg-[linear-gradient(135deg,#7C3AED,#6366F1)] flex items-center justify-center text-[12px] font-bold text-white">
                {initials}
              </div>
              <span className="text-[13px] font-semibold text-[#E5E7EB]">{displayName}</span>
            </div>
          </div>
        </header>

        <main className="animate-content-fade flex-1 py-7 px-9 bg-[#090A0F] w-full box-border">
          {children}
        </main>
      </div>

      {showReportModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-[6px] flex items-center justify-center z-[1000]">
          <div className="bg-[#13141C] border border-[#2D2D3F] rounded-[16px] p-7 w-full max-w-[480px] shadow-[0_20px_40px_rgba(0,0,0,0.6)]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="m-0 text-[#F9FAFB] text-[18px] font-bold">Report an Issue to Admin</h3>
              <button
                onClick={() => setShowReportModal(false)}
                className="bg-transparent border-0 text-[#9CA3AF] cursor-pointer text-[18px]"
              >✕</button>
            </div>

            {reportSuccess && (
              <div className="p-3 rounded-[8px] bg-[rgba(16,185,129,0.15)] border border-[rgba(16,185,129,0.3)] text-[#34D399] text-[13px] mb-4">
                ✓ {reportSuccess}
              </div>
            )}
            {reportError && (
              <div className="p-3 rounded-[8px] bg-[rgba(239,68,68,0.15)] border border-[rgba(239,68,68,0.3)] text-[#F87171] text-[13px] mb-4">
                ⚠️ {reportError}
              </div>
            )}

            <form onSubmit={handleSendReport} className="flex flex-col gap-3.5">
              <div>
                <label className="block text-[12px] font-bold text-[#9CA3AF] mb-1.5">Subject / Topic</label>
                <input
                  type="text"
                  placeholder="e.g. Issue with milestone payment or project assignment"
                  value={reportSubject}
                  onChange={e => setReportSubject(e.target.value)}
                  required
                  className="w-full py-2.5 px-3.5 rounded-[8px] border border-[#374151] bg-[#0D0E15] text-white text-[14px] outline-none focus:outline-none focus:ring-0 focus:border-[#374151] box-border"
                />
              </div>

              <div>
                <label className="block text-[12px] font-bold text-[#9CA3AF] mb-1.5">Detailed Description</label>
                <textarea
                  rows="4"
                  placeholder="Describe what happened and any details for the admin..."
                  value={reportDesc}
                  onChange={e => setReportDesc(e.target.value)}
                  required
                  className="w-full py-2.5 px-3.5 rounded-[8px] border border-[#374151] bg-[#0D0E15] text-white text-[14px] outline-none focus:outline-none focus:ring-0 focus:border-[#374151] box-border font-sans"
                />
              </div>

              <div className="flex justify-end gap-2.5 mt-2.5">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="py-2.5 px-4 rounded-[8px] border border-[#374151] bg-transparent text-[#9CA3AF] cursor-pointer text-[13px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reportLoading}
                  className={`py-2.5 px-5 rounded-[8px] border-0 bg-[linear-gradient(135deg,#7C3AED,#6366F1)] text-white cursor-pointer text-[13px] font-bold ${
                    reportLoading ? 'opacity-70' : 'opacity-100'
                  }`}
                >
                  {reportLoading ? 'Submitting...' : 'Submit Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}