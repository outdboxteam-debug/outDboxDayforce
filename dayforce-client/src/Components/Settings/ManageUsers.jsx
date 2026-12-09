import React, { useEffect, useState } from "react";
import { FaSearch, FaUserShield, FaUserSlash, FaUserCheck, FaUser } from "react-icons/fa";
import { toast } from "react-hot-toast";
import { GetAllUsers, updateUserRoleAdmin, updateUserStatusAdmin } from "../../Api/User";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const currentUser = JSON.parse(window.localStorage.getItem("userData") || "{}");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await GetAllUsers();
      setUsers(res?.users || []);
    } catch (err) {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleRole = async (u) => {
    const nextAdmin = !u.isAdmin;
    const actionLabel = nextAdmin ? "Make Admin" : "Remove Admin";
    if (!window.confirm(`${actionLabel} for ${u.userName || u.email}?`)) return;
    try {
      const res = await updateUserRoleAdmin(u.id, nextAdmin);
      toast.success(res?.message || "Role updated");
      fetchUsers();
    } catch (err) {
      toast.error(err?.response?.data?.error || "Failed to update role");
    }
  };

  const handleToggleStatus = async (u) => {
    const nextDisabled = !u.isDisabled;
    const actionLabel = nextDisabled ? "Disable" : "Enable";
    if (!window.confirm(`${actionLabel} account for ${u.userName || u.email}?`)) return;
    try {
      const res = await updateUserStatusAdmin(u.id, nextDisabled);
      toast.success(res?.message || "Status updated");
      fetchUsers();
    } catch (err) {
      toast.error(err?.response?.data?.error || "Failed to update status");
    }
  };

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (u.userName || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#91acae] text-sm" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name or email..."
            className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm border"
          />
        </div>
        <span className="text-xs text-[#adc2c4]">
          Showing {filtered.length} of {users.length} users
        </span>
      </div>

      {loading ? (
        <p className="text-sm text-[#adc2c4] py-6">Loading users...</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#2b5b60]">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr className="text-xs uppercase">
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filtered.map((u) => {
                const isSelf = String(u.id) === String(currentUser?.id);
                return (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-semibold text-white">
                      {u.userName || "User"} {isSelf && <span className="text-xs text-[#e8dc79]">(You)</span>}
                    </td>
                    <td className="px-4 py-3 text-[#d7e5e5]">{u.email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          u.isAdmin
                            ? "bg-amber-950/50 text-[#e8dc79] border border-amber-700/40"
                            : "bg-[#032d33] text-[#d7e5e5] border border-[#2b5b60]"
                        }`}
                      >
                        {u.isAdmin ? <FaUserShield className="text-[10px]" /> : <FaUser className="text-[10px]" />}
                        {u.isAdmin ? "Admin" : "Employee"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          u.isDisabled
                            ? "bg-red-950/50 text-red-300 border border-red-700/40"
                            : "bg-green-950/50 text-green-300 border border-green-700/40"
                        }`}
                      >
                        {u.isDisabled ? "Disabled" : "Active"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => handleToggleRole(u)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#032d33] border border-[#2b5b60] text-[#e8dc79] hover:bg-[#04383f] disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          {u.isAdmin ? "Remove Admin" : "Make Admin"}
                        </button>
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => handleToggleStatus(u)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border disabled:opacity-40 disabled:cursor-not-allowed ${
                            u.isDisabled
                              ? "bg-green-950/50 border-green-700/50 text-green-300 hover:bg-green-900/50"
                              : "bg-red-950/50 border-red-700/50 text-red-300 hover:bg-red-900/50"
                          }`}
                        >
                          {u.isDisabled ? <FaUserCheck className="text-[10px]" /> : <FaUserSlash className="text-[10px]" />}
                          {u.isDisabled ? "Enable" : "Disable"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-[#adc2c4]">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
