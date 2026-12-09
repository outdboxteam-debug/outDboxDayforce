import React, { useEffect, useState } from "react";
import { FaCalendarAlt, FaPlus, FaPen, FaTrash } from "react-icons/fa";
import { toast } from "react-hot-toast";
import {
  get_all_holiday,
  addHoliday,
  updateHoliday,
  deleteHoliday,
} from "../../Api/HolidaysApi";

const HolidayCalendarCard = ({ role }) => {
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingTarget, setEditingTarget] = useState(null);
  const [form, setForm] = useState({ name: "", date: "", type: "Mandatory" });

  const isAdmin = role === "Admin";

  const fetchHolidays = async () => {
    setLoading(true);
    try {
      const res = await get_all_holiday();
      const list = res?.data?.[0]?.holidays || [];
      setHolidays(list);
    } catch (err) {
      console.error("Failed to load holidays:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHolidays();
  }, []);

  const openAddModal = () => {
    setEditingTarget(null);
    setForm({ name: "", date: "", type: "Mandatory" });
    setShowModal(true);
  };

  const openEditModal = (holiday) => {
    setEditingTarget({ originalDate: holiday.date, originalName: holiday.name });
    setForm({
      name: holiday.name || "",
      date: (holiday.date || "").slice(0, 10),
      type: holiday.type || "Mandatory",
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.date) {
      toast.error("Holiday name and date are required");
      return;
    }
    try {
      if (editingTarget) {
        await updateHoliday({ ...editingTarget, ...form });
        toast.success("Holiday updated");
      } else {
        await addHoliday(form);
        toast.success("Holiday added");
      }
      setShowModal(false);
      fetchHolidays();
    } catch (err) {
      toast.error(err?.response?.data?.error || "Failed to save holiday");
    }
  };

  const handleDelete = async (holiday) => {
    if (!window.confirm(`Delete "${holiday.name}" (${holiday.date})?`)) return;
    try {
      await deleteHoliday(holiday.date, holiday.name);
      toast.success("Holiday deleted");
      fetchHolidays();
    } catch (err) {
      toast.error(err?.response?.data?.error || "Failed to delete holiday");
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
            <FaCalendarAlt />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              Holiday Calendar ({new Date().getFullYear()})
            </h3>
            <p className="text-xs text-gray-500">
              Mandatory company holidays &amp; optional floating holidays
            </p>
          </div>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-all"
          >
            <FaPlus className="text-xs" />
            <span>Add Holiday</span>
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-gray-400 py-4">Loading holidays...</p>
      ) : holidays.length === 0 ? (
        <p className="text-sm text-gray-400 py-4 text-center">
          No holidays added yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[340px] overflow-y-auto pr-1">
          {holidays.map((holiday, index) => {
            const dateObj = new Date(holiday.date);
            const isPast = dateObj < new Date(new Date().toDateString());
            const isMandatory = (holiday.type || "").toLowerCase() === "mandatory";
            return (
              <div
                key={`${holiday.date}-${holiday.name}-${index}`}
                className={`flex items-center justify-between p-3 rounded-lg border border-gray-200 ${
                  isPast ? "opacity-65" : ""
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex flex-col items-center justify-center w-11 h-11 rounded-lg flex-shrink-0 ${
                      isMandatory
                        ? "bg-red-950/40 text-red-400"
                        : "bg-yellow-950/40 text-yellow-400"
                    }`}
                  >
                    <span className="text-xs font-bold">
                      {isNaN(dateObj.getTime()) ? "--" : dateObj.getDate()}
                    </span>
                    <span className="text-[10px] uppercase">
                      {isNaN(dateObj.getTime())
                        ? ""
                        : dateObj.toLocaleString("default", { month: "short" })}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {holiday.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {isNaN(dateObj.getTime())
                        ? holiday.date
                        : dateObj.toLocaleDateString([], { weekday: "long" })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                  <span
                    className={`text-[10px] px-2 py-1 rounded-full font-medium ${
                      isMandatory
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {holiday.type || "Mandatory"}
                  </span>
                  {isAdmin && (
                    <>
                      <button
                        type="button"
                        onClick={() => openEditModal(holiday)}
                        className="p-1.5 text-blue-400 hover:bg-blue-950/40 rounded"
                        title="Edit Holiday"
                      >
                        <FaPen className="text-xs" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(holiday)}
                        className="p-1.5 text-red-400 hover:bg-red-950/40 rounded"
                        title="Delete Holiday"
                      >
                        <FaTrash className="text-xs" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isAdmin && showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-gray-200 rounded-xl p-6 w-full max-w-md space-y-4"
          >
            <h3 className="text-lg font-bold text-gray-900">
              {editingTarget ? "Edit Holiday" : "Add Holiday"}
            </h3>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Holiday Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Republic Day"
                className="w-full px-3 py-2 border rounded-lg text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Date
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Type
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              >
                <option value="Mandatory">Mandatory</option>
                <option value="Optional">Optional</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border rounded-lg text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold"
              >
                {editingTarget ? "Save Changes" : "Add Holiday"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default HolidayCalendarCard;
