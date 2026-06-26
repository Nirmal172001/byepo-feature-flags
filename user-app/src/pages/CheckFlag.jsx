    import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function CheckFlag() {
  const [flagKey, setFlagKey] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/");
    }
  }, []);

  const handleCheck = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);

    try {
      const res = await api.post("/flags/check", { flag_key: flagKey });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to check flag.");
    } finally {
      setLoading(false);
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
          <p className="text-xs text-gray-500">Feature Flag Checker</p>
        </div>
        <button
          onClick={handleLogout}
          className="text-sm text-red-500 hover:text-red-700 font-medium"
        >
          Logout
        </button>
      </nav>

      <div className="max-w-lg mx-auto py-12 px-4">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-2">
            Check Feature Flag
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            Enter a feature flag key to check if it is enabled for your organisation.
          </p>

          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded mb-4 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleCheck} className="flex flex-col gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Feature Flag Key
              </label>
              <input
                type="text"
                value={flagKey}
                onChange={(e) => setFlagKey(e.target.value)}
                required
                placeholder="e.g. dark_mode"
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white py-2 rounded font-medium hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? "Checking..." : "Check Flag"}
            </button>
          </form>

          {result && (
            <div
              className={`mt-6 p-4 rounded-lg text-center ${
                result.is_enabled
                  ? "bg-green-50 border border-green-200"
                  : "bg-red-50 border border-red-200"
              }`}
            >
              <p className="text-2xl mb-2">
                {result.is_enabled ? "✅" : "❌"}
              </p>
              <p
                className={`font-semibold text-lg ${
                  result.is_enabled ? "text-green-700" : "text-red-700"
                }`}
              >
                {result.is_enabled ? "Feature Enabled" : "Feature Disabled"}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {result.message}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}