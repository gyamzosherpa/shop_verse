import { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import api from '@/utils/api';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['pending','confirmed','processing','shipped','delivered','cancelled'];
const STATUS_COLORS = { pending:'bg-amber-100 text-amber-700', confirmed:'bg-blue-100 text-blue-700', processing:'bg-purple-100 text-purple-700', shipped:'bg-indigo-100 text-indigo-700', delivered:'bg-green-100 text-green-700', cancelled:'bg-red-100 text-red-700' };

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const load = () => {
    setLoading(true);
    api.get(`/orders${statusFilter ? `?status=${statusFilter}` : ''}`)
      .then(({ data }) => setOrders(data.orders))
      .finally(() => setLoading(false));
  };
  useEffect(load, [statusFilter]);

  const updateStatus = async (id, status) => {
    await api.put(`/orders/${id}/status`, { status });
    toast.success('Order status updated');
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Orders</h1>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-auto py-2 text-sm">
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
      </div>
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <table className="w-full">
          <thead><tr className="border-b border-gray-200 dark:border-gray-700">
            {['Order ID','Customer','Items','Total','Status','Update'].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>)}
          </tr></thead>
          <tbody>
            {loading ? Array(5).fill(0).map((_, i) => <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="skeleton h-5 w-full rounded" /></td></tr>) :
            orders.map(o => (
              <tr key={o._id} className="border-b border-gray-100 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-750">
                <td className="px-4 py-3 font-mono text-xs text-gray-500">#{o._id.slice(-8).toUpperCase()}</td>
                <td className="px-4 py-3"><p className="text-sm font-medium text-gray-900 dark:text-white">{o.user?.name}</p><p className="text-xs text-gray-400">{o.user?.email}</p></td>
                <td className="px-4 py-3 text-sm text-gray-600">{o.orderItems?.length} item{o.orderItems?.length !== 1 ? 's' : ''}</td>
                <td className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">${o.totalPrice?.toFixed(2)}</td>
                <td className="px-4 py-3"><span className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${STATUS_COLORS[o.status] || 'bg-gray-100 text-gray-600'}`}>{o.status}</span></td>
                <td className="px-4 py-3">
                  <select value={o.status} onChange={(e) => updateStatus(o._id, e.target.value)} className="text-xs border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-1 bg-white dark:bg-gray-800">
                    {STATUS_OPTIONS.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
