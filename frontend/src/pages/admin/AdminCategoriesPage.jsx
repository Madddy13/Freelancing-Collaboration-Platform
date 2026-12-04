import React, { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCatName, setNewCatName] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      setCategories(res.data);
    } catch (err) {
      console.error('Failed to fetch categories', err);
    } finally {
      setLoading(false);
    }
  };

  const addCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await api.post('/categories', { name: newCatName, active: true });
      setNewCatName('');
      fetchCategories();
    } catch (err) {
      console.error('Failed to add category', err);
    }
  };

  const deleteCategory = async (id) => {
    if (!window.confirm("Delete this category?")) return;
    try {
      await api.delete(`/categories/${id}`);
      fetchCategories();
    } catch (err) {
      console.error('Failed to delete category', err);
    }
  };

  return (
    <div className="p-6 text-[#F9FAFB]">
      <h2>Manage Categories</h2>

      <form onSubmit={addCategory} className="flex gap-2.5 my-5">
        <input
          type="text"
          placeholder="New category name"
          value={newCatName}
          onChange={e => setNewCatName(e.target.value)}
          className="py-2 px-3 rounded-[6px] border border-[#374151] bg-[#13141C] text-white text-[14px] focus:outline-none focus:ring-0 focus:border-[#374151]"
        />
        <button
          type="submit"
          className="py-2 px-4 bg-[#7C3AED] text-white border-0 rounded-[6px] cursor-pointer"
        >
          Add Category
        </button>
      </form>

      {loading ? <p>Loading...</p> : (
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-[#2D2D3F] text-left">
              <th className="p-3">ID</th>
              <th>Name</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(c => (
              <tr key={c.id} className="border-b border-[#1A1B26]">
                <td className="p-3">{c.id}</td>
                <td>{c.name}</td>
                <td>{c.active ? 'Active' : 'Inactive'}</td>
                <td>
                  <button
                    onClick={() => deleteCategory(c.id)}
                    className="py-1.5 px-3 bg-[#EF4444] text-white border-0 rounded-[6px] cursor-pointer"
                  >
                    Delete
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
