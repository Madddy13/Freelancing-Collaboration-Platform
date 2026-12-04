import React, { useEffect, useState } from 'react';
import API from '../api/axiosInstance';
import { useParams, Link } from 'react-router-dom';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';

export default function ManageApplicantsPage() {
  const { projectId } = useParams();
  const [applications, setApplications]     = useState([]);
  const [project, setProject]               = useState(null);
  const [loading, setLoading]               = useState(true);
  const [unauthorized, setUnauthorized]     = useState(false);
  const [toast, setToast]                   = useState('');

  const [selectedProfile, setSelectedProfile] = useState(null);
  const [certifications, setCertifications]   = useState([]);
  const [loadingProfile, setLoadingProfile]   = useState(false);

  const user = JSON.parse(sessionStorage.getItem('user') || '{}');
  const isClient = user.role === 'ROLE_CLIENT';

  useEffect(() => { fetchData(); }, [projectId]);

  const fetchData = async () => {
    setLoading(true);
    setUnauthorized(false);
    try {
      const [projRes, appsRes] = await Promise.all([
        API.get(`/projects/${projectId}`),
        API.get(`/projects/${projectId}/applications`),
      ]);
      const proj = projRes.data;

      if (isClient && String(proj.clientId) !== String(user.userId)) {
        setUnauthorized(true);
        return;
      }

      setProject(proj);

      const rawApps = Array.isArray(appsRes.data) ? appsRes.data : [];

      const enrichedApps = await Promise.all(
        rawApps.map(async (app) => {
          if (!app.freelancerId) return app;
          try {
            const userRes = await API.get(`/users/profile/${app.freelancerId}`);
            const uData = userRes.data;
            const fullName = uData.name || `${uData.firstName || ''} ${uData.lastName || ''}`.trim();
            const realName = fullName || uData.email?.split('@')[0] || `Freelancer #${app.freelancerId}`;
            return {
              ...app,
              freelancerName: realName,
              freelancerEmail: uData.email || '',
              freelancerSkills: uData.skills || '',
              avatarUrl: uData.avatarUrl || null,
              bio: uData.bio || '',
              hourlyRate: uData.hourlyRate || null,
              portfolioUrl: uData.portfolioUrl || null,
            };
          } catch (e) {
            return {
              ...app,
              freelancerName: app.freelancerName || `Freelancer #${app.freelancerId}`,
            };
          }
        })
      );

      setApplications(enrichedApps);
    } catch {}
    finally { setLoading(false); }
  };

  const openFreelancerProfile = async (app) => {
    setLoadingProfile(true);
    try {
      const [uRes, certRes] = await Promise.all([
        API.get(`/users/profile/${app.freelancerId}`),
        API.get(`/users/certifications/${app.freelancerId}`),
      ]);
      setSelectedProfile({ ...app, ...uRes.data });
      setCertifications(Array.isArray(certRes.data) ? certRes.data : []);
    } catch {
      setSelectedProfile(app);
      setCertifications([]);
    } finally {
      setLoadingProfile(false);
    }
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3500); };

  const handleAccept = async (id) => {
    try {
      await API.put(`/projects/applications/${id}/accept`);
      showToast('✅ Freelancer accepted and added to team!');
      if (selectedProfile?.id === id) setSelectedProfile(null);
      fetchData();
    } catch (err) {
      showToast('❌ ' + (err.response?.data?.message || 'Failed to accept. Role may be fully staffed.'));
    }
  };

  const handleReject = async (id) => {
    try {
      await API.put(`/projects/applications/${id}/reject`);
      showToast('🚫 Application rejected.');
      if (selectedProfile?.id === id) setSelectedProfile(null);
      fetchData();
    } catch {
      showToast('❌ Failed to reject application.');
    }
  };

  const getInitials = (name) => {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const getRoleName = (roleId) => {
    if (!roleId || !project?.roleRequirements) return null;
    const req = project.roleRequirements.find(r => String(r.id) === String(roleId));
    return req ? req.roleName : null;
  };

  const statusBadgeColor = (status) =>
    status === 'ACCEPTED' ? 'green' : status === 'REJECTED' ? 'red' : 'yellow';

  const AVATAR_BG_CLASSES = [
    'bg-[#7C3AED]',
    'bg-[#3B82F6]',
    'bg-[#10B981]',
    'bg-[#F59E0B]',
    'bg-[#EC4899]',
    'bg-[#6366F1]',
  ];

  const acceptBtnClass =
    'flex-1 p-3 rounded-[10px] cursor-pointer bg-[rgba(16,185,129,0.15)] text-[#34D399] text-[14px] font-bold font-sans border border-[rgba(16,185,129,0.3)] transition-all duration-200 no-underline text-center inline-block hover:bg-[rgba(16,185,129,0.2)]';
  const rejectBtnClass =
    'flex-1 p-3 rounded-[10px] cursor-pointer bg-[rgba(239,68,68,0.1)] text-[#F87171] text-[14px] font-bold font-sans border border-[rgba(239,68,68,0.25)] transition-all duration-200 hover:bg-[rgba(239,68,68,0.15)]';
  const sectionLabelClass =
    'text-[11px] font-bold text-[#6B7280] uppercase tracking-[0.8px] m-0 mb-2 block';

  if (unauthorized) {
    return (
      <div className="py-10 w-full max-w-[800px] mx-auto">
        <Card padding="60px" className="text-center">
          <div className="text-[52px] mb-4">🔒</div>
          <h2 className="text-[#F9FAFB] m-0 mb-2">Access Denied</h2>
          <p className="text-[#9CA3AF] m-0 mb-6 leading-[1.6]">
            You do not have permission to view applicants for this project. Clients can only access applicant details for projects they posted.
          </p>
          <Link to="/my-projects" className={acceptBtnClass}>← Back to My Projects</Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="font-sans w-full">
      {toast && (
        <div className="animate-slide-down fixed top-20 right-6 z-[9999] bg-[#1A1B26] border border-[#2D2D3F] text-[#F9FAFB] py-3.5 px-[22px] rounded-[12px] text-[14px] font-semibold shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
          {toast}
        </div>
      )}

      <div className="mb-6 page-fade">
        <h1 className="text-[24px] font-extrabold text-[#F9FAFB] m-0 tracking-[-0.3px]">
          Manage Applicants
        </h1>
        <div className="flex items-center gap-2.5 mt-1.5">
          {project && (
            <>
              <Badge color={project.projectType === 'TEAM' ? 'purple' : 'blue'}>
                {project.projectType === 'TEAM' ? '👥 Team Project' : '👤 Individual'}
              </Badge>
              <span className="text-[#6B7280] text-[14px]">{project.title}</span>
            </>
          )}
          <Badge color="gray">{applications.length} applicant{applications.length !== 1 ? 's' : ''}</Badge>
        </div>
      </div>

      {project?.projectType === 'TEAM' && project.roleRequirements?.length > 0 && (
        <Card padding="20px" className="mb-5 page-fade-2">
          <p className={sectionLabelClass}>Team Capacity Overview</p>
          <div className="flex flex-wrap gap-3">
            {project.roleRequirements.map(role => {
              const pct = Math.round((role.filledSlots / role.totalSlots) * 100);
              const full = role.filledSlots >= role.totalSlots;
              return (
                <div
                  key={role.id}
                  className="bg-[#0D0E15] border border-[#2D2D3F] rounded-[10px] p-3.5 min-w-[160px] flex-1"
                >
                  <div className="flex justify-between mb-2">
                    <span className="font-bold text-[13px] text-[#F9FAFB]">{role.roleName}</span>
                    <Badge color={full ? 'red' : 'green'}>{role.filledSlots}/{role.totalSlots}</Badge>
                  </div>
                  <div className="h-1.5 rounded-[4px] bg-[#2D2D3F] overflow-hidden">
                    <div
                      className={`h-full rounded-[4px] transition-[width] duration-400 ease-in-out ${
                        full ? 'bg-[#EF4444]' : 'bg-[#10B981]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-[#6B7280] mt-1 block">
                    {full ? 'Fully Staffed' : `${role.totalSlots - role.filledSlots} spot${role.totalSlots - role.filledSlots !== 1 ? 's' : ''} open`}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {loading ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
          {[1,2,3,4].map(i => (
            <div
              key={i}
              className="h-[200px] bg-[linear-gradient(90deg,#13141C_25%,#1A1B26_50%,#13141C_75%)] bg-[length:600px_100%] animate-shimmer rounded-[12px]"
            />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <Card padding="60px">
          <div className="text-center">
            <div className="text-[48px] mb-4">📭</div>
            <h3 className="text-[#F9FAFB] m-0 mb-2">No Applications Yet</h3>
            <p className="text-[#6B7280] m-0">Applications submitted for this project will appear here.</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4 page-fade-3">
          {applications.map((app, i) => {
            const displayName = app.freelancerName || `Freelancer #${app.freelancerId}`;
            const roleName    = getRoleName(app.projectRoleId);
            const avatarBgClass = AVATAR_BG_CLASSES[i % AVATAR_BG_CLASSES.length];

            return (
              <div
                key={app.id}
                className="animate-fade-up-sm"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <Card padding="22px" glow={app.status === 'PENDING'}>
                  <div className="flex justify-between items-start mb-3.5">
                    <div className="flex items-center gap-3">
                      {app.avatarUrl ? (
                        <img
                          src={`${process.env.REACT_APP_API_BASE || 'http://localhost:8080'}${app.avatarUrl}`}
                          alt={displayName}
                          className="w-[42px] h-[42px] rounded-full object-cover border-2 border-[#7C3AED]"
                        />
                      ) : (
                        <div className={`w-[42px] h-[42px] rounded-full shrink-0 flex items-center justify-center text-[14px] font-bold text-white ${avatarBgClass}`}>
                          {getInitials(displayName)}
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-[15px] text-[#F9FAFB] m-0">
                          {displayName}
                        </p>
                        {app.freelancerEmail && (
                          <p className="text-[12px] text-[#6B7280] mt-[2px] mb-0">{app.freelancerEmail}</p>
                        )}
                        {roleName && (
                          <p className="text-[11px] text-[#A855F7] mt-[2px] mb-0 font-semibold">
                            Applied for: {roleName}
                          </p>
                        )}
                      </div>
                    </div>
                    <Badge color={statusBadgeColor(app.status)}>{app.status}</Badge>
                  </div>

                  <div className="flex justify-between items-center bg-[rgba(52,211,153,0.08)] border border-[rgba(52,211,153,0.2)] rounded-[10px] py-3 px-4">
                    <span className="text-[12px] text-[#6B7280] uppercase tracking-[0.5px]">Bid Amount</span>
                    <span className="text-[20px] font-extrabold text-[#34D399]">₹{app.bidAmount}</span>
                  </div>

                  <div className="mt-3.5 mb-4">
                    <p className="text-[11px] text-[#6B7280] uppercase tracking-[0.5px] m-0 mb-1.5">
                      Cover Letter
                    </p>
                    <p className="text-[13px] text-[#9CA3AF] leading-[1.6] m-0 line-clamp-3">
                      {app.coverLetter || 'No cover letter provided.'}
                    </p>
                  </div>

                  <button
                    onClick={() => openFreelancerProfile(app)}
                    className="w-full p-2 rounded-[8px] bg-[#0D0E15] text-[#9CA3AF] border border-[#2D2D3F] text-[12px] font-semibold cursor-pointer mb-3 transition-all duration-200 font-sans flex items-center justify-center gap-1.5 hover:bg-[rgba(124,58,237,0.2)] hover:border-[#7C3AED] hover:text-[#A855F7]"
                  >
                    👁️ View Full Profile & Certifications
                  </button>

                  {app.status === 'PENDING' && (
                    <div className="flex gap-2 pt-3.5 border-t border-[#2D2D3F]">
                      <button onClick={() => handleAccept(app.id)} className={acceptBtnClass}>
                        ✓ Accept & Hire
                      </button>
                      <button onClick={() => handleReject(app.id)} className={rejectBtnClass}>
                        ✕ Reject
                      </button>
                    </div>
                  )}
                </Card>
              </div>
            );
          })}
        </div>
      )}

      {selectedProfile && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-[6px] z-[9990] flex items-center justify-center p-5"
          onClick={() => setSelectedProfile(null)}
        >
          <div
            className="animate-fade-up-modal bg-[#13141C] border border-[#2D2D3F] rounded-[24px] w-full max-w-[680px] max-h-[90vh] overflow-y-auto p-8 shadow-[0_20px_60px_rgba(0,0,0,0.6)]"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-5 pb-4 border-b border-[#2D2D3F]">
              <div className="flex items-center gap-4">
                {selectedProfile.avatarUrl ? (
                  <img
                    src={`${process.env.REACT_APP_API_BASE || 'http://localhost:8080'}${selectedProfile.avatarUrl}`}
                    alt="Avatar"
                    className="w-16 h-16 rounded-full object-cover border-[3px] border-[#7C3AED]"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-[linear-gradient(135deg,#7C3AED,#6366F1)] flex items-center justify-center text-[22px] font-extrabold text-white">
                    {getInitials(selectedProfile.freelancerName)}
                  </div>
                )}
                <div>
                  <h3 className="text-[20px] font-extrabold text-[#F9FAFB] m-0 mb-1">
                    {selectedProfile.freelancerName}
                  </h3>
                  <p className="text-[#6B7280] text-[13px] m-0 mb-1.5">{selectedProfile.freelancerEmail}</p>
                  <Badge color="purple">{selectedProfile.role || 'Freelancer'}</Badge>
                </div>
              </div>
              <button
                onClick={() => setSelectedProfile(null)}
                className="bg-[#1A1B26] border border-[#2D2D3F] text-[#9CA3AF] rounded-[8px] w-8 h-8 cursor-pointer text-[16px] font-bold"
              >✕</button>
            </div>

            {selectedProfile.bio && (
              <div className="mb-5">
                <label className={sectionLabelClass}>Overview / Bio</label>
                <p className="text-[14px] text-[#D1D5DB] leading-[1.6] m-0 bg-[#0D0E15] p-3.5 rounded-[12px] border border-[#2D2D3F]">
                  {selectedProfile.bio}
                </p>
              </div>
            )}

            {selectedProfile.skills && (
              <div className="mb-5">
                <label className={sectionLabelClass}>Skills & Expertise</label>
                <div className="flex flex-wrap gap-2">
                  {selectedProfile.skills.split(',').map((skill, idx) => (
                    <span
                      key={idx}
                      className="bg-[rgba(124,58,237,0.15)] text-[#A855F7] border border-[rgba(124,58,237,0.3)] py-1 px-3 rounded-[20px] text-[12px] font-bold"
                    >
                      ⚡ {skill.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3.5 mb-6 bg-[#0D0E15] p-4 rounded-[12px] border border-[#2D2D3F]">
              <div>
                <label className="text-[11px] text-[#6B7280] font-bold uppercase block mb-1">
                  Hourly Rate
                </label>
                <span className="text-[16px] font-extrabold text-[#34D399]">
                  {selectedProfile.hourlyRate ? `₹${selectedProfile.hourlyRate}/hr` : 'Negotiable'}
                </span>
              </div>
              <div>
                <label className="text-[11px] text-[#6B7280] font-bold uppercase block mb-1">
                  Portfolio
                </label>
                {selectedProfile.portfolioUrl ? (
                  <a href={selectedProfile.portfolioUrl} target="_blank" rel="noreferrer" className="text-[13px] text-[#60A5FA] font-semibold">
                    🔗 View Portfolio
                  </a>
                ) : <span className="text-[#6B7280] text-[13px]">—</span>}
              </div>
            </div>

            <div className="mb-6">
              <label className={sectionLabelClass}>Verified Certifications ({certifications.length})</label>
              {certifications.length === 0 ? (
                <div className="text-center p-5 bg-[#0D0E15] rounded-[12px] border border-dashed border-[#2D2D3F] text-[#6B7280] text-[13px]">
                  No certifications uploaded yet.
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {certifications.map(cert => (
                    <div
                      key={cert.id}
                      className="flex justify-between items-center py-3 px-4 bg-[#0D0E15] border border-[#2D2D3F] rounded-[10px]"
                    >
                      <div>
                        <h5 className="m-0 mb-[2px] text-[#F9FAFB] text-[14px] font-bold">{cert.title}</h5>
                        <p className="m-0 text-[#A855F7] text-[12px] font-semibold">{cert.organization}</p>
                      </div>

                      <div className="flex gap-2">
                        {cert.credentialUrl && (
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="py-[5px] px-2.5 bg-[#1A1B26] text-[#60A5FA] border border-[#2D2D3F] rounded-[6px] text-[11px] font-semibold no-underline"
                          >
                            🔗 Credential
                          </a>
                        )}
                        {cert.certificatePdfUrl && (
                          <a
                            href={`${process.env.REACT_APP_API_BASE || 'http://localhost:8080'}${cert.certificatePdfUrl}`}
                            target="_blank"
                            rel="noreferrer"
                            className="py-[5px] px-3 bg-[rgba(52,211,153,0.15)] text-[#34D399] border border-[rgba(52,211,153,0.3)] rounded-[6px] text-[12px] font-bold no-underline"
                          >
                            📄 View PDF
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {selectedProfile.status === 'PENDING' && (
              <div className="flex gap-3 pt-4 border-t border-[#2D2D3F]">
                <button onClick={() => handleAccept(selectedProfile.id)} className={acceptBtnClass}>
                  ✓ Accept & Hire Freelancer
                </button>
                <button onClick={() => handleReject(selectedProfile.id)} className={rejectBtnClass}>
                  ✕ Reject Application
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}