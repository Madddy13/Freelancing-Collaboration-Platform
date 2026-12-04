import React, { useState } from 'react';
import API from '../api/axiosInstance';
import { useNavigate } from 'react-router-dom';
import Card from '../components/common/Card';
import Input from '../components/common/Input';
import Button from '../components/common/Button';

const CATEGORIES = [
  'Web Development', 'Mobile Development', 'UI/UX Design',
  'Data Science & AI', 'DevOps & Cloud', 'Cybersecurity', 'Blockchain'
];

export default function CreateProjectPage() {
  const [projectType, setProjectType]           = useState('TEAM');
  const [title, setTitle]                       = useState('');
  const [description, setDescription]           = useState('');
  const [budget, setBudget]                     = useState('');
  const [category, setCategory]                 = useState(CATEGORIES[0]);
  const [requiredSkills, setRequiredSkills]     = useState('');
  const [deadline, setDeadline]                 = useState('');
  const [roleRequirements, setRoleRequirements] = useState([
    { roleName: 'Frontend Developer', totalSlots: 1 },
    { roleName: 'Backend Developer',  totalSlots: 1 },
  ]);
  const [loading, setLoading]                   = useState(false);
  const [error, setError]                       = useState('');
  const navigate = useNavigate();

  const user = JSON.parse(sessionStorage.getItem('user') || '{}');
  const rawId = user.userId || user.id;
  const effectiveUserId = rawId ? parseInt(rawId) : null;

  const addRole = () => setRoleRequirements(p => [...p, { roleName: '', totalSlots: 1 }]);
  const removeRole = (index) => setRoleRequirements(p => p.filter((_, i) => i !== index));
  const updateRole = (index, field, value) => {
    setRoleRequirements(p => p.map((r, i) => i === index ? { ...r, [field]: value } : r));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !budget || !deadline) {
      setError('Please fill in all required fields.');
      return;
    }

    if (projectType === 'TEAM') {
      const emptyRole = roleRequirements.some(r => !r.roleName.trim());
      if (emptyRole) {
        setError('Please specify names for all team roles.');
        return;
      }
    }

    setLoading(true);
    setError('');

    try {
      await API.post('/projects', {
        clientId: effectiveUserId,
        title,
        description,
        projectType,
        budget: parseFloat(budget),
        category,
        requiredSkills,
        deadline,
        roleRequirements: projectType === 'TEAM' ? roleRequirements : [],
      });

      navigate('/my-projects');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const sectionLabelClass =
    'text-[11px] font-bold text-[#6B7280] uppercase tracking-[0.8px] m-0 mb-3.5 block';

  return (
    <div className="w-full max-w-[840px] mx-auto font-sans">
      <div className="mb-7 page-fade">
        <h1 className="text-[24px] font-extrabold text-[#F9FAFB] m-0 mb-1 tracking-[-0.3px]">
          Post a New Project
        </h1>
        <p className="text-[#6B7280] text-[14px] m-0">
          Fill out the details below to hire individual freelancers or an entire project team.
        </p>
      </div>

      {error && (
        <div className="bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.25)] text-[#F87171] rounded-[10px] py-3 px-4 mb-5 text-[14px]">
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="animate-fade-up">
        <Card padding="24px" className="mb-5">
          <p className={sectionLabelClass}>Select Hiring Type</p>
          <div className="grid grid-cols-2 gap-4">
            {[
              { type:'INDIVIDUAL', icon:'👤', title:'Individual', sub:'Hire one freelancer for the job' },
              { type:'TEAM',       icon:'👥', title:'Team Project', sub:'Hire multiple roles at once' },
            ].map(opt => (
              <div
                key={opt.type}
                onClick={() => setProjectType(opt.type)}
                className={`py-5 px-4 rounded-[12px] text-center cursor-pointer border-2 transition-all duration-200 hover:-translate-y-0.5 ${
                  projectType === opt.type
                    ? 'border-[#7C3AED] bg-[rgba(124,58,237,0.1)] shadow-[0_0_20px_rgba(124,58,237,0.15)]'
                    : 'border-[#2D2D3F] bg-[#0D0E15] shadow-none'
                }`}
              >
                <div className="text-[32px] mb-2">{opt.icon}</div>
                <div className="font-bold text-[14px] text-[#F9FAFB] mb-1">{opt.title}</div>
                <div className="text-[12px] text-[#6B7280]">{opt.sub}</div>
                {projectType === opt.type && (
                  <div className="mt-2.5 bg-[#7C3AED] text-white rounded-[20px] py-[3px] px-3 text-[11px] font-bold inline-block">
                    Selected ✓
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>

        <Card padding="24px" className="mb-5">
          <p className={sectionLabelClass}>Project Details</p>
          <div className="flex flex-col gap-[18px]">
            <Input label="Project Title *" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Build a full-stack SaaS dashboard" required />
            <Input label="Description *" value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the project goals, deliverables and expectations..." required rows={4} />
            <div className="grid grid-cols-2 gap-3.5">
              <Input label="Budget (₹) *" type="number" value={budget} onChange={e => setBudget(e.target.value)} placeholder="5000" required min="1" />
              <div>
                <label className="block text-[11px] font-bold text-[#6B7280] uppercase tracking-[0.5px] mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full py-3 px-3.5 bg-[#0D0E15] border-[1.5px] border-[#2D2D3F] rounded-[10px] text-[#F9FAFB] text-[14px] font-sans outline-none focus:outline-none focus:ring-0 focus:border-[#2D2D3F] box-border"
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <Input label="Required Skills" value={requiredSkills} onChange={e => setRequiredSkills(e.target.value)} placeholder="e.g. React, Spring Boot, MySQL, AWS (comma-separated)" />

            <div>
              <label className="block text-[11px] font-bold text-[#6B7280] uppercase tracking-[0.5px] mb-1.5">
                Deadline * (Type or Pick)
              </label>
              <div className="relative flex items-center">
                <input
                  type="text"
                  placeholder="YYYY-MM-DD or DD-MM-YYYY (e.g. 2026-12-31)"
                  value={deadline}
                  onChange={e => setDeadline(e.target.value)}
                  required
                  className="w-full py-3 pl-3.5 pr-10 bg-[#0D0E15] border-[1.5px] border-[#2D2D3F] rounded-[10px] text-[#F9FAFB] text-[14px] font-sans outline-none focus:outline-none focus:ring-0 focus:border-[#2D2D3F] box-border"
                />
                <input
                  type="date"
                  className="absolute right-2.5 opacity-0 w-8 h-8 cursor-pointer p-0 border-0"
                  onChange={e => setDeadline(e.target.value)}
                />
                <span className="absolute right-3 pointer-events-none text-[16px]">📅</span>
              </div>
            </div>
          </div>
        </Card>

        {projectType === 'TEAM' && (
          <Card padding="24px" className="mb-5" glow>
            <div className="flex justify-between items-center mb-4">
              <div>
                <p className={sectionLabelClass}>Team Role Requirements</p>
                <p className="text-[13px] text-[#6B7280] m-0">
                  Define the roles you need and how many seats each role has.
                </p>
              </div>
              <button
                type="button"
                onClick={addRole}
                className="py-2 px-4 bg-[rgba(124,58,237,0.15)] text-[#A855F7] border border-[rgba(124,58,237,0.3)] rounded-[10px] text-[13px] font-semibold cursor-pointer font-sans"
              >
                ✚ Add Role
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {roleRequirements.map((role, i) => (
                <div
                  key={i}
                  className="animate-fade-up-fast flex items-center gap-3 bg-[#0D0E15] py-3 px-4 rounded-[10px] border border-[#2D2D3F]"
                >
                  <input
                    type="text"
                    placeholder="Role name (e.g. Backend Developer)"
                    value={role.roleName}
                    onChange={e => updateRole(i, 'roleName', e.target.value)}
                    required
                    className="flex-1 py-2 px-3 bg-[#13141C] border border-[#2D2D3F] rounded-[8px] text-[#F9FAFB] text-[13px] font-sans outline-none focus:outline-none focus:ring-0 focus:border-[#2D2D3F]"
                  />
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateRole(i,'totalSlots',Math.max(1,role.totalSlots-1))}
                      className="w-7 h-7 rounded-[6px] bg-[#1A1B26] border border-[#2D2D3F] text-[#F9FAFB] cursor-pointer text-[14px] font-bold font-sans transition-all duration-150 hover:bg-[#7C3AED] hover:text-white"
                    >
                      −
                    </button>
                    <span className="font-bold text-[#A855F7] min-w-[20px] text-center text-[16px]">
                      {role.totalSlots}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateRole(i,'totalSlots',role.totalSlots+1)}
                      className="w-7 h-7 rounded-[6px] bg-[#1A1B26] border border-[#2D2D3F] text-[#F9FAFB] cursor-pointer text-[14px] font-bold font-sans transition-all duration-150 hover:bg-[#7C3AED] hover:text-white"
                    >
                      +
                    </button>
                    <span className="text-[12px] text-[#6B7280]">seats</span>
                  </div>
                  {roleRequirements.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRole(i)}
                      className="bg-transparent border-0 text-[#6B7280] cursor-pointer text-[14px] p-1 transition-all duration-150 hover:text-[#EF4444]"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={loading}
        >
          {loading ? '⏳ Publishing...' : `🚀 Publish ${projectType === 'TEAM' ? 'Team' : 'Individual'} Project`}
        </Button>
      </form>
    </div>
  );
}