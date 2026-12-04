import React, { useEffect, useState, useRef } from 'react';
import API from '../api/axiosInstance';
import { SkeletonProfile } from '../components/ui/Skeleton';

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [form, setForm] = useState({});
  const avatarInputRef = useRef(null);

  const user = JSON.parse(sessionStorage.getItem('user') || '{}');
  const rawId = user.userId || user.id;
  const userId = rawId ? parseInt(rawId) : null;

  const isFreelancer = user.role === 'ROLE_FREELANCER';
  const isClient = user.role === 'ROLE_CLIENT';

  useEffect(() => {
    if (userId) {
      API.get(`/users/profile/${userId}`)
        .then(res => {
          setProfile(res.data);
          setForm(res.data);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [userId]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const handleSave = async () => {
    if (!userId) {
      showToast('❌ User session invalid. Please log in again.');
      return;
    }
    try {
      const payload = {
        firstName: form.firstName || '',
        lastName: form.lastName || '',
        name: `${form.firstName || ''} ${form.lastName || ''}`.trim(),
        bio: form.bio || '',
        skills: form.skills || '',
        hourlyRate: form.hourlyRate ? parseFloat(form.hourlyRate) : null,
        portfolioUrl: form.portfolioUrl || '',
        companyName: form.companyName || '',
        industry: form.industry || '',
        website: form.website || '',
      };

      const res = await API.put(`/users/profile/${userId}`, payload);
      setProfile(res.data);
      setForm(res.data);

      const updatedUser = {
        ...user,
        firstName: res.data.firstName || form.firstName,
        lastName: res.data.lastName || form.lastName
      };
      sessionStorage.setItem('user', JSON.stringify(updatedUser));

      setEditing(false);
      setSaved(true);
      showToast('✅ Profile saved successfully!');
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      showToast('❌ Failed to save profile: ' + (err.response?.data?.message || err.message || 'Server error'));
    }
  };

  const handleAvatarFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    if (file.size > 10 * 1024 * 1024) {
      showToast('⚠️ Image must be under 10MB.');
      return;
    }

    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await API.post(`/users/avatar/${userId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const newUrl = res.data?.avatarUrl || URL.createObjectURL(file);
      setProfile(prev => ({ ...prev, avatarUrl: newUrl }));
      showToast('✅ Profile picture updated successfully!');
    } catch {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile(prev => ({ ...prev, avatarUrl: reader.result }));
        showToast('✅ Profile picture updated!');
      };
      reader.readAsDataURL(file);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const fullName = profile?.firstName || profile?.lastName
    ? `${profile.firstName || ''} ${profile.lastName || ''}`.trim()
    : profile?.name || user.firstName || user.email?.split('@')[0] || 'User Profile';

  const getInitials = () => {
    const fn = profile?.firstName || user.firstName || '';
    const ln = profile?.lastName || user.lastName || '';
    return (fn[0] || '') + (ln[0] || '') || user.email?.[0]?.toUpperCase() || 'U';
  };

  if (loading) {
    return (
      <div className="w-full max-w-[1000px] mx-auto">
        <SkeletonProfile />
      </div>
    );
  }

  const avatarSrc = profile?.avatarUrl
    ? (profile.avatarUrl.startsWith('data:') || profile.avatarUrl.startsWith('blob:')
      ? profile.avatarUrl
      : `${process.env.REACT_APP_API_BASE || 'http://localhost:8080'}${profile.avatarUrl}`)
    : null;

  const inputClass =
    'w-full py-2.5 px-3.5 bg-[#0D0E15] border-[1.5px] border-[#2D2D3F] rounded-[10px] text-[14px] outline-none focus:outline-none focus:ring-0 focus:border-[#7C3AED] focus:shadow-[0_0_0_3px_rgba(124,58,237,0.15)] text-[#F9FAFB] font-sans box-border transition-[border-color] duration-200';
  const labelClass =
    'block text-[11px] font-bold uppercase tracking-[0.5px] text-[#6B7280] mb-1.5';

  return (
    <div className="w-full max-w-[1000px] mx-auto font-sans">
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleAvatarFileSelect}
      />

      <div className="mb-6 page-fade">
        <h1 className="text-[24px] font-extrabold text-[#F9FAFB] m-0 mb-1 tracking-[-0.3px]">
          My Profile
        </h1>
        <p className="text-[#6B7280] text-[14px] m-0">
          Manage your full name, skills, credentials, and profile photo
        </p>
      </div>

      {toast && (
        <div className="animate-slide-down fixed top-20 right-6 z-[9999] bg-[#1A1B26] border border-[#2D2D3F] text-[#F9FAFB] py-3.5 px-[22px] rounded-[12px] text-[14px] font-semibold shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
          {toast}
        </div>
      )}

      <div className="bg-[#13141C] rounded-[20px] border border-[#2D2D3F] overflow-hidden mb-6 shadow-[0_4px_24px_rgba(0,0,0,0.4)] page-fade-2">
        <div className="h-[110px] bg-[linear-gradient(135deg,#7C3AED,#6366F1)]" />

        <div className="px-7 pb-7">
          <div className="flex items-end justify-between flex-wrap gap-4 -mt-11 mb-4">
            <div
              className="group relative w-[92px] h-[92px] cursor-pointer"
              onClick={() => avatarInputRef.current?.click()}
              title="Click to Change Profile Picture"
            >
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={fullName}
                  className="w-[92px] h-[92px] rounded-full border-4 border-[#13141C] object-cover shadow-[0_4px_16px_rgba(0,0,0,0.5)]"
                />
              ) : (
                <div className="w-[92px] h-[92px] rounded-full bg-[linear-gradient(135deg,#7C3AED,#6366F1)] border-4 border-[#13141C] flex items-center justify-center text-[32px] font-extrabold text-white shadow-[0_4px_16px_rgba(124,58,237,0.4)]">
                  {getInitials()}
                </div>
              )}

              {uploadingAvatar ? (
                <div className="absolute inset-0 rounded-full bg-[rgba(9,10,15,0.75)] flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin-fast" />
                </div>
              ) : (
                <>
                  <div className="absolute inset-0 rounded-full bg-[rgba(9,10,15,0.75)] backdrop-blur-[2px] flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer text-[#F9FAFB]">
                    <span className="text-[20px]">📷</span>
                    <span className="text-[10px] font-bold mt-[2px]">Upload</span>
                  </div>
                  <div
                    className="absolute bottom-[2px] right-[2px] w-[30px] h-[30px] rounded-full bg-[#7C3AED] border-2 border-[#13141C] flex items-center justify-center text-[13px] text-white shadow-[0_2px_8px_rgba(0,0,0,0.4)] transition-all duration-200 hover:scale-110 hover:bg-[#8B5CF6]"
                    title="Upload Photo"
                  >
                    📷
                  </div>
                </>
              )}
            </div>

            <div>
              {editing ? (
                <div className="flex gap-2.5">
                  <button
                    onClick={() => { setEditing(false); setForm(profile || {}); }}
                    className="py-[9px] px-5 bg-[#1A1B26] text-[#9CA3AF] border border-[#2D2D3F] rounded-[10px] text-[13px] font-semibold cursor-pointer font-sans"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    className="py-[9px] px-5 bg-[linear-gradient(135deg,#7C3AED,#6366F1)] text-[#F9FAFB] border-0 rounded-[10px] text-[13px] font-semibold cursor-pointer shadow-[0_4px_14px_rgba(124,58,237,0.4)] font-sans"
                  >
                    💾 Save Changes
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setEditing(true)}
                  className="py-[9px] px-5 bg-[linear-gradient(135deg,#7C3AED,#6366F1)] text-[#F9FAFB] border-0 rounded-[10px] text-[13px] font-semibold cursor-pointer shadow-[0_4px_14px_rgba(124,58,237,0.4)] font-sans"
                >
                  ✏️ Edit Profile
                </button>
              )}
            </div>
          </div>

          <div className="mb-6">
            {editing ? (
              <div className="grid grid-cols-2 gap-3.5 max-w-[500px] mb-3">
                <div>
                  <label className={labelClass}>First Name *</label>
                  <input
                    className={inputClass}
                    value={form.firstName || ''}
                    onChange={e => setForm(p => ({ ...p, firstName: e.target.value }))}
                    placeholder="e.g. Anirudh"
                  />
                </div>
                <div>
                  <label className={labelClass}>Last Name *</label>
                  <input
                    className={inputClass}
                    value={form.lastName || ''}
                    onChange={e => setForm(p => ({ ...p, lastName: e.target.value }))}
                    placeholder="e.g. Raut"
                  />
                </div>
              </div>
            ) : (
              <h2 className="text-[22px] font-extrabold text-[#F9FAFB] m-0 mb-1 tracking-[-0.3px]">
                {fullName}
              </h2>
            )}
            <p className="text-[#6B7280] text-[13px] m-0 mb-2.5">{user.email}</p>
            <span
              className={`py-1 px-3.5 rounded-[20px] border text-[11px] font-bold uppercase inline-block ${
                isFreelancer
                  ? 'bg-[rgba(124,58,237,0.15)] text-[#A855F7] border-[rgba(124,58,237,0.3)]'
                  : 'bg-[rgba(59,130,246,0.15)] text-[#60A5FA] border-[rgba(59,130,246,0.3)]'
              }`}
            >
              {isFreelancer ? '⚡ FREELANCER' : '🏢 CLIENT'}
            </span>
          </div>

          <hr className="border-0 border-t border-[#2D2D3F] my-5" />

          <div className="mb-5">
            <label className={labelClass}>Bio</label>
            {editing ? (
              <textarea
                rows={3}
                className={`${inputClass} resize-y`}
                value={form.bio || ''}
                onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
                placeholder="Tell clients or team members about your experience and background..."
              />
            ) : (
              <p className={`text-[14px] m-0 ${profile?.bio ? 'text-[#E5E7EB] not-italic' : 'text-[#6B7280] italic'}`}>
                {profile?.bio || 'No bio added yet. Click "Edit Profile" to add your bio.'}
              </p>
            )}
          </div>

          {isFreelancer && (
            <div className="grid grid-cols-2 gap-5">
              <div className="col-span-full">
                <label className={labelClass}>Skills (Comma-Separated)</label>
                {editing ? (
                  <input
                    className={inputClass}
                    value={form.skills || ''}
                    onChange={e => setForm(p => ({ ...p, skills: e.target.value }))}
                    placeholder="React, Java, Spring Boot, MySQL..."
                  />
                ) : (
                  <div>
                    {profile?.skills ? (
                      <div className="flex flex-wrap gap-2 mt-1.5">
                        {profile.skills.split(',').map((skill, idx) => (
                          <span
                            key={idx}
                            className="bg-[rgba(124,58,237,0.15)] text-[#A855F7] border border-[rgba(124,58,237,0.3)] py-[5px] px-3.5 rounded-[20px] text-[12px] font-bold tracking-[0.3px] inline-flex items-center gap-1"
                          >
                            ⚡ {skill.trim()}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[14px] m-0 text-[#6B7280] italic">
                        — No skills added yet. Click "Edit Profile" to add your skills.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className={labelClass}>Hourly Rate (₹/hr)</label>
                {editing ? (
                  <input
                    type="number"
                    className={inputClass}
                    value={form.hourlyRate || ''}
                    onChange={e => setForm(p => ({ ...p, hourlyRate: e.target.value }))}
                    placeholder="e.g. 25"
                  />
                ) : (
                  <p className="text-[14px] text-[#E5E7EB] m-0">
                    {profile?.hourlyRate ? `₹${profile.hourlyRate}/hr` : '—'}
                  </p>
                )}
              </div>

              <div>
                <label className={labelClass}>Portfolio URL</label>
                {editing ? (
                  <input
                    className={inputClass}
                    value={form.portfolioUrl || ''}
                    onChange={e => setForm(p => ({ ...p, portfolioUrl: e.target.value }))}
                    placeholder="https://yourportfolio.com"
                  />
                ) : (
                  <p className="text-[14px] text-[#E5E7EB] m-0">
                    {profile?.portfolioUrl ? (
                      <a href={profile.portfolioUrl} target="_blank" rel="noreferrer" className="text-[#A855F7] font-semibold">
                        {profile.portfolioUrl}
                      </a>
                    ) : '—'}
                  </p>
                )}
              </div>
            </div>
          )}

          {isClient && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Company Name</label>
                {editing ? (
                  <input
                    className={inputClass}
                    value={form.companyName || ''}
                    onChange={e => setForm(p => ({ ...p, companyName: e.target.value }))}
                    placeholder="Acme Corp"
                  />
                ) : (
                  <p className="text-[14px] text-[#E5E7EB] m-0">{profile?.companyName || '—'}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>Industry</label>
                {editing ? (
                  <input
                    className={inputClass}
                    value={form.industry || ''}
                    onChange={e => setForm(p => ({ ...p, industry: e.target.value }))}
                    placeholder="Technology, Finance..."
                  />
                ) : (
                  <p className="text-[14px] text-[#E5E7EB] m-0">{profile?.industry || '—'}</p>
                )}
              </div>

              <div className="col-span-full">
                <label className={labelClass}>Company Website</label>
                {editing ? (
                  <input
                    className={inputClass}
                    value={form.website || ''}
                    onChange={e => setForm(p => ({ ...p, website: e.target.value }))}
                    placeholder="https://company.com"
                  />
                ) : (
                  <p className="text-[14px] text-[#E5E7EB] m-0">
                    {profile?.website ? (
                      <a href={profile.website} target="_blank" rel="noreferrer" className="text-[#A855F7] font-semibold">
                        {profile.website}
                      </a>
                    ) : '—'}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}