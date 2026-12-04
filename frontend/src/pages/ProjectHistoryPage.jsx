import React, { useEffect, useState } from 'react';
import API from '../api/axiosInstance';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import { Link } from 'react-router-dom';

export default function ProjectHistoryPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [tab, setTab]           = useState('ALL');
  const [search, setSearch]     = useState('');

  const user = JSON.parse(sessionStorage.getItem('user') || '{}');
  const userId = user.userId || user.id;

  useEffect(() => {
    API.get(`/projects/my-projects?clientId=${userId}`)
      .then(r => setProjects(Array.isArray(r.data) ? r.data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [userId]);

  const filtered = projects.filter(p => {
    const matchTab = tab === 'ALL' ||
      (tab === 'COMPLETED' && p.status === 'COMPLETED') ||
      (tab === 'ACTIVE' && (p.status === 'OPEN' || p.status === 'IN_PROGRESS')) ||
      (tab === 'CLOSED' && p.status === 'CLOSED');
    const matchSearch = !search || p.title?.toLowerCase().includes(search.toLowerCase()) || p.category?.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  return (
    <div className="font-sans w-full">
      <div className="mb-6">
        <h1 className="text-[26px] font-extrabold text-[#F9FAFB] m-0 mb-1 tracking-[-0.3px]">
          Project History
        </h1>
        <p className="text-[14px] text-[#6B7280] m-0">
          Complete archive of all active, completed, and closed projects posted by you
        </p>
      </div>

      <div className="flex justify-between items-center flex-wrap gap-4 mb-6">
        <div className="flex gap-2">
          {[
            ['ALL', '📋 All Projects (' + projects.length + ')'],
            ['ACTIVE', '⚡ Active (' + projects.filter(p => p.status === 'OPEN' || p.status === 'IN_PROGRESS').length + ')'],
            ['COMPLETED', '✅ Completed (' + projects.filter(p => p.status === 'COMPLETED').length + ')'],
          ].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setTab(val)}
              className={`py-2 px-4 rounded-[8px] border-[1.5px] text-[13px] font-semibold cursor-pointer font-sans transition-all duration-150 ${
                tab === val
                  ? 'bg-[rgba(124,58,237,0.15)] text-[#A855F7] border-[#7C3AED]'
                  : 'bg-[#13141C] text-[#6B7280] border-[#2D2D3F]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 bg-[#13141C] border-[1.5px] border-[#2D2D3F] rounded-[10px] py-2 px-3.5 w-[260px]">
          <span className="text-[#6B7280]">🔍</span>
          <input
            placeholder="Filter project history..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="border-0 outline-none focus:outline-none focus:ring-0 p-0 text-[13px] font-sans text-[#F9FAFB] w-full bg-transparent"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map(i => (
            <div
              key={i}
              className="h-[100px] bg-[linear-gradient(90deg,#13141C_25%,#1A1B26_50%,#13141C_75%)] bg-[length:600px_100%] animate-shimmer-fast rounded-[16px]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card padding="60px" className="text-center">
          <div className="text-[48px] mb-3">📜</div>
          <h3 className="text-[#F9FAFB] m-0 mb-2">No projects in history</h3>
          <p className="text-[#6B7280] m-0">No projects match the selected tab filter.</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map(p => (
            <div
              key={p.id}
              className="animate-fade-up-sm bg-[#13141C] border border-[#2D2D3F] rounded-[14px] py-[18px] px-6 flex justify-between items-center flex-wrap gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[rgba(124,58,237,0.4)]"
            >
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <h3 className="text-[16px] font-bold text-[#F9FAFB] m-0">{p.title}</h3>
                  <Badge color={p.status === 'COMPLETED' ? 'green' : p.status === 'OPEN' ? 'blue' : 'gray'}>
                    {p.status}
                  </Badge>
                </div>
                <p className="text-[13px] text-[#6B7280] mt-1 mb-0">
                  {p.category || 'General'} · Posted: {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : 'Recent'} · Type: {p.projectType}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-[18px] font-extrabold text-[#34D399]">₹{p.budget}</span>
                <Link
                  to={`/manage-applicants/${p.id}`}
                  className="py-2 px-4 bg-[rgba(124,58,237,0.1)] text-[#A855F7] border border-[rgba(124,58,237,0.3)] rounded-[8px] text-[13px] font-semibold no-underline"
                >
                  View Details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
