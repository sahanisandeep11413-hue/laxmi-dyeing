
import { useEffect, useState } from "react";
import {
  IndianRupee,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  CalendarDays,
} from "lucide-react";
import API from "../../api/axios";

function AdvanceHistory() {
  const [advances, setAdvances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/advance/my-history");
      setAdvances(response.data.advances || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load advance history"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const filteredAdvances =
    filter === "all"
      ? advances
      : advances.filter((advance) => advance.status === filter);

  const pendingCount = advances.filter(
    (advance) => advance.status === "pending"
  ).length;

  const approvedCount = advances.filter(
    (advance) => advance.status === "approved"
  ).length;

  const rejectedCount = advances.filter(
    (advance) => advance.status === "rejected"
  ).length;

  const getStatusDetails = (status) => {
    switch (status) {
      case "approved":
        return {
          style: "bg-green-100 text-green-700",
          icon: CheckCircle,
        };
      case "rejected":
        return {
          style: "bg-red-100 text-red-700",
          icon: XCircle,
        };
      default:
        return {
          style: "bg-yellow-100 text-yellow-700",
          icon: Clock,
        };
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <RefreshCw
          className="animate-spin text-blue-600"
          size={30}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Advance History
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View all your submitted advance salary requests
          </p>
        </div>

        <button
          onClick={fetchHistory}
          className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Pending</p>
            <Clock className="text-yellow-600" />
          </div>
          <h2 className="mt-3 text-2xl font-bold">{pendingCount}</h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Approved</p>
            <CheckCircle className="text-green-600" />
          </div>
          <h2 className="mt-3 text-2xl font-bold">{approvedCount}</h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Rejected</p>
            <XCircle className="text-red-600" />
          </div>
          <h2 className="mt-3 text-2xl font-bold">{rejectedCount}</h2>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", "pending", "approved", "rejected"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
              filter === status
                ? "bg-blue-600 text-white"
                : "border bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b p-5">
          <CalendarDays className="text-blue-600" size={20} />
          <h2 className="font-semibold text-slate-800">
            My Requests
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Reason</th>
                <th className="px-5 py-4">Month / Year</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Reviewed On</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredAdvances.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    No advance requests found.
                  </td>
                </tr>
              ) : (
                filteredAdvances.map((advance) => {
                  const statusDetails = getStatusDetails(
                    advance.status
                  );
                  const StatusIcon = statusDetails.icon;

                  return (
                    <tr key={advance._id} className="hover:bg-slate-50">
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        <span className="flex items-center">
                          <IndianRupee size={14} />
                          {Number(advance.amount || 0).toLocaleString(
                            "en-IN"
                          )}
                        </span>
                      </td>

                      <td className="max-w-xs px-5 py-4 text-slate-600">
                        {advance.reason}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {advance.month} / {advance.year}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusDetails.style}`}
                        >
                          <StatusIcon size={13} />
                          {advance.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {advance.reviewedAt
                          ? new Date(
                              advance.reviewedAt
                            ).toLocaleDateString("en-IN")
                          : "Not reviewed"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdvanceHistory;
