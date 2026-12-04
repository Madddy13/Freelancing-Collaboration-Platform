import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      const nonAdminUsers = (res.data || []).filter(u => u.role !== 'ROLE_ADMIN');
      setUsers(nonAdminUsers);
    } catch (err) {
      console.error('Failed to fetch users', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED';
    try {
      await api.put(`/admin/users/${userId}/status?status=${newStatus}`);
      fetchUsers();
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const deleteUser = async (userId, userEmail) => {
    if (!window.confirm(`Are you sure you want to permanently remove user ${userEmail}?`)) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      fetchUsers();
    } catch (err) {
      console.error('Failed to delete user', err);
      alert('Failed to delete user: ' + (err.response?.data || err.message));
    }
  };

  return (
    <div className="p-6 text-[#F9FAFB]">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="m-0">Manage Users</h2>
          <p className="text-[#9CA3AF] mt-1 mb-0 text-[14px]">
            View, suspend, or permanently remove clients and freelancers
          </p>
        </div>
        <div className="text-[14px] text-[#9CA3AF] bg-[#13141C] py-1.5 px-3.5 rounded-[8px] border border-[#2D2D3F]">
          Total Users: <strong className="text-[#7C3AED]">{users.length}</strong>
        </div>
      </div>

      {loading ? (
        <div className="text-[#9CA3AF] py-5">Loading users...</div>
      ) : users.length === 0 ? (
        <div className="p-10 text-center bg-[#13141C] rounded-[12px] text-[#9CA3AF]">
          No registered users found.
        </div>
      ) : (
        <div className="overflow-x-auto bg-[#13141C] rounded-[12px] border border-[#2D2D3F]">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#2D2D3F] bg-[#0D0E15] text-[#9CA3AF] text-[13px]">
                <th className="py-3.5 px-4">Name</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => {
                const name = u.firstName
                  ? `${u.firstName} ${u.lastName || ''}`.trim()
                  : (u.name || u.email?.split('@')[0] || 'User');
                const roleLabel = u.role === 'ROLE_CLIENT' ? 'Client' : 'Freelancer';
                const roleBadgeClass =
                  u.role === 'ROLE_CLIENT'
                    ? 'bg-[rgba(16,185,129,0.15)] text-[#10B981]'
                    : 'bg-[rgba(124,58,237,0.15)] text-[#A855F7]';

                return (
                  <tr key={u.id} className="border-b border-[#1A1B26]">
                    <td className="py-3.5 px-4 font-semibold text-[#F9FAFB]">
                      {name}
                    </td>
                    <td className="py-3.5 px-4 text-[#9CA3AF] text-[14px]">
                      {u.email}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`py-1 px-2.5 rounded-[12px] text-[12px] font-semibold ${roleBadgeClass}`}>
                        {roleLabel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`py-1 px-2.5 rounded-[12px] text-[12px] font-semibold ${
                          u.status === 'SUSPENDED'
                            ? 'bg-[rgba(239,68,68,0.15)] text-[#F87171]'
                            : 'bg-[rgba(16,185,129,0.15)] text-[#10B981]'
                        }`}
                      >
                        {u.status || 'ACTIVE'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => toggleUserStatus(u.id, u.status || 'ACTIVE')}
                          className={`py-1.5 px-3 rounded-[6px] border border-[#374151] cursor-pointer text-[12px] font-semibold ${
                            u.status === 'SUSPENDED'
                              ? 'bg-[rgba(16,185,129,0.2)] text-[#10B981]'
                              : 'bg-[rgba(245,158,11,0.2)] text-[#F59E0B]'
                          }`}
                        >
                          {u.status === 'SUSPENDED' ? 'Activate' : 'Suspend'}
                        </button>
                        <button
                          onClick={() => deleteUser(u.id, u.email)}
                          className="py-1.5 px-3 rounded-[6px] border-0 bg-[#DC2626] text-white cursor-pointer text-[12px] font-semibold inline-flex items-center gap-1.5"
                          title="Remove user permanently"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          </svg>
                          Remove User
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
