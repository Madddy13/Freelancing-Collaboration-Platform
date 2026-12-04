import React, { useEffect, useState } from 'react';
import API from '../api/axiosInstance';
import { Link } from 'react-router-dom';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';

export default function ProjectListPage() {
  const [projects, setProjects]       = useState([]);
  const [appliedMap, setAppliedMap]   = useState({});
  const [loading, setLoading]         = useState(true);
  const [filter, setFilter]           = useState('ALL');
  const [search, setSearch]           = useState('');
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedRoleId, setSelectedRoleId]   = useState('');
  const [coverLetter, setCoverLetter]         = useState('');
  const [bidAmount, setBidAmount]             = useState('');
  const [submitting, setSubmitting]           = useState(false);
  const [toast, setToast]                     = useState('');

  const user         = JSON.parse(sessionStorage.getItem('user') || '{}');
  const isFreelancer = user.role === 'ROLE_FREELANCER';
  const isClient     = user.role === 'ROLE_CLIENT';

  useEffect(() => { fetchProjects(); }, []);

  const fetchProjects = () => {
    setLoading(true);
    API.get('/projects')
      .then(r => setProjects(Array.isArray(r.data) ? r.data : []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3500); };

  const handleApply = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post('/projects/apply', {
        projectId: selectedProject.id,
        freelancerId: user.userId,
        projectRoleId: selectedProject.projectType === 'TEAM' && selectedRoleId ? parseInt(selectedRoleId) : null,
        coverLetter,
        bidAmount: parseFloat(bidAmount),
      });

      setAppliedMap(prev => ({ ...prev, [selectedProject.id]: 'PENDING' }));
      setSelectedProject(null);
      setCoverLetter(''); setBidAmount(''); setSelectedRoleId('');
      showToast('✅ Application submitted successfully!');
      fetchProjects();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to apply. You may have already applied.';
      showToast('⚠️ ' + msg);
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = projects.filter(p => {
    if (p.status === 'COMPLETED' || p.status === 'CLOSED' || p.status === 'CANCELLED') {
      return false;
    }
    const matchFilter = filter === 'ALL' || p.projectType === filter || p.status === filter;
    const matchSearch = !search ||
      p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase()) ||
      p.requiredSkills?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const modalInputClass =
    'py-[11px] px-3.5 bg-[#0D0E15] border-[1.5px] border-[#2D2D3F] rounded-[10px] text-[14px] font-sans outline-none focus:outline-none focus:ring-0 focus:border-[#7C3AED] focus:shadow-[0_0_0_3px_rgba(124,58,237,0.15)] text-[#F9FAFB] transition-all duration-200 box-border w-full';

  return (
    <div className="font-sans w-full">
      {toast && (
        <div className="animate-slide-down fixed top-20 right-6 z-[9999] bg-[#1A1B26] border border-[#2D2D3F] text-[#F9FAFB] py-3.5 px-[22px] rounded-[12px] text-[14px] font-semibold shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
          {toast}
        </div>
      )}

      <div className="flex justify-between items-end flex-wrap gap-4 mb-6 page-fade">
        <div>
          <h1 className="text-[26px] font-extrabold text-[#F9FAFB] m-0 mb-1 tracking-[-0.3px]">
            Explore Projects
          </h1>
          <p className="text-[14px] text-[#6B7280] m-0">
            {projects.length} projects available · Find your next opportunity
          </p>
        </div>
        {isClient && (
          <Link
            to="/create-project"
            className="py-[11px] px-[22px] bg-[linear-gradient(135deg,#7C3AED,#6366F1)] text-[#F9FAFB] rounded-[10px] text-[14px] font-bold no-underline whitespace-nowrap inline-block shadow-[0_4px_16px_rgba(124,58,237,0.4)]"
          >
            ✚ Post a Project
          </Link>
        )}
      </div>

      <div className="flex gap-3 items-center mb-6 flex-wrap page-fade-2">
        <div className="flex items-center gap-2 bg-[#13141C] border-[1.5px] border-[#2D2D3F] focus-within:border-[#7C3AED] focus-within:shadow-[0_0_0_3px_rgba(124,58,237,0.15)] rounded-[10px] py-[9px] px-3.5 flex-1 min-w-[220px] transition-colors duration-200">
          <span className="text-[#6B7280] text-[15px]">🔍</span>
          <input
            placeholder="Search by title, category, skills..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="border-0 outline-none focus:outline-none focus:ring-0 p-0 text-[14px] font-sans text-[#F9FAFB] w-full bg-transparent"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {[['ALL','⊞ All'],['TEAM','👥 Team'],['INDIVIDUAL','👤 Solo'],['OPEN','🟢 Open']].map(([val,label]) => (
            <button
              key={val}
              onClick={() => setFilter(val)}
              className={`py-[9px] px-4 rounded-[8px] border-[1.5px] text-[13px] font-semibold cursor-pointer font-sans whitespace-nowrap transition-all duration-150 hover:border-[#7C3AED] hover:text-[#A855F7] ${
                filter === val
                  ? 'bg-[rgba(124,58,237,0.15)] text-[#A855F7] border-[#7C3AED]'
                  : 'bg-[#13141C] text-[#6B7280] border-[#2D2D3F]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-5">
          {[1,2,3,4,5,6].map(i => (
            <div
              key={i}
              className="h-[280px] bg-[linear-gradient(90deg,#13141C_25%,#1A1B26_50%,#13141C_75%)] bg-[length:600px_100%] animate-shimmer-fast rounded-[16px]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card padding="80px" className="text-center">
          <div className="text-[52px] mb-4">🔍</div>
          <h3 className="text-[#F9FAFB] m-0 mb-2">No projects found</h3>
          <p className="text-[#6B7280] m-0">Try adjusting your filters or search term.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-5 page-fade-3">
          {filtered.map((p, i) => {
            const vacancy = p.roleRequirements?.reduce((sum, r) => sum + (r.totalSlots - r.filledSlots), 0) || 0;
            const appliedStatus = appliedMap[p.id];

            return (
              <div
                key={p.id}
                className="animate-fade-up-sm bg-[#13141C] rounded-[16px] p-[22px] border border-[#2D2D3F] flex flex-col gap-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.3)] transition-all duration-200 hover:-translate-y-[3px] hover:border-[rgba(124,58,237,0.4)] hover:shadow-[0_12px_32px_rgba(0,0,0,0.4)]"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="flex justify-between items-center">
                  <Badge color={p.projectType === 'TEAM' ? 'purple' : 'blue'}>
                    {p.projectType === 'TEAM' ? '👥 Team' : '👤 Individual'}
                  </Badge>
                  <span className="text-[18px] font-extrabold text-[#34D399]">₹{p.budget}</span>
                </div>

                <h3 className="text-[16px] font-bold text-[#F9FAFB] m-0 leading-[1.3]">{p.title}</h3>
                <div className="flex gap-3.5 text-[12px] text-[#6B7280] flex-wrap">
                  {p.category && <span>📁 {p.category}</span>}
                  {p.deadline && <span>📅 {p.deadline}</span>}
                </div>

                {p.requiredSkills && (
                  <div className="flex flex-wrap gap-1.5">
                    {p.requiredSkills.split(',').slice(0,4).map(sk => (
                      <span
                        key={sk}
                        className="bg-[rgba(107,114,128,0.15)] text-[#9CA3AF] text-[11px] font-semibold py-[3px] px-2.5 rounded-[20px] border border-[#2D2D3F]"
                      >
                        {sk.trim()}
                      </span>
                    ))}
                  </div>
                )}

                <p className="text-[13px] text-[#6B7280] leading-[1.6] m-0 line-clamp-3">
                  {p.description}
                </p>

                {p.projectType === 'TEAM' && p.roleRequirements?.length > 0 && (
                  <div className="bg-[#0D0E15] rounded-[10px] p-3 border border-[#2D2D3F]">
                    <p className="text-[11px] font-bold text-[#6B7280] m-0 mb-2 uppercase tracking-[0.5px]">
                      Live Vacancies · {vacancy} spot{vacancy !== 1 ? 's' : ''} open
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {p.roleRequirements.map(r => {
                        const open = r.totalSlots - r.filledSlots;
                        return (
                          <Badge key={r.id} color={open === 0 ? 'red' : open === 1 ? 'yellow' : 'green'}>
                            {r.roleName}: {open}/{r.totalSlots} Vacant
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center pt-2.5 border-t border-[#2D2D3F] mt-auto">
                  <Badge color={p.status === 'OPEN' ? 'green' : 'gray'}>{p.status}</Badge>

                  {isFreelancer && (
                    <button
                      disabled={!!appliedStatus}
                      onClick={() => { setSelectedProject(p); setBidAmount(p.budget || ''); }}
                      className={`py-2 px-[18px] rounded-[8px] text-[13px] font-bold font-sans transition-all duration-200 hover:enabled:-translate-y-px hover:enabled:shadow-[0_6px_20px_rgba(124,58,237,0.5)] ${
                        appliedStatus
                          ? 'bg-[#1A1B26] text-[#34D399] border border-[rgba(16,185,129,0.3)] cursor-default shadow-none'
                          : 'bg-[linear-gradient(135deg,#7C3AED,#6366F1)] text-[#F9FAFB] border-0 cursor-pointer shadow-[0_2px_10px_rgba(124,58,237,0.3)]'
                      }`}
                    >
                      {appliedStatus ? `Applied (${appliedStatus})` : 'Apply Now →'}
                    </button>
                  )}

                  {isClient && (
                    <Link
                      to={`/manage-applicants/${p.id}`}
                      className="py-2 px-[18px] bg-[rgba(124,58,237,0.08)] text-[#9CA3AF] border border-[#2D2D3F] rounded-[8px] text-[13px] font-semibold no-underline transition-all duration-200"
                    >
                      View Applicants
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedProject && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-[6px] z-[1000] flex items-center justify-center p-5"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="bg-[#13141C] border border-[#2D2D3F] rounded-[20px] w-full max-w-[520px] shadow-[0_20px_60px_rgba(0,0,0,0.6)] overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="bg-[linear-gradient(135deg,#7C3AED22,#6366F118)] border-b border-[#2D2D3F] py-6 px-7 flex justify-between items-start">
              <div>
                <h3 className="text-[18px] font-bold text-[#F9FAFB] m-0 mb-1">
                  Apply: {selectedProject.title}
                </h3>
                <p className="text-[13px] text-[#6B7280] m-0">
                  {selectedProject.category} · ₹{selectedProject.budget}
                </p>
              </div>
              <button
                onClick={() => setSelectedProject(null)}
                className="bg-white/[0.08] border border-[#2D2D3F] rounded-[8px] w-8 h-8 text-[#9CA3AF] text-[16px] cursor-pointer flex items-center justify-center shrink-0 font-sans"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleApply} className="py-6 px-7 flex flex-col gap-4">
              {selectedProject.projectType === 'TEAM' && selectedProject.roleRequirements?.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-bold text-[#6B7280] uppercase tracking-[0.5px]">
                    Select Role *
                  </label>
                  <select
                    value={selectedRoleId}
                    onChange={e => setSelectedRoleId(e.target.value)}
                    required
                    className={`${modalInputClass} cursor-pointer`}
                  >
                    <option value="">-- Choose a role --</option>
                    {selectedProject.roleRequirements
                      .filter(r => r.totalSlots - r.filledSlots > 0)
                      .map(r => (
                        <option key={r.id} value={r.id}>
                          {r.roleName} ({r.totalSlots - r.filledSlots} spots open)
                        </option>
                      ))}
                  </select>
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-bold text-[#6B7280] uppercase tracking-[0.5px]">
                  Your Bid Amount (₹) *
                </label>
                <input
                  type="number"
                  value={bidAmount}
                  onChange={e => setBidAmount(e.target.value)}
                  required min="1"
                  className={modalInputClass}
                  placeholder="Enter your bid"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-bold text-[#6B7280] uppercase tracking-[0.5px]">
                  Cover Letter *
                </label>
                <textarea
                  rows={5}
                  value={coverLetter}
                  onChange={e => setCoverLetter(e.target.value)}
                  required
                  placeholder="Explain why you're the best fit..."
                  className={`${modalInputClass} resize-y`}
                />
              </div>

              <div className="flex gap-2.5 justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="py-2.5 px-5 bg-[#1A1B26] text-[#6B7280] border border-[#2D2D3F] rounded-[10px] text-[14px] font-semibold cursor-pointer font-sans"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="py-2.5 px-6 bg-[linear-gradient(135deg,#7C3AED,#6366F1)] text-[#F9FAFB] border-0 rounded-[10px] text-[14px] font-bold cursor-pointer font-sans shadow-[0_4px_14px_rgba(124,58,237,0.4)]"
                >
                  {submitting ? '⏳ Submitting...' : '🚀 Submit Proposal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}