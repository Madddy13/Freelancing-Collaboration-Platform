import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects/all');
      setProjects(res.data);
    } catch (err) {
      console.error('Failed to fetch projects', err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (projectId, currentStatus) => {
    const newStatus = currentStatus === 'OPEN' ? 'CLOSED' : 'OPEN';
    try {
      await api.put(`/projects/${projectId}/status?status=${newStatus}`);
      fetchProjects();
    } catch (err) {
      console.error('Failed to update project status', err);
    }
  };

  return (
    <div className="p-6 text-[#F9FAFB]">
      <h2>Manage Projects</h2>
      {loading ? <p>Loading projects...</p> : (
        <table className="w-full border-collapse mt-5">
          <thead>
            <tr className="border-b border-[#2D2D3F] text-left">
              <th className="p-3">Title</th>
              <th>Client ID</th>
              <th>Budget</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map(p => (
              <tr key={p.id} className="border-b border-[#1A1B26]">
                <td className="p-3">{p.title}</td>
                <td>{p.clientId}</td>
                <td>₹{p.budget}</td>
                <td>
                  <span
                    className={`py-1 px-2 rounded-[12px] text-[12px] ${
                      p.status === 'OPEN'
                        ? 'bg-[#10B98133] text-[#10B981]'
                        : 'bg-[#6B728033] text-[#9CA3AF]'
                    }`}
                  >
                    {p.status}
                  </span>
                </td>
                <td>
                  <button
                    onClick={() => updateStatus(p.id, p.status)}
                    className="py-1.5 px-3 rounded-[6px] border-0 cursor-pointer bg-[#374151] text-white"
                  >
                    Toggle Status
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
