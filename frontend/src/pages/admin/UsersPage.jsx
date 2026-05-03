import { useEffect, useState } from "react";
import {
  Plus,
  UserX,
  UserCheck,
  Trash2,
  Shield,
  User,
  Search,
  X,
} from "lucide-react";
import { useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import api from "@/utils/api";
import toast from "react-hot-toast";

const ROLE_COLORS = {
  superadmin:
    "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  admin:
    "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
  customer: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
};

export default function AdminUsersPage() {
  const { user: me } = useSelector((s) => s.auth);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ email: "", name: "", password: "" });
  const [saving, setSaving] = useState(false);
  const [emailCheckResult, setEmailCheckResult] = useState(null); // null | 'exists' | 'new'
  const [checkingEmail, setCheckingEmail] = useState(false);

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (roleFilter) params.set("role", roleFilter);
    api
      .get(`/admin/users?${params}`)
      .then(({ data }) => setUsers(data.users))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [search, roleFilter]);

  if (me?.role !== "superadmin")
    return (
      <div className="text-center py-20 text-gray-500">
        Access denied — Super Admin only
      </div>
    );

  // Check email when user finishes typing
  const handleEmailBlur = async () => {
    if (!form.email || !form.email.includes("@")) return;
    setCheckingEmail(true);
    try {
      const { data } = await api.get(`/admin/users?search=${form.email}`);
      const match = data.users?.find(
        (u) => u.email.toLowerCase() === form.email.toLowerCase(),
      );
      if (match) {
        setEmailCheckResult({ exists: true, user: match });
        setForm((p) => ({ ...p, name: match.name })); // pre-fill name
      } else {
        setEmailCheckResult({ exists: false });
      }
    } catch {
      setEmailCheckResult({ exists: false });
    } finally {
      setCheckingEmail(false);
    }
  };

  const resetForm = () => {
    setForm({ email: "", name: "", password: "" });
    setEmailCheckResult(null);
    setShowCreate(false);
  };

  const createAdmin = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post("/admin/users/create-admin", form);
      toast.success(data.message);
      resetForm();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (id) => {
    await api.put(`/admin/users/${id}/toggle-status`);
    toast.success("User status updated");
    load();
  };

  const deleteUser = async (id, name) => {
    if (!confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success("User deleted");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete");
    }
  };

  const changeRole = async (id, role) => {
    try {
      await api.put(`/admin/users/${id}/role`, { role });
      toast.success(`Role updated to ${role}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Users
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {users.length} users found
          </p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" /> Add Admin
        </button>
      </div>

      {/* ── Create Admin Form ── */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-6"
          >
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Add Admin User
                </h3>
                <button
                  onClick={resetForm}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={createAdmin} className="space-y-4">
                {/* Email — check if exists */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, email: e.target.value }));
                      setEmailCheckResult(null);
                    }}
                    onBlur={handleEmailBlur}
                    className="input-field"
                    placeholder="Enter email to check if account exists…"
                  />
                  {checkingEmail && (
                    <p className="text-xs text-gray-400 mt-1">
                      Checking email…
                    </p>
                  )}

                  {/* Email check result */}
                  {emailCheckResult?.exists && (
                    <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                      <p className="text-sm font-semibold text-blue-700 dark:text-blue-400">
                        ✓ Account found: {emailCheckResult.user.name}
                      </p>
                      <p className="text-xs text-blue-500 mt-0.5">
                        Current role:{" "}
                        <span className="capitalize font-medium">
                          {emailCheckResult.user.role}
                        </span>
                        . Clicking "Promote to Admin" will upgrade this account.
                      </p>
                    </div>
                  )}
                  {emailCheckResult?.exists === false && (
                    <div className="mt-2 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
                      <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">
                        No account found with this email
                      </p>
                      <p className="text-xs text-amber-500 mt-0.5">
                        Fill in the name and password below to create a new
                        admin account.
                      </p>
                    </div>
                  )}
                </div>

                {/* Name — hidden if existing user found */}
                {!emailCheckResult?.exists && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Full Name {emailCheckResult?.exists === false && "*"}
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, name: e.target.value }))
                      }
                      required={emailCheckResult?.exists === false}
                      className="input-field"
                      placeholder="Admin's full name"
                    />
                  </div>
                )}

                {/* Password — hidden if existing user found */}
                {!emailCheckResult?.exists && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Password {emailCheckResult?.exists === false && "*"}
                    </label>
                    <input
                      type="password"
                      value={form.password}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, password: e.target.value }))
                      }
                      required={emailCheckResult?.exists === false}
                      className="input-field"
                      placeholder="Min 6 characters"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={saving || checkingEmail || !form.email}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  <Shield className="w-4 h-4" />
                  {saving
                    ? "Processing…"
                    : emailCheckResult?.exists
                      ? "Promote to Admin"
                      : "Create Admin Account"}
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Filters ── */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search users…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9 py-2 text-sm"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="input-field py-2 text-sm w-40"
        >
          <option value="">All roles</option>
          <option value="customer">Customer</option>
          <option value="admin">Admin</option>
          <option value="superadmin">Super Admin</option>
        </select>
      </div>

      {/* ── Users Table ── */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              {["User", "Role", "Status", "Joined", "Actions"].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <tr
                      key={i}
                      className="border-b border-gray-100 dark:border-gray-700"
                    >
                      {Array(5)
                        .fill(0)
                        .map((_, j) => (
                          <td key={j} className="px-4 py-3">
                            <div className="skeleton h-5 w-24 rounded" />
                          </td>
                        ))}
                    </tr>
                  ))
              : users.map((u) => (
                  <tr
                    key={u._id}
                    className="border-b border-gray-100 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-750"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center font-bold text-indigo-600 dark:text-indigo-400 text-sm flex-shrink-0">
                          {u.name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {u.name}
                          </p>
                          <p className="text-xs text-gray-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {u.role === "superadmin" ? (
                        <span
                          className={`text-xs px-2.5 py-1 rounded-full font-medium capitalize ${ROLE_COLORS[u.role]}`}
                        >
                          {u.role}
                        </span>
                      ) : (
                        <select
                          value={u.role}
                          onChange={(e) => changeRole(u._id, e.target.value)}
                          className={`text-xs px-2 py-1 rounded-full font-medium border-0 cursor-pointer ${ROLE_COLORS[u.role]}`}
                        >
                          <option value="customer">Customer</option>
                          <option value="admin">Admin</option>
                        </select>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                          u.isActive
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                        }`}
                      >
                        {u.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      {u.role !== "superadmin" && (
                        <div className="flex items-center gap-1">
                          {/* Toggle active/inactive */}
                          <button
                            onClick={() => toggle(u._id)}
                            title={u.isActive ? "Deactivate" : "Activate"}
                            className={`p-1.5 rounded-lg transition-colors ${
                              u.isActive
                                ? "text-gray-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                                : "text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20"
                            }`}
                          >
                            {u.isActive ? (
                              <UserX className="w-4 h-4" />
                            ) : (
                              <UserCheck className="w-4 h-4" />
                            )}
                          </button>
                          {/* Delete */}
                          <button
                            onClick={() => deleteUser(u._id, u.name)}
                            title="Delete user"
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>

        {!loading && users.length === 0 && (
          <div className="text-center py-12">
            <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No users found</p>
          </div>
        )}
      </div>
    </div>
  );
}
