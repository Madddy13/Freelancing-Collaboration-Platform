import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axiosInstance';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';

export default function DashboardPage() {
  const user = JSON.parse(sessionStorage.getItem('user') || '{}');
  const isClient = user.role === 'ROLE_CLIENT';
  const displayName = user.firstName || user.email?.split('@')[0] || 'User';
  const [projects, setProjects] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [greeting, setGreeting] = useState('');
  const [appCount, setAppCount] = useState(0);
  const [freelancerCompRate, setFreelancerCompRate] = useState('0%');

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening');
    
    const uId = user.userId || user.id;

    const endpoint = isClient ? `/projects/my-projects?clientId=${uId}` : '/projects';
    API.get(endpoint)
      .then(r => setProjects(Array.isArray(r.data) ? r.data : []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));

    if (!isClient && uId) {
      API.get(`/projects/applications/freelancer/${uId}`)
        .then(r => setAppCount(Array.isArray(r.data) ? r.data.length : 0))
        .catch(() => setAppCount(0));

      API.get(`/projects/freelancer/${uId}`)
        .then(r => {
           const fp = Array.isArray(r.data) ? r.data : [];
           const comp = fp.filter(p => p.status === 'COMPLETED').length;
           setFreelancerCompRate(fp.length > 0 ? `${Math.round((comp / fp.length) * 100)}%` : '0%');
        })
        .catch(() => setFreelancerCompRate('0%'));
    }
  }, [isClient, user.userId, user.id]);

  const openCount = projects.filter(p => p.status === 'OPEN').length;
  const teamCount = projects.filter(p => p.projectType === 'TEAM').length;
  const myCount   = projects.length;

  const totalBudgetNum = projects.reduce((acc, p) => acc + (Number(p.budget) || 0), 0);
  const formattedBudget = totalBudgetNum >= 1000 ? `₹${(totalBudgetNum/1000).toFixed(1)}K` : `₹${totalBudgetNum}`;
  const clientCompleted = projects.filter(p => p.status === 'COMPLETED').length;
  const clientCompRate = projects.length > 0 ? `${Math.round((clientCompleted / projects.length) * 100)}%` : '0%';

  const stats = [
    { label: isClient ? 'My Projects' : 'Open Projects', value: myCount, icon:'📋', glowClass:'bg-[rgba(168,85,247,0.15)]' },
    { label: 'Team Projects', value: teamCount, icon:'👥', glowClass:'bg-[rgba(96,165,250,0.15)]' },
    { label: isClient ? 'Total Budget' : 'Applications', value: isClient ? formattedBudget : appCount.toString(), icon:'💰', glowClass:'bg-[rgba(52,211,153,0.15)]' },
    { label: 'Completion Rate', value: isClient ? clientCompRate : freelancerCompRate, icon:'🏆', glowClass:'bg-[rgba(251,191,36,0.15)]' },
  ];

  const STAT_DELAYS = [
    '[animation-delay:0.1s]',
    '[animation-delay:0.16s]',
    '[animation-delay:0.22s]',
    '[animation-delay:0.28s]',
  ];

  const quickActions = isClient
    ? [
        { label:'Post Project',   to:'/create-project',   icon:'✚',  boxClass:'bg-[#7C3AED15] border-[#7C3AED30]' },
        { label:'Browse Talent',  to:'/projects',         icon:'🔍', boxClass:'bg-[#3B82F615] border-[#3B82F630]' },
        { label:'My Team',        to:'/team/1',           icon:'👥', boxClass:'bg-[#10B98115] border-[#10B98130]' },
        { label:'Team Chat',      to:'/chat/1',           icon:'💬', boxClass:'bg-[#F59E0B15] border-[#F59E0B30]' },
        { label:'Task Board',     to:'/kanban/1',         icon:'📌', boxClass:'bg-[#EC489915] border-[#EC489930]' },
        { label:'Profile',        to:'/profile',          icon:'👤', boxClass:'bg-[#8B5CF615] border-[#8B5CF630]' },
      ]
    : [
        { label:'Find Projects',  to:'/projects',         icon:'🔍', boxClass:'bg-[#7C3AED15] border-[#7C3AED30]' },
        { label:'My Team',        to:'/team/1',           icon:'👥', boxClass:'bg-[#10B98115] border-[#10B98130]' },
        { label:'Team Chat',      to:'/chat/1',           icon:'💬', boxClass:'bg-[#3B82F615] border-[#3B82F630]' },
        { label:'Task Board',     to:'/kanban/1',         icon:'📌', boxClass:'bg-[#F59E0B15] border-[#F59E0B30]' },
        { label:'My Profile',     to:'/profile',          icon:'👤', boxClass:'bg-[#8B5CF615] border-[#8B5CF630]' },
      ];

  return (
    <div className="flex flex-col gap-6 font-sans w-full">
      <div className="animate-fade-up bg-[linear-gradient(135deg,#13141C_0%,#1A1B26_100%)] border border-[#2D2D3F] rounded-[24px] py-8 px-9 flex justify-between items-center flex-wrap gap-5 relative overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
        <div className="relative z-[1]">
          <div className="mb-3">
            <span
              className={`py-1 px-3.5 rounded-[20px] border text-[11px] font-extrabold tracking-[0.8px] uppercase ${
                isClient
                  ? 'bg-[rgba(124,58,237,0.2)] text-[#A855F7] border-[rgba(124,58,237,0.4)]'
                  : 'bg-[rgba(16,185,129,0.2)] text-[#34D399] border-[rgba(16,185,129,0.4)]'
              }`}
            >
              {isClient ? '💼 CLIENT WORKSPACE' : '💻 FREELANCER WORKSPACE'}
            </span>
          </div>

          <h1 className="text-[28px] font-extrabold text-[#F9FAFB] m-0 mb-2 tracking-[-0.5px]">
            {greeting},{' '}
            <span className="bg-[linear-gradient(135deg,#A855F7,#6366F1)] bg-clip-text text-transparent">
              {displayName}
            </span>{' '}
            👋
          </h1>
          <p className="text-[14px] text-[#9CA3AF] m-0 max-w-[540px] leading-[1.6]">
            {isClient
              ? 'Manage your posted projects, review applications, and build multi-role teams.'
              : 'Discover top projects, collaborate with teams, and deliver great work.'}
          </p>
        </div>

        <div className="relative z-[1] shrink-0">
          {isClient ? (
            <Link
              to="/create-project"
              className="py-3.5 px-7 bg-[linear-gradient(135deg,#7C3AED,#6366F1)] text-[#F9FAFB] rounded-[12px] text-[14px] font-bold no-underline shadow-[0_4px_20px_rgba(124,58,237,0.4)] inline-block"
            >
              ✚ Post New Project
            </Link>
          ) : (
            <Link
              to="/projects"
              className="py-3.5 px-7 bg-[linear-gradient(135deg,#7C3AED,#6366F1)] text-[#F9FAFB] rounded-[12px] text-[14px] font-bold no-underline shadow-[0_4px_20px_rgba(124,58,237,0.4)] inline-block"
            >
              🔍 Explore Open Jobs
            </Link>
          )}
        </div>

        <div className="absolute -top-[40%] -right-[10%] w-[400px] h-[400px] bg-[radial-gradient(ellipse,rgba(124,58,237,0.15)_0%,transparent_70%)] pointer-events-none z-0" />
      </div>

      <div className="grid grid-cols-4 gap-4">
        {stats.map((st, i) => (
          <div
            key={st.label}
            className={`animate-fade-up bg-[#13141C] rounded-[16px] py-5 px-6 border border-[#2D2D3F] flex flex-col ${STAT_DELAYS[i] || ''}`}
          >
            <div className="flex justify-between items-start mb-3">
              <span className="text-[13px] text-[#6B7280] font-semibold">{st.label}</span>
              <div className={`w-9 h-9 rounded-[10px] ${st.glowClass} flex items-center justify-center text-[18px]`}>
                {st.icon}
              </div>
            </div>
            <div className="text-[28px] font-extrabold text-[#F9FAFB] tracking-[-0.5px]">
              {loading ? '—' : st.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-5 items-start">
        <div className="animate-fade-up [animation-delay:0.3s]">
          <Card padding="24px">
            <h3 className="text-[16px] font-extrabold text-[#F9FAFB] m-0 mb-4 tracking-[-0.3px]">
              Quick Workspaces
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {quickActions.map(action => (
                <Link
                  key={action.label}
                  to={action.to}
                  className="flex flex-col items-center justify-center bg-[#0D0E15] border border-[#2D2D3F] rounded-[14px] py-[18px] px-3 no-underline cursor-pointer transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] hover:-translate-y-[3px] hover:border-[#7C3AED] hover:shadow-[0_8px_24px_rgba(124,58,237,0.25)]"
                >
                  <div className={`w-[42px] h-[42px] rounded-[12px] border ${action.boxClass} flex items-center justify-center text-[20px] mb-2.5`}>
                    {action.icon}
                  </div>
                  <span className="text-[13px] font-bold text-[#F9FAFB] text-center">
                    {action.label}
                  </span>
                </Link>
              ))}
            </div>
          </Card>
        </div>

        <div className="animate-fade-up [animation-delay:0.35s]">
          <Card padding="24px">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[16px] font-extrabold text-[#F9FAFB] m-0 mb-4 tracking-[-0.3px]">
                {isClient ? 'My Active Projects' : 'Recommended Projects'}
              </h3>
              <Link to="/projects" className="text-[12px] text-[#A855F7] font-bold">
                View All →
              </Link>
            </div>

            {loading ? (
              <div className="flex flex-col gap-2.5">
                {[1,2,3].map(i => (
                  <div
                    key={i}
                    className="h-[60px] bg-[linear-gradient(90deg,#13141C_25%,#1A1B26_50%,#13141C_75%)] bg-[length:600px_100%] animate-shimmer rounded-[16px]"
                  />
                ))}
              </div>
            ) : projects.length === 0 ? (
              <div className="text-center py-8 text-[#6B7280]">
                <div className="text-[36px] mb-2">📂</div>
                <p className="m-0 text-[14px] text-[#F9FAFB] font-semibold">No projects found</p>
                <p className="mt-1 mb-0 text-[12px]">
                  {isClient ? 'Post your first project to start hiring!' : 'Check back soon for new opportunities.'}
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {projects.slice(0, 4).map(p => (
                  <div
                    key={p.id}
                    className="flex justify-between items-center py-3 px-3.5 rounded-[12px] bg-[#0D0E15] border border-[#2D2D3F]"
                  >
                    <div>
                      <h4 className="text-[14px] font-bold text-[#F9FAFB] m-0">{p.title}</h4>
                      <div className="flex gap-2 items-center mt-1">
                        <Badge color={p.projectType === 'TEAM' ? 'purple' : 'blue'}>
                          {p.projectType === 'TEAM' ? '👥 Team' : '👤 Solo'}
                        </Badge>
                        <span className="text-[12px] text-[#6B7280]">{p.category || 'General'}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[15px] font-extrabold text-[#34D399]">₹{p.budget}</span>
                      <div className="mt-[2px]">
                        <Badge color={p.status === 'OPEN' ? 'green' : 'gray'}>{p.status}</Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}