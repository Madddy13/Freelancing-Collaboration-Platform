import React, { useEffect, useState } from 'react';
import API from '../api/axiosInstance';
import { Link } from 'react-router-dom';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';

export default function TeamPage() {
  const [projects, setProjects]   = useState([]);
  const [teamsData, setTeamsData] = useState({});
  const [loading, setLoading]     = useState(true);

  const user = JSON.parse(sessionStorage.getItem('user') || '{}');
  const isClient = user.role === 'ROLE_CLIENT';
  const isFreelancer = user.role === 'ROLE_FREELANCER';
  const rawId = user.userId || user.id;
  const userId = rawId ? parseInt(rawId) : null;

  useEffect(() => { loadAllTeams(); }, [userId, isClient]);

  const loadAllTeams = async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      let all = [];
      if (isClient) {
        try {
          const res = await API.get(`/projects/my-projects?clientId=${userId}`);
          all = Array.isArray(res.data) ? res.data : [];
        } catch {}

        if (all.length === 0) {
          try {
            const fallbackRes = await API.get(`/projects/client/${userId}`);
            all = Array.isArray(fallbackRes.data) ? fallbackRes.data : [];
          } catch {}
        }
      } else if (isFreelancer) {
        try {
          const res = await API.get(`/projects/freelancer/${userId}`);
          all = Array.isArray(res.data) ? res.data : [];
        } catch {}
      }

      setProjects(all);

      const map = {};
      for (const p of all) {
        try {
          const teamRes    = await API.get(`/projects/${p.id}/team`);
          const membersRes = await API.get(`/projects/teams/${teamRes.data.id}/members`);
          const rawMembers = Array.isArray(membersRes.data) ? membersRes.data : [];

          const enrichedMembers = await Promise.all(
            rawMembers.map(async (m) => {
              if (m.userName && !m.userName.startsWith('Freelancer #')) {
                return m;
              }
              try {
                const uRes = await API.get(`/users/profile/${m.userId}`);
                const uData = uRes.data;
                const fullName = uData.name || `${uData.firstName || ''} ${uData.lastName || ''}`.trim();
                return {
                  ...m,
                  userName: fullName || uData.email?.split('@')[0] || m.userName,
                  userEmail: uData.email || m.userEmail,
                };
              } catch {
                return m;
              }
            })
          );

          map[p.id] = { team: teamRes.data, members: enrichedMembers };
        } catch { map[p.id] = null; }
      }
      setTeamsData(map);
    } catch {}
    finally { setLoading(false); }
  };

  const getInitials = (name) => {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    return parts.length >= 2
      ? (parts[0][0] + parts[1][0]).toUpperCase()
      : name.substring(0, 2).toUpperCase();
  };

  const AVATAR_BG_CLASSES = [
    'bg-[#7C3AED]',
    'bg-[#3B82F6]',
    'bg-[#10B981]',
    'bg-[#F59E0B]',
    'bg-[#EC4899]',
    'bg-[#6366F1]',
  ];

  const linkBtnClass =
    'inline-flex items-center gap-1.5 py-[9px] px-[18px] bg-[linear-gradient(135deg,#7C3AED,#6366F1)] text-[#F9FAFB] rounded-[10px] text-[13px] font-bold no-underline shadow-[0_4px_14px_rgba(124,58,237,0.35)]';

  return (
    <div className="font-sans w-full">
      <div className="flex justify-between items-end flex-wrap gap-4 mb-7 page-fade">
        <div>
          <h1 className="text-[24px] font-extrabold text-[#F9FAFB] m-0 mb-1">
            {isClient ? 'My Project Teams' : 'My Hired Teams'}
          </h1>
          <p className="text-[#6B7280] text-[14px] m-0">
            {isClient
              ? 'Overview of hired freelancers and teams across your posted projects'
              : 'Overview of project teams in which you have been hired'}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={loadAllTeams}>🔄 Refresh Teams</Button>
      </div>

      {loading ? (
        <div className="flex flex-col gap-5">
          {[1,2,3].map(i => (
            <div
              key={i}
              className="h-[200px] bg-[linear-gradient(90deg,#13141C_25%,#1A1B26_50%,#13141C_75%)] bg-[length:600px_100%] animate-shimmer rounded-[12px]"
            />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <Card padding="60px">
          <div className="text-center">
            <div className="text-[48px] mb-4">🤝</div>
            <h3 className="text-[#F9FAFB] m-0 mb-2">
              {isClient ? 'No Active Teams Posted' : 'No Hired Teams Yet'}
            </h3>
            <p className="text-[#6B7280] m-0 mb-5 max-w-[460px] mx-auto">
              {isClient
                ? 'Post a project to start hiring freelancers and creating project teams.'
                : 'You have not been hired into any project teams yet. Browse open projects and apply to get accepted!'}
            </p>
            {isClient ? (
              <Link to="/create-project" className={linkBtnClass}>+ Post a Project</Link>
            ) : (
              <Link to="/projects" className={linkBtnClass}>🔍 Find Projects</Link>
            )}
          </div>
        </Card>
      ) : (
        <div className="flex flex-col gap-5">
          {projects.map((project, pi) => {
            const teamInfo = teamsData[project.id];
            const members  = teamInfo?.members || [];
            return (
              <Card
                key={project.id}
                padding="24px"
                className="animate-fade-up-sm"
                style={{ animationDelay: `${pi * 0.06}s` }}
              >
                <div className="flex justify-between items-start flex-wrap gap-3.5 mb-5 pb-5 border-b border-[#2D2D3F]">
                  <div>
                    <div className="flex gap-2 mb-2 flex-wrap">
                      <Badge color={project.projectType === 'TEAM' ? 'purple' : 'blue'}>
                        {project.projectType === 'TEAM' ? '👥 Team Project' : '👤 Individual'}
                      </Badge>
                      <Badge color="green">${project.budget}</Badge>
                      <Badge color={project.status === 'OPEN' ? 'green' : 'gray'}>{project.status}</Badge>
                    </div>
                    <h3 className="text-[18px] font-bold text-[#F9FAFB] m-0 mb-1">{project.title}</h3>
                    {project.requiredSkills && (
                      <p className="text-[13px] text-[#6B7280] m-0">
                        {project.requiredSkills}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2 shrink-0">
                    <Link
                      to={`/kanban/${project.id}`}
                      className="py-2 px-4 rounded-[8px] bg-[#13141C] text-[#9CA3AF] border border-[#2D2D3F] text-[13px] font-semibold no-underline inline-flex items-center gap-1.5 transition-all duration-200"
                    >
                      📌 Task Board
                    </Link>
                    <Link
                      to={`/chat/${project.id}`}
                      className="py-2 px-4 rounded-[8px] bg-[rgba(124,58,237,0.12)] text-[#A855F7] border border-[rgba(124,58,237,0.25)] text-[13px] font-semibold no-underline inline-flex items-center gap-1.5 transition-all duration-200"
                    >
                      💬 Team Chat
                    </Link>
                  </div>
                </div>

                {!teamInfo || members.length === 0 ? (
                  <div className="text-center py-7 px-5 bg-[#0D0E15] rounded-[12px] border border-dashed border-[#2D2D3F]">
                    <span className="text-[28px] mb-2 block">👥</span>
                    <p className="text-[#6B7280] text-[14px] m-0 mb-3">No freelancers hired yet.</p>
                    {isClient && (
                      <Link to={`/manage-applicants/${project.id}`} className={linkBtnClass}>
                        View Applicants →
                      </Link>
                    )}
                  </div>
                ) : (
                  <div>
                    <p className="text-[12px] font-bold text-[#6B7280] uppercase tracking-[0.8px] m-0 mb-3.5">
                      Hired Members · {members.length}
                    </p>
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">
                      {members.map((m, mi) => (
                        <div
                          key={m.id}
                          className="flex items-center gap-3 p-3.5 rounded-[12px] bg-[#0D0E15] border border-[#2D2D3F] transition-all duration-200 hover:border-[rgba(124,58,237,0.4)] hover:-translate-y-px"
                        >
                          <div className={`w-[42px] h-[42px] rounded-full shrink-0 flex items-center justify-center text-[14px] font-bold text-white ${AVATAR_BG_CLASSES[mi % AVATAR_BG_CLASSES.length]}`}>
                            {getInitials(m.userName)}
                          </div>
                          <div className="overflow-hidden flex-1">
                            <p className="font-bold text-[14px] text-[#F9FAFB] m-0 mb-[2px] whitespace-nowrap overflow-hidden text-ellipsis">
                              {m.userName || `Freelancer #${m.userId}`}
                            </p>
                            <p className="text-[11px] text-[#6B7280] m-0 mb-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
                              {m.userEmail || `user${m.userId}@platform.com`}
                            </p>
                            <Badge color="purple" className="text-[10px]">
                              {m.role || 'Hired Freelancer'}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}