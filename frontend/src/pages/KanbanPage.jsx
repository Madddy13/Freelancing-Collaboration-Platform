import React, { useEffect, useState } from 'react';
import API from '../api/axiosInstance';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../components/common/Card';
import Button from '../components/common/Button';

const COLUMNS = [
  {
    key: 'TODO',
    label: 'To Do',
    dotClass: 'bg-[#6B7280] shadow-[0_0_8px_#6B7280]',
    badgeClass: 'bg-[rgba(107,114,128,0.15)] text-[#6B7280] border-[#6B728030]',
    borderLeftClass: 'border-l-[3px] border-l-[#6B7280]',
  },
  {
    key: 'IN_PROGRESS',
    label: 'In Progress',
    dotClass: 'bg-[#60A5FA] shadow-[0_0_8px_#60A5FA]',
    badgeClass: 'bg-[rgba(96,165,250,0.12)] text-[#60A5FA] border-[#60A5FA30]',
    borderLeftClass: 'border-l-[3px] border-l-[#60A5FA]',
  },
  {
    key: 'TESTING',
    label: 'Testing',
    dotClass: 'bg-[#FBBF24] shadow-[0_0_8px_#FBBF24]',
    badgeClass: 'bg-[rgba(251,191,36,0.12)] text-[#FBBF24] border-[#FBBF2430]',
    borderLeftClass: 'border-l-[3px] border-l-[#FBBF24]',
  },
  {
    key: 'COMPLETED',
    label: 'Completed',
    dotClass: 'bg-[#34D399] shadow-[0_0_8px_#34D399]',
    badgeClass: 'bg-[rgba(52,211,153,0.12)] text-[#34D399] border-[#34D39930]',
    borderLeftClass: 'border-l-[3px] border-l-[#34D399]',
  },
];

