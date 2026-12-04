import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

const CLIENT_LINKS = [
  { to: '/dashboard',           icon: '⊞',  label: 'Dashboard'       },
  { to: '/my-projects',         icon: '📋',  label: 'My Projects'     },
  { to: '/project-history',     icon: '📜',  label: 'Project History' },
  { to: '/create-project',      icon: '✚',  label: 'Post a Project'   },
  { to: '/manage-applicants',   icon: '👥',  label: 'Applicants'      },
  { to: '/team',                icon: '🤝',  label: 'My Team'         },
  { to: '/kanban',              icon: '📌',  label: 'Task Board'      },
  { to: '/profile',             icon: '👤',  label: 'Profile'         },
];

const FREELANCER_LINKS = [
  { to: '/dashboard',  icon: '⊞',  label: 'Dashboard'     },
  { to: '/projects',   icon: '🔍',  label: 'Find Projects' },
  { to: '/team',       icon: '🤝',  label: 'My Team'       },
  { to: '/kanban',     icon: '📌',  label: 'Task Board'    },
  { to: '/profile',    icon: '👤',  label: 'Profile'       },
];

const ADMIN_LINKS = [
  { to: '/admin/users',       icon: '👥', label: 'Manage users' },
  { to: '/admin/projects',    icon: '📋', label: 'Manage projects' },
  { to: '/admin/categories',  icon: '📑', label: 'Manage categories' },
  { to: '/admin/reports',     icon: '📊', label: 'View reports' },
  { to: '/admin/activity',    icon: '⚡', label: 'Monitor platform activity' },
];

