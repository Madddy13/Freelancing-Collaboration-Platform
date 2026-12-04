import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';

export default function AdminReportsPage() {
  const [stats, setStats] = useState(null);
  const [userReports, setUserReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, reportsRes] = await Promise.all([
        api.get('/reports/platform-stats').catch(() => ({ data: null })),
        api.get('/reports/user-reports').catch(() => ({ data: [] }))
      ]);
      setStats(statsRes.data);
      setUserReports(reportsRes.data || []);
    } catch (err) {
      console.error('Failed to fetch report data', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleReportStatus = async (reportId, currentStatus) => {
    const newStatus = currentStatus === 'RESOLVED' ? 'PENDING' : 'RESOLVED';
    try {
      await api.put(`/reports/user-reports/${reportId}/status?status=${newStatus}`);
      fetchData();
    } catch (err) {
      console.error('Failed to update report status', err);
    }
  };

  if (loading) return <div className="p-6 text-white">Loading platform reports...</div>;

  return (
    <div className="p-6 text-[#F9FAFB]">
      <h2 className="mb-6">Platform Reports & User Tickets</h2>

      {stats && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-5 mb-9">
          <div className="p-5 bg-[#13141C] rounded-[12px] border border-[#2D2D3F]">
            <h4 className="text-[#9CA3AF] m-0 mb-2.5">Total Projects</h4>
            <div className="text-[32px] font-bold text-[#3B82F6]">{stats.totalProjects}</div>
          </div>

          <div className="p-5 bg-[#13141C] rounded-[12px] border border-[#2D2D3F]">
            <h4 className="text-[#9CA3AF] m-0 mb-2.5">Open Projects</h4>
            <div className="text-[32px] font-bold text-[#10B981]">{stats.openProjects}</div>
          </div>

          <div className="p-5 bg-[#13141C] rounded-[12px] border border-[#2D2D3F]">
            <h4 className="text-[#9CA3AF] m-0 mb-2.5">Completed Projects</h4>
            <div className="text-[32px] font-bold text-[#8B5CF6]">{stats.completedProjects}</div>
          </div>

          <div className="p-5 bg-[#13141C] rounded-[12px] border border-[#2D2D3F]">
            <h4 className="text-[#9CA3AF] m-0 mb-2.5">Total Budget Volume</h4>
            <div className="text-[32px] font-bold text-[#F59E0B]">₹{stats.totalRevenue?.toLocaleString()}</div>
          </div>
        </div>
      )}

      <div className="mt-8">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="m-0 text-[18px] font-bold">Submitted User Tickets & Incident Reports</h3>
            <p className="mt-1 mb-0 text-[#9CA3AF] text-[13px]">
              Issues reported by Clients and Freelancers requiring Admin resolution
            </p>
          </div>
          <button
            onClick={fetchData}
            className="py-1.5 px-3.5 bg-[#13141C] border border-[#2D2D3F] rounded-[8px] text-white cursor-pointer text-[12px]"
          >
            🔄 Refresh
          </button>
        </div>

        {userReports.length === 0 ? (
          <div className="p-10 text-center bg-[#13141C] rounded-[12px] border border-[#2D2D3F] text-[#9CA3AF]">
            No user reports submitted yet.
          </div>
        ) : (
          <div className="overflow-x-auto bg-[#13141C] rounded-[12px] border border-[#2D2D3F]">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#2D2D3F] bg-[#0D0E15] text-[#9CA3AF] text-[13px]">
                  <th className="py-3.5 px-4">Sender</th>
                  <th className="py-3.5 px-4">Subject</th>
                  <th className="py-3.5 px-4">Description</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Resolution</th>
                </tr>
              </thead>
              <tbody>
                {userReports.map(rep => {
                  const roleLabel = rep.senderRole === 'ROLE_CLIENT' ? 'Client' : rep.senderRole === 'ROLE_FREELANCER' ? 'Freelancer' : 'User';
                  const roleBadgeClass =
                    rep.senderRole === 'ROLE_CLIENT'
                      ? 'bg-[rgba(16,185,129,0.15)] text-[#10B981]'
                      : 'bg-[rgba(124,58,237,0.15)] text-[#A855F7]';
                  const isResolved = rep.status === 'RESOLVED';

                  return (
                    <tr key={rep.id} className="border-b border-[#1A1B26]">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#F9FAFB] text-[14px]">{rep.senderEmail || 'Anonymous'}</div>
                        <span className={`py-[2px] px-2 rounded-[10px] text-[11px] font-semibold inline-block mt-1 ${roleBadgeClass}`}>
                          {roleLabel}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#F9FAFB] text-[14px] max-w-[180px]">
                        {rep.subject}
                      </td>
                      <td className="py-3.5 px-4 text-[#9CA3AF] text-[13px] max-w-[300px] leading-[1.5]">
                        {rep.description}
                      </td>
                      <td className="py-3.5 px-4 text-[#6B7280] text-[12px] whitespace-nowrap">
                        {rep.createdAt ? new Date(rep.createdAt).toLocaleString() : 'Recently'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`py-1 px-3 rounded-[12px] text-[12px] font-bold border ${
                            isResolved
                              ? 'bg-[rgba(16,185,129,0.15)] text-[#10B981] border-[rgba(16,185,129,0.3)]'
                              : 'bg-[rgba(245,158,11,0.15)] text-[#F59E0B] border-[rgba(245,158,11,0.3)]'
                          }`}
                        >
                          {isResolved ? '✓ RESOLVED' : '⏳ PENDING'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => toggleReportStatus(rep.id, rep.status)}
                          className={`py-1.5 px-3.5 rounded-[6px] border-0 cursor-pointer text-[12px] font-semibold transition-all duration-200 text-white ${
                            isResolved ? 'bg-[#374151]' : 'bg-[#10B981]'
                          }`}
                        >
                          {isResolved ? 'Mark Pending' : 'Mark Resolved'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
