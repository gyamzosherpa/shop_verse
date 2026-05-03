import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { useSelector } from 'react-redux';
import api from '@/utils/api';
import toast from 'react-hot-toast';

export default function AdminCategoriesPage() {
  const { user } = useSelector((s) => s.auth);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', description: '' });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/categories').then(({ data }) => setCategories(data.categories));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) { await api.put(`/categories/${editing._id}`, form); toast.success('Updated'); }
      else { await api.post('/categories', form); toast.success('Created'); }
      setForm({ name: '', description: '' }); setEditing(null); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (user?.role !== 'superadmin') return toast.error('Super Admin only');
    if (!confirm('Delete this category?')) return;
    await api.delete(`/categories/${id}`); toast.success('Deleted'); load();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Categories</h1>
        <div className="space-y-3">
          {categories.map(c => (
            <div key={c._id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between">
              <div><p className="font-medium text-gray-900 dark:text-white">{c.name}</p>{c.description && <p className="text-xs text-gray-400 mt-0.5">{c.description}</p>}</div>
              <div className="flex gap-1">
                <button onClick={() => { setEditing(c); setForm({ name: c.name, description: c.description || '' }); }} className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600"><Edit className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(c._id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">{editing ? 'Edit Category' : 'New Category'}</h2>
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Name *</label><input required value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} className="input-field" /></div>
          <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label><textarea rows={3} value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))} className="input-field resize-none" /></div>
          <div className="flex gap-3">
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Saving…' : editing ? 'Update' : 'Create'}</button>
            {editing && <button type="button" onClick={() => { setEditing(null); setForm({ name: '', description: '' }); }} className="btn-secondary">Cancel</button>}
          </div>
        </form>
      </div>
    </div>
  );
}