const NAV_DELAYS = [
  '[animation-delay:.02s]',
  '[animation-delay:.05s]',
  '[animation-delay:.08s]',
  '[animation-delay:.08s]',
  '[animation-delay:.11s]',
  '[animation-delay:.14s]',
  '[animation-delay:.17s]',
  '[animation-delay:.20s]',
];

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem('user') || '{}');

  const links = user.role === 'ROLE_ADMIN' ? ADMIN_LINKS
              : user.role === 'ROLE_CLIENT' ? CLIENT_LINKS
              : FREELANCER_LINKS;
  const displayName = user.firstName
    ? `${user.firstName} ${user.lastName || ''}`.trim()
    : user.email?.split('@')[0] || 'User';
  const initials = (user.firstName?.[0] || '') + (user.lastName?.[0] || '') || user.email?.[0]?.toUpperCase() || 'U';

  const roleLabel = user.role === 'ROLE_ADMIN' ? 'Admin' : user.role === 'ROLE_CLIENT' ? 'Client' : 'Freelancer';
  const roleBadgeClass =
    user.role === 'ROLE_ADMIN'
      ? 'bg-[#EF444420] text-[#EF4444]'
      : user.role === 'ROLE_CLIENT'
      ? 'bg-[#10B98120] text-[#10B981]'
      : 'bg-[#7C3AED20] text-[#7C3AED]';

  const handleLogout = () => {
    sessionStorage.clear();
    navigate('/login');
  };

  const Inner = () => (
    <div className="h-screen w-full flex flex-col bg-[#090A0F] border-r border-[#2D2D3F] font-sans relative overflow-hidden">
      <div className="flex items-center justify-between py-4 px-3 border-b border-[#2D2D3F] min-h-[62px] shrink-0">
        {!collapsed && (
          <div className="flex items-center gap-2.5">
            <div className="w-[34px] h-[34px] rounded-[10px] bg-[linear-gradient(135deg,#7C3AED,#6366F1)] flex items-center justify-center text-[17px] shrink-0 shadow-[0_4px_12px_rgba(124,58,237,0.4)]">
              🚀
            </div>
            <span className="text-[16px] font-extrabold text-[#F9FAFB] tracking-[-0.3px]">
              Collab<span className="text-[#7C3AED]">Lance</span>
            </span>
          </div>
        )}
        {collapsed && (
          <div className="w-[34px] h-[34px] rounded-[10px] bg-[linear-gradient(135deg,#7C3AED,#6366F1)] flex items-center justify-center text-[17px] shrink-0 shadow-[0_4px_12px_rgba(124,58,237,0.4)] mx-auto">
            🚀
          </div>
        )}
        {!collapsed && (
          <button
            onClick={() => setCollapsed(true)}
            className="bg-[#13141C] border border-[#2D2D3F] rounded-[8px] w-7 h-7 flex items-center justify-center text-[#6B7280] cursor-pointer text-[16px] font-bold transition-all duration-200 shrink-0 font-sans hover:bg-[#1A1B26] hover:text-[#A855F7]"
          >‹</button>
        )}
      </div>

      {collapsed && (
        <div className="p-2 border-b border-[#2D2D3F]">
          <button
            onClick={() => setCollapsed(false)}
            className="bg-[#13141C] border border-[#2D2D3F] rounded-[8px] w-7 h-7 flex items-center justify-center text-[#6B7280] cursor-pointer text-[16px] font-bold transition-all duration-200 shrink-0 font-sans mx-auto hover:bg-[#1A1B26] hover:text-[#A855F7]"
          >›</button>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {!collapsed && (
          <p className="text-[10px] font-bold text-[#6B7280] tracking-[1px] uppercase px-3 mb-2">
            NAVIGATION
          </p>
        )}
        {links.map((link, i) => (
          <div key={link.to} className={`relative group animate-slide-in ${NAV_DELAYS[i] || ''}`}>
            <NavLink
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-[10px] text-[13.5px] no-underline transition-all duration-[180ms] ease-in-out border-l-2 relative mb-0.5 ${
                  collapsed ? 'justify-center py-3 px-0' : 'justify-start py-2.5 px-3'
                } ${
                  isActive
                    ? 'bg-[rgba(124,58,237,0.15)] text-[#A855F7] border-l-[#7C3AED] font-semibold'
                    : 'text-[#9CA3AF] border-l-transparent font-medium hover:bg-[rgba(124,58,237,0.08)] hover:text-[#E5E7EB]'
                }`
              }
              onClick={() => setMobileOpen && setMobileOpen(false)}
            >
              <span className="text-[17px] shrink-0">{link.icon}</span>
              {!collapsed && <span>{link.label}</span>}
            </NavLink>
            {collapsed && (
              <span className="absolute left-[58px] top-1/2 -translate-y-1/2 bg-[#1A1B26] text-[#F9FAFB] text-[12px] font-semibold py-1.5 px-3 rounded-[8px] whitespace-nowrap opacity-0 group-hover:opacity-100 border border-[#2D2D3F] z-[9999] transition-opacity duration-150 shadow-[0_4px_16px_rgba(0,0,0,0.5)] pointer-events-none">
                {link.label}
              </span>
            )}
          </div>
        ))}
      </nav>

      <div className="border-t border-[#2D2D3F] py-2.5 px-2 shrink-0">
        <div
          className="flex items-center justify-center gap-2.5 p-2 rounded-[10px] mb-1 transition-all duration-200 cursor-pointer hover:bg-[rgba(124,58,237,0.12)]"
          onClick={() => { navigate('/profile'); setMobileOpen && setMobileOpen(false); }}
          title="View My Profile"
        >
          <div className="w-[34px] h-[34px] rounded-full shrink-0 bg-[linear-gradient(135deg,#7C3AED,#6366F1)] flex items-center justify-center text-[12px] font-bold text-white shadow-[0_2px_8px_rgba(124,58,237,0.4)]">
            {initials.toUpperCase()}
          </div>
          {!collapsed && (
            <div className="overflow-hidden flex-1">
              <p className="m-0 text-[13px] font-semibold text-[#F9FAFB] whitespace-nowrap overflow-hidden text-ellipsis">
                {displayName}
              </p>
              <span className={`text-[10px] font-bold py-[2px] px-2 rounded-[20px] inline-block mt-[2px] ${roleBadgeClass}`}>
                {roleLabel}
              </span>
            </div>
          )}
        </div>

        <button
          onClick={handleLogout}
          className={`flex items-center justify-center gap-2.5 w-full rounded-[10px] border-0 bg-transparent text-[#6B7280] text-[13px] font-medium cursor-pointer transition-all duration-200 font-sans hover:bg-[rgba(239,68,68,0.1)] hover:text-[#F87171] ${
            collapsed ? 'py-2.5 px-0' : 'py-2.5 px-3'
          }`}
        >
          {!collapsed && (
            <span className="text-[red] text-[20px] border border-[red] rounded-[4px] py-1 px-5">
              Logout ⏻
            </span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div
        className={`max-[768px]:hidden shrink-0 transition-[width] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] fixed top-0 left-0 bottom-0 z-[100] ${
          collapsed ? 'w-[72px]' : 'w-[240px]'
        }`}
      >
        <Inner />
      </div>

      {mobileOpen && (
        <>
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-[4px] z-[200]"
          />
          <div className="fixed top-0 left-0 bottom-0 w-[260px] z-[201]">
            <Inner />
          </div>
        </>
      )}
    </>
  );
}