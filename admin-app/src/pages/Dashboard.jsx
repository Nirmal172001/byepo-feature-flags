import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Dashboard() {
  const [flags, setFlags] = useState([]);
  const [flagKey, setFlagKey] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchFlags = async () => {
    try {
      const res = await api.get("/flags");
      setFlags(res.data.flags);
    } catch (err) {
      setError("Failed to fetch flags.");
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
    } else {
      fetchFlags();
    }
  }, []);

  const handleCreateFlag = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await api.post("/flags", { flag_key: flagKey, is_enabled: false });
      setSuccess(`Flag "${flagKey}" created successfully!`);
      setFlagKey("");
      fetchFlags();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create flag.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (flag) => {
    try {
      await api.patch(`/flags/${flag.id}`, { is_enabled: !flag.is_enabled });
      fetchFlags();
    } catch (err) {
      setError("Failed to update flag.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/flags/${id}`);
      setSuccess("Flag deleted successfully!");
      fetchFlags();
    } catch (err) {
      setError("Failed to delete flag.");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-lg font-bold text-gray-800">Byepo Technologies</h1>
          <p className="text-xs text-gray-500">Organisation Admin Dashboard</p>
        </div>
        <button
          onClick={handleLogout}
          className="text-sm text-red-500 hover:text-red-700 font-medium"
        >
          Logout
        </button>
      </nav>

      <div className="max-w-3xl mx-auto py-8 px-4">
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Create Feature Flag</h2>

          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded mb-4 text-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-50 text-green-600 px-4 py-3 rounded mb-4 text-sm">
              {success}
            </div>
          )}

          <form onSubmit={handleCreateFlag} className="flex gap-3">
            <input
              type="text"
              value={flagKey}
              onChange={(e) => setFlagKey(e.target.value)}
              required
              placeholder="e.g. dark_mode, new_checkout"
              className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create"}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Feature Flags ({flags.length})
          </h2>

          {flags.length === 0 ? (
            <p className="text-gray-400 text-sm">No flags yet. Create one above!</p>
          ) : (
            <div className="flex flex-col gap-3">
              {flags.map((flag) => (
                <div
                  key={flag.id}
                  className="flex justify-between items-center border border-gray-100 rounded px-4 py-3"
                >
                  <div>
                    <p className="font-medium text-gray-800">{flag.flag_key}</p>
                    <p className="text-xs text-gray-400">ID: {flag.id}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleToggle(flag)}
                      className={`text-xs px-3 py-1 rounded font-medium transition ${
                        flag.is_enabled
                          ? "bg-green-100 text-green-700 hover:bg-green-200"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {flag.is_enabled ? "Enabled" : "Disabled"}
                    </button>
                    <button
                      onClick={() => handleDelete(flag.id)}
                      className="text-xs px-3 py-1 rounded font-medium bg-red-50 text-red-600 hover:bg-red-100 transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}