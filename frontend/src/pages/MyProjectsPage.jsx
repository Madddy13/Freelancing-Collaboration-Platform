import React, { useEffect, useState } from 'react';
import API from '../api/axiosInstance';
import { Link } from 'react-router-dom';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';

export default function MyProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [toast, setToast]       = useState('');

  const user = JSON.parse(sessionStorage.getItem('user') || '{}');
  const rawId = user.userId || user.id;
  const userId = rawId ? parseInt(rawId) : null;

  useEffect(() => {
    fetchMyActiveProjects();
  }, [userId]);

  const fetchMyActiveProjects = async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      let list = [];

      try {
        const res = await API.get(`/projects/my-projects?clientId=${userId}`);
        if (Array.isArray(res.data) && res.data.length > 0) {
          list = res.data;
        }
      } catch {}

      if (list.length === 0) {
        try {
          const fallbackRes = await API.get(`/projects/client/${userId}`);
          if (Array.isArray(fallbackRes.data) && fallbackRes.data.length > 0) {
            list = fallbackRes.data;
          }
        } catch {}
      }

      if (list.length === 0) {
        try {
          const allRes = await API.get('/projects');
          if (Array.isArray(allRes.data)) {
            list = allRes.data.filter(p => String(p.clientId) === String(userId));
          }
        } catch {}
      }

      const active = list.filter(p => !p.status || p.status === 'OPEN' || p.status === 'IN_PROGRESS');
      setProjects(active);
    } catch (err) {
      console.error('Error fetching my projects:', err);
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3500); };

  const handleMarkCompleted = async (projectId) => {
    try {
      await API.put(`/projects/${projectId}/status?status=COMPLETED`);
      showToast('✅ Project marked as COMPLETED!');
      fetchMyActiveProjects();
    } catch {
      showToast('❌ Failed to update project status.');
    }
  };

  const filtered = projects.filter(p =>
    !search || p.title?.toLowerCase().includes(search.toLowerCase()) || p.category?.toLowerCase().includes(search.toLowerCase())
  );

  const actBtnClass =
    'py-1.5 px-3 bg-[#0D0E15] text-[#9CA3AF] border border-[#2D2D3F] rounded-[8px] text-[12px] font-semibold no-underline transition-all duration-200 hover:bg-[rgba(124,58,237,0.2)] hover:text-[#A855F7] hover:border-[#7C3AED]';
  const postBtnClass =
    'py-[11px] px-[22px] bg-[linear-gradient(135deg,#7C3AED,#6366F1)] text-[#F9FAFB] rounded-[10px] text-[14px] font-bold no-underline inline-block shadow-[0_4px_16px_rgba(124,58,237,0.4)]';

  return (
    <div className="font-sans w-full">
      {toast && (
        <div className="fixed top-20 right-6 z-[9999] bg-[#1A1B26] border border-[#2D2D3F] text-[#F9FAFB] py-3.5 px-[22px] rounded-[12px] text-[14px] font-semibold shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
          {toast}
        </div>
      )}

      <div className="flex justify-between items-end flex-wrap gap-4 mb-6">
        <div>
          <h1 className="text-[26px] font-extrabold text-[#F9FAFB] m-0 mb-1 tracking-[-0.3px]">
            My Active Projects
          </h1>
          <p className="text-[14px] text-[#6B7280] m-0">
            Projects posted by you that are currently active
          </p>
        </div>
        <div className="flex gap-2.5">
          <button
            onClick={fetchMyActiveProjects}
            className="py-[11px] px-[18px] bg-[#13141C] border border-[#2D2D3F] text-[#9CA3AF] rounded-[10px] text-[13px] font-semibold cursor-pointer font-sans transition-all duration-200 hover:bg-[rgba(124,58,237,0.15)] hover:text-[#A855F7]"
          >
            🔄 Refresh
          </button>
          <Link to="/create-project" className={postBtnClass}>✚ Post New Project</Link>
        </div>
      </div>

      <div className="mb-6 flex gap-3">
        <div className="flex items-center gap-2 bg-[#13141C] border-[1.5px] border-[#2D2D3F] rounded-[10px] py-[9px] px-3.5 flex-1">
          <span className="text-[#6B7280]">🔍</span>
          <input
            placeholder="Search your active projects..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="border-0 outline-none focus:outline-none focus:ring-0 p-0 text-[14px] font-sans text-[#F9FAFB] w-full bg-transparent"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-5">
          {[1, 2, 3].map(i => (
            <div
              key={i}
              className="h-[260px] bg-[linear-gradient(90deg,#13141C_25%,#1A1B26_50%,#13141C_75%)] bg-[length:600px_100%] animate-shimmer-slow rounded-[16px]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card padding="60px" className="text-center">
          <div className="text-[48px] mb-3">📁</div>
          <h3 className="text-[#F9FAFB] m-0 mb-2">No active projects found</h3>
          <p className="text-[#6B7280] m-0 mb-5">You haven't posted any active projects yet.</p>
          <Link to="/create-project" className={postBtnClass}>✚ Post a Project</Link>
        </Card>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-5">
          {filtered.map(p => (
            <div
              key={p.id}
              className="animate-fade-up-sm bg-[#13141C] rounded-[16px] p-[22px] border border-[#2D2D3F] flex flex-col gap-2.5 transition-all duration-200 hover:-translate-y-[3px] hover:border-[rgba(124,58,237,0.4)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.4)]"
            >
              <div className="flex justify-between items-center">
                <Badge color={p.projectType === 'TEAM' ? 'purple' : 'blue'}>
                  {p.projectType === 'TEAM' ? '👥 Team Project' : '👤 Individual Job'}
                </Badge>
                <span className="text-[18px] font-extrabold text-[#34D399]">₹{p.budget}</span>
              </div>

              <h3 className="text-[16px] font-bold text-[#F9FAFB] m-0">{p.title}</h3>
              <p className="text-[12px] text-[#6B7280] m-0">
                {p.category || 'General'} · Deadline: {p.deadline || 'Flexible'}
              </p>
              <p className="text-[13px] text-[#9CA3AF] leading-[1.5] m-0 line-clamp-2">
                {p.description}
              </p>

              {p.projectType === 'TEAM' && p.roleRequirements?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 bg-[#0D0E15] p-2.5 rounded-[10px] border border-[#2D2D3F]">
                  {p.roleRequirements.map(r => (
                    <span
                      key={r.id}
                      className="text-[11px] font-semibold text-[#A855F7] bg-[rgba(124,58,237,0.1)] py-[3px] px-2 rounded-[6px]"
                    >
                      {r.roleName}: {r.filledSlots}/{r.totalSlots} Hired
                    </span>
                  ))}
                </div>
              )}

              <div className="flex justify-between items-center pt-3 border-t border-[#2D2D3F] mt-auto">
                <div className="flex gap-2 flex-wrap">
                  <Link to={`/manage-applicants/${p.id}`} className={actBtnClass}>
                    👥 Applicants
                  </Link>
                  <Link to={`/team/${p.id}`} className={actBtnClass}>
                    🤝 Team
                  </Link>
                  <Link to={`/chat/${p.id}`} className={actBtnClass}>
                    💬 Chat
                  </Link>
                  <Link to={`/kanban/${p.id}`} className={actBtnClass}>
                    📌 Board
                  </Link>
                </div>
                <button
                  onClick={() => handleMarkCompleted(p.id)}
                  className="py-1.5 px-3.5 bg-[rgba(16,185,129,0.15)] text-[#34D399] border border-[rgba(16,185,129,0.3)] rounded-[8px] text-[12px] font-bold cursor-pointer font-sans"
                  title="Mark project as completed"
                >
                  ✓ Complete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
