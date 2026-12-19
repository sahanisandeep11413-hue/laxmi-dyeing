
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  IndianRupee,
  Send,
  CalendarDays,
  FileText,
  RefreshCw,
} from "lucide-react";
import API from "../../api/axios";

function MyAdvance() {
  const currentDate = new Date();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    amount: "",
    reason: "",
    month: currentDate.getMonth() + 1,
    year: currentDate.getFullYear(),
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (Number(formData.amount) <= 0) {
      setError("Please enter a valid advance amount.");
      return;
    }

    if (!formData.reason.trim()) {
      setError("Please enter a reason for your advance request.");
      return;
    }

    try {
      setLoading(true);

      await API.post("/advance/request", {
        amount: Number(formData.amount),
        reason: formData.reason.trim(),
        month: Number(formData.month),
        year: Number(formData.year),
      });

      setSuccess("Advance request submitted successfully!");

      setFormData({
        amount: "",
        reason: "",
        month: currentDate.getMonth() + 1,
        year: currentDate.getFullYear(),
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit advance request."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Request Advance Salary
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Submit a request for advance salary to the admin.
        </p>
      </div>

      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-lg bg-blue-100 p-3 text-blue-600">
            <IndianRupee size={24} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-800">
              Advance Request Form
            </h2>
            <p className="text-sm text-slate-500">
              Fill in the details below
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Advance Amount (₹)
            </label>

            <div className="relative">
              <IndianRupee
                size={18}
                className="absolute left-3 top-3 text-slate-400"
              />

              <input
                type="number"
                name="amount"
                min="1"
                step="1"
                required
                value={formData.amount}
                onChange={handleChange}
                placeholder="Enter advance amount"
                className="w-full rounded-lg border py-3 pl-10 pr-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Reason
            </label>

            <div className="relative">
              <FileText
                size={18}
                className="absolute left-3 top-3 text-slate-400"
              />

              <textarea
                name="reason"
                required
                rows="4"
                value={formData.reason}
                onChange={handleChange}
                placeholder="Explain why you need an advance..."
                className="w-full rounded-lg border py-3 pl-10 pr-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                <CalendarDays size={15} className="mr-1 inline" />
                Month
              </label>

              <select
                name="month"
                value={formData.month}
                onChange={handleChange}
                className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {new Date(2000, i).toLocaleString("en-IN", {
                      month: "long",
                    })}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Year
              </label>

              <select
                name="year"
                value={formData.year}
                onChange={handleChange}
                className="w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
              >
                {[2025, 2026, 2027, 2028].map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw size={18} className="animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send size={18} />
                Submit Advance Request
              </>
            )}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-slate-500">
          Your request will be sent to the admin for approval.
        </p>
      </div>

      <button
        onClick={() => navigate("/employee/advance-history")}
        className="text-sm font-semibold text-blue-600 hover:underline"
      >
        View My Advance History →
      </button>
    </div>
  );
}

export default MyAdvance;
