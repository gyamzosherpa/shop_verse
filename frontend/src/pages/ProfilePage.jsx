import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { User, Mail, Phone, MapPin, Save } from 'lucide-react';
import { updateProfile } from '@/store/slices/authSlice';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((s) => s.auth);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || { street: '', city: '', state: '', country: '', zip: '' },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(updateProfile(form));
    if (!result.error) toast.success('Profile updated!');
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">My Profile</h1>
      <motion.form onSubmit={handleSubmit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Full Name</label>
          <div className="relative"><User className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
          <input type="text" value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} className="input-field pl-10" /></div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email</label>
          <div className="relative"><Mail className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
          <input type="email" value={user?.email} disabled className="input-field pl-10 opacity-60 cursor-not-allowed" /></div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Phone</label>
          <div className="relative"><Phone className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
          <input type="tel" value={form.phone} onChange={(e) => setForm(p => ({ ...p, phone: e.target.value }))} className="input-field pl-10" /></div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Address</label>
          <div className="space-y-3">
            <input type="text" placeholder="Street" value={form.address.street} onChange={(e) => setForm(p => ({ ...p, address: { ...p.address, street: e.target.value } }))} className="input-field" />
            <div className="grid grid-cols-2 gap-3">
              <input type="text" placeholder="City" value={form.address.city} onChange={(e) => setForm(p => ({ ...p, address: { ...p.address, city: e.target.value } }))} className="input-field" />
              <input type="text" placeholder="ZIP" value={form.address.zip} onChange={(e) => setForm(p => ({ ...p, address: { ...p.address, zip: e.target.value } }))} className="input-field" />
            </div>
          </div>
        </div>
        <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
          <Save className="w-4 h-4" />{loading ? 'Saving…' : 'Save Changes'}
        </button>
      </motion.form>
    </div>
  );
}