export default function KanbanPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [activeProjectId, setActiveProjectId] = useState(projectId || null);
  const [myProjects, setMyProjects]           = useState([]);
  const [tasks, setTasks]                     = useState([]);
  const [teamMembers, setTeamMembers]         = useState([]);
  const [title, setTitle]                     = useState('');
  const [description, setDesc]                = useState('');
  const [assignedToUserId, setAssignedToUserId] = useState('');
  const [loading, setLoading]                 = useState(true);
  const [adding, setAdding]                   = useState(false);

  const user = JSON.parse(sessionStorage.getItem('user') || '{}');
  const isClient = user.role === 'ROLE_CLIENT';

  useEffect(() => {
    const fetchUserProjects = async () => {
      try {
        const endpoint = isClient ? `/projects/my-projects?clientId=${user.userId}` : '/projects';
        const res = await API.get(endpoint);
        const list = Array.isArray(res.data) ? res.data : [];
        setMyProjects(list);

        if (!projectId && list.length > 0) {
          setActiveProjectId(String(list[0].id));
          navigate(`/kanban/${list[0].id}`, { replace: true });
        } else if (projectId) {
          setActiveProjectId(String(projectId));
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchUserProjects();
  }, [projectId, isClient, user.userId, navigate]);

  useEffect(() => {
    if (!activeProjectId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    API.get(`/tasks/project/${activeProjectId}`)
      .then(r => setTasks(Array.isArray(r.data) ? r.data : []))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false));

    API.get(`/projects/${activeProjectId}/team`)
      .then(res => API.get(`/projects/teams/${res.data.id}/members`))
      .then(res => setTeamMembers(Array.isArray(res.data) ? res.data : []))
      .catch(err => {
        console.warn("No team found for project", err);
        setTeamMembers([]);
      });
  }, [activeProjectId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!activeProjectId) return;
    setAdding(true);
    try {
      await API.post('/tasks', { 
        projectId: parseInt(activeProjectId), 
        title, 
        description, 
        status:'TODO',
        assignedToUserId: assignedToUserId ? parseInt(assignedToUserId) : null
      });
      setTitle(''); setDesc(''); setAssignedToUserId('');
      const r = await API.get(`/tasks/project/${activeProjectId}`);
      setTasks(Array.isArray(r.data) ? r.data : []);
    } catch { /* swallow */ }
    finally { setAdding(false); }
  };

  const moveTask = async (taskId, newStatus) => {
    try {
      await API.put(`/tasks/${taskId}/status?status=${newStatus}`);
      const r = await API.get(`/tasks/project/${activeProjectId}`);
      setTasks(Array.isArray(r.data) ? r.data : []);
    } catch { /* swallow */ }
  };

  const assignTask = async (taskId, userId) => {
    try {
      const url = userId ? `/tasks/${taskId}/assign?assignedToUserId=${userId}` : `/tasks/${taskId}/assign`;
      await API.put(url, {});
      const r = await API.get(`/tasks/project/${activeProjectId}`);
      setTasks(Array.isArray(r.data) ? r.data : []);
    } catch (err) {
      console.error(err);
      alert("Error assigning task: " + (err.response?.data?.message || err.message));
    }
  };

  const getAssigneeName = (uid) => {
    if (!uid) return "Unassigned";
    const m = teamMembers.find(x => x.userId === uid);
    return m ? m.userName : "Unknown";
  };

  const colKeys = COLUMNS.map(c => c.key);

  if (!loading && !activeProjectId && myProjects.length === 0) {
    return (
      <Card padding="60px" className="text-center w-full">
        <div className="text-[48px] mb-3">📌</div>
        <h3 className="text-[#F9FAFB] m-0 mb-2">No Task Boards Available</h3>
        <p className="text-[#6B7280] m-0">You need an active project to view and manage task boards.</p>
      </Card>
    );
  }

  const addInputClass =
    'flex-1 min-w-[180px] py-[9px] px-3.5 bg-[#0D0E15] border-[1.5px] border-[#2D2D3F] rounded-[10px] text-[#F9FAFB] text-[14px] font-sans outline-none focus:outline-none focus:ring-0 focus:border-[#7C3AED] focus:shadow-[0_0_0_3px_rgba(124,58,237,0.15)] transition-all duration-200';
  const moveBtnClass =
    'py-[5px] px-3 rounded-[7px] border border-[#2D2D3F] bg-[#1A1B26] text-[#6B7280] text-[12px] font-semibold cursor-pointer font-sans transition-all duration-150 hover:bg-[rgba(124,58,237,0.2)] hover:text-[#A855F7]';

  return (
    <div className="font-sans w-full">
      <div className="mb-6 flex justify-between items-center flex-wrap gap-3 page-fade">
        <div>
          <h1 className="text-[24px] font-extrabold text-[#F9FAFB] m-0 mb-1">Task Board</h1>
          <p className="text-[#6B7280] text-[14px] m-0">Project #{activeProjectId} · {tasks.length} tasks total</p>
        </div>

        {myProjects.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-[#6B7280] font-semibold">Select Project:</span>
            <select
              value={activeProjectId || ''}
              onChange={e => {
                const newId = e.target.value;
                setActiveProjectId(newId);
                navigate(`/kanban/${newId}`);
              }}
              className="bg-[#13141C] text-[#F9FAFB] border border-[#2D2D3F] rounded-[8px] py-1.5 pl-3 pr-8 text-[13px] font-sans outline-none focus:outline-none focus:ring-0 focus:border-[#2D2D3F]"
            >
              {myProjects.map(p => (
                <option key={p.id} value={p.id}>Project #{p.id}: {p.title}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <Card padding="20px" className="mb-6 page-fade-2">
        <p className="text-[12px] font-bold text-[#6B7280] uppercase tracking-[0.8px] m-0 mb-3.5">
          + Add New Task
        </p>
        <form onSubmit={handleCreate} className="flex gap-2.5 items-start flex-wrap">
          <input
            type="text"
            placeholder="Task title..."
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
            className={addInputClass}
          />
          <input
            type="text"
            placeholder="Description..."
            value={description}
            onChange={e => setDesc(e.target.value)}
            required
            className={`${addInputClass} flex-[2]`}
          />
          <select
            value={assignedToUserId}
            onChange={e => setAssignedToUserId(e.target.value)}
            className={`${addInputClass} flex-1 min-w-[120px]`}
          >
            <option value="">Unassigned</option>
            {teamMembers.map(m => (
              <option key={m.id} value={m.userId}>{m.userName}</option>
            ))}
          </select>
          <Button type="submit" variant="primary" size="sm" disabled={adding}>
            {adding ? '⏳' : '✚ Add Task'}
          </Button>
        </form>
      </Card>

      <div className="grid grid-cols-4 gap-4 items-start page-fade-3">
        {COLUMNS.map(col => {
          const colTasks = tasks.filter(t => t.status === col.key);
          return (
            <div key={col.key} className="flex flex-col gap-0">
              <div className="flex justify-between items-center py-3 px-4 bg-[#13141C] rounded-t-[12px] border border-[#2D2D3F]">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full inline-block ${col.dotClass}`} />
                  <span className="font-bold text-[13px] text-[#F9FAFB]">{col.label}</span>
                </div>
                <span className={`py-[2px] px-2.5 rounded-[20px] text-[12px] font-bold border ${col.badgeClass}`}>
                  {colTasks.length}
                </span>
              </div>

              <div className="bg-[#0D0E15] border border-[#2D2D3F] border-t-0 rounded-b-[12px] p-3 min-h-[300px] flex flex-col gap-2.5">
                {loading ? (
                  [1,2].map(i => (
                    <div
                      key={i}
                      className="h-[90px] mb-2.5 bg-[linear-gradient(90deg,#13141C_25%,#1A1B26_50%,#13141C_75%)] bg-[length:600px_100%] animate-shimmer rounded-[10px]"
                    />
                  ))
                ) : colTasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-[120px] rounded-[10px] border border-dashed border-[#2D2D3F]">
                    <div className="text-[24px] opacity-30 mb-1.5">📭</div>
                    <p className="text-[#6B7280] text-[12px] m-0">No tasks here</p>
                  </div>
                ) : (
                  colTasks.map((task, idx) => (
                    <div
                      key={task.id}
                      className={`animate-fade-up-fast bg-[#13141C] border-y border-r border-[#2D2D3F] ${col.borderLeftClass} rounded-[10px] p-3.5 cursor-default transition-all duration-200 hover:-translate-y-0.5 hover:border-[rgba(124,58,237,0.4)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.4)]`}
                      style={{ animationDelay: `${idx * 0.05}s` }}
                    >
                      <h4 className="text-[14px] font-bold text-[#F9FAFB] m-0 mb-1">{task.title}</h4>
                      <p className="text-[12px] text-[#6B7280] m-0 mb-3 leading-[1.5]">{task.description}</p>

                      <div className="flex gap-1.5">
                        {col.key !== 'TODO' && (
                          <button
                            onClick={() => moveTask(task.id, colKeys[colKeys.indexOf(col.key)-1])}
                            className={moveBtnClass}
                          >
                            ← Back
                          </button>
                        )}
                        {col.key !== 'COMPLETED' && (
                          <button
                            onClick={() => moveTask(task.id, colKeys[colKeys.indexOf(col.key)+1])}
                            className={`${moveBtnClass} bg-[rgba(124,58,237,0.1)] text-[#A855F7] border-[rgba(124,58,237,0.2)]`}
                          >
                            Next →
                          </button>
                        )}
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-[#2D2D3F] flex justify-between items-center">
                        <div className="flex items-center gap-1.5">
                          <div className="w-[22px] h-[22px] rounded-full bg-[#2D2D3F] flex items-center justify-center text-[10px] text-[#F9FAFB] font-bold">
                            {getAssigneeName(task.assignedToUserId).charAt(0).toUpperCase()}
                          </div>
                          <span className="text-[11px] text-[#9CA3AF]">
                            {getAssigneeName(task.assignedToUserId)}
                          </span>
                        </div>

                        {isClient && (
                          <select
                            value={task.assignedToUserId || ''}
                            onChange={(e) => assignTask(task.id, e.target.value)}
                            className="bg-transparent text-[#A855F7] border-0 p-0 pr-5 text-[11px] outline-none focus:outline-none focus:ring-0 cursor-pointer max-w-[80px] font-semibold"
                          >
                            <option value="">Assign...</option>
                            {teamMembers.map(m => (
                              <option key={m.id} value={m.userId}>{m.userName}</option>
                            ))}
                          </select>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}