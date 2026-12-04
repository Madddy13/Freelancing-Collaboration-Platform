import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';

export default function AdminActivityPage() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivity();
  }, []);

  const fetchActivity = async () => {
    try {
      const [projectsRes, usersRes] = await Promise.all([
        api.get('/projects/all').catch(() => ({ data: [] })),
        api.get('/admin/users').catch(() => ({ data: [] }))
      ]);

      const projectLogs = (projectsRes.data || []).map(p => ({
        id: `p-${p.id}`,
        type: 'PROJECT',
        title: `Project Posted: "${p.title}"`,
        subtitle: `Budget: ₹${p.budget || 0} • Status: ${p.status}`,
        timestamp: p.createdAt ? new Date(p.createdAt).toLocaleString() : 'Recently',
        icon: '📋',
        iconClass: 'bg-[#3B82F620] text-[#3B82F6]'
      }));

      const userLogs = (usersRes.data || []).map(u => ({
        id: `u-${u.id}`,
        type: 'USER',
        title: `User Registered: ${u.firstName || ''} ${u.lastName || ''} (${u.email})`,
        subtitle: `Role: ${u.role} • Status: ${u.status || 'ACTIVE'}`,
        timestamp: u.createdAt ? new Date(u.createdAt).toLocaleString() : 'Recently',
        icon: '👤',
        iconClass: 'bg-[#10B98120] text-[#10B981]'
      }));

      const combined = [...projectLogs, ...userLogs];
      setActivities(combined);
    } catch (err) {
      console.error('Failed to load activity', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 text-[#F9FAFB]">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="m-0">Monitor Platform Activity</h2>
          <p className="text-[#9CA3AF] mt-1 mb-0 text-[14px]">
            Real-time feed of recent events across the platform
          </p>
        </div>
        <button
          onClick={fetchActivity}
          className="py-2 px-4 bg-[#2D2D3F] border border-[#374151] rounded-[8px] text-white cursor-pointer text-[13px] flex items-center gap-1.5"
        >
          🔄 Refresh Feed
        </button>
      </div>

      {loading ? (
        <div className="text-[#9CA3AF] py-5">Loading activity logs...</div>
      ) : activities.length === 0 ? (
        <div className="p-10 text-center bg-[#13141C] rounded-[12px] text-[#9CA3AF]">
          No platform activities logged yet.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {activities.map(act => (
            <div
              key={act.id}
              className="flex items-center gap-4 py-4 px-5 bg-[#13141C] rounded-[12px] border border-[#2D2D3F]"
            >
              <div
                className={`w-[42px] h-[42px] rounded-[10px] flex items-center justify-center text-[20px] shrink-0 ${act.iconClass}`}
              >
                {act.icon}
              </div>
              <div className="flex-1">
                <div className="text-[15px] font-semibold text-[#F9FAFB]">
                  {act.title}
                </div>
                <div className="text-[13px] text-[#9CA3AF] mt-[2px]">
                  {act.subtitle}
                </div>
              </div>
              <div className="text-[12px] text-[#6B7280] whitespace-nowrap">
                {act.timestamp}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
