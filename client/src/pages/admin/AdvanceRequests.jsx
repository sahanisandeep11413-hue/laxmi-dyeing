
import { useEffect, useState } from "react";
import { Check, X, Clock, IndianRupee, RefreshCw } from "lucide-react";
import API from "../../api/axios";

const AdvanceRequests = () => {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState("");

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/advance/all");

      setRequests(response.data.advances || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load advance requests"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleReview = async (id, status) => {
    const action = status === "approved" ? "approve" : "reject";

    if (!window.confirm(`Are you sure you want to ${action} this request?`)) {
      return;
    }

    try {
      setProcessingId(id);

      await API.patch(`/advance/${id}/review`, { status });

      await fetchRequests();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to update request"
      );
    } finally {
      setProcessingId(null);
    }
  };

  const filteredRequests =
    filter === "all"
      ? requests
      : requests.filter((request) => request.status === filter);

  const getStatusStyle = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  const pendingCount = requests.filter(
    (request) => request.status === "pending"
  ).length;

  const approvedCount = requests.filter(
    (request) => request.status === "approved"
  ).length;

  const rejectedCount = requests.filter(
    (request) => request.status === "rejected"
  ).length;

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <RefreshCw className="animate-spin text-blue-600" size={28} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Advance Requests
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage employee advance salary requests
          </p>
        </div>

        <button
          onClick={fetchRequests}
          className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Pending Requests</p>
            <Clock className="text-yellow-600" />
          </div>
          <h2 className="mt-3 text-2xl font-bold">{pendingCount}</h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Approved Requests</p>
            <Check className="text-green-600" />
          </div>
          <h2 className="mt-3 text-2xl font-bold">{approvedCount}</h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Rejected Requests</p>
            <X className="text-red-600" />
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
                : "border bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-4">Employee</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Reason</th>
                <th className="px-5 py-4">Month / Year</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-10 text-center text-gray-500"
                  >
                    No advance requests found.
                  </td>
                </tr>
              ) : (
                filteredRequests.map((request) => (
                  <tr key={request._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {request.employee?.name || "Unknown"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {request.employee?.email || ""}
                      </p>
                    </td>

                    <td className="px-5 py-4 font-semibold">
                      <span className="flex items-center">
                        <IndianRupee size={14} />
                        {request.amount?.toLocaleString("en-IN")}
                      </span>
                    </td>

                    <td className="max-w-xs px-5 py-4 text-gray-600">
                      {request.reason}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {request.month} / {request.year}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                          request.status
                        )}`}
                      >
                        {request.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {request.status === "pending" ? (
                        <div className="flex gap-2">
                          <button
                            disabled={processingId === request._id}
                            onClick={() =>
                              handleReview(request._id, "approved")
                            }
                            className="rounded-lg bg-green-600 p-2 text-white hover:bg-green-700 disabled:opacity-50"
                            title="Approve"
                          >
                            <Check size={16} />
                          </button>

                          <button
                            disabled={processingId === request._id}
                            onClick={() =>
                              handleReview(request._id, "rejected")
                            }
                            className="rounded-lg bg-red-600 p-2 text-white hover:bg-red-700 disabled:opacity-50"
                            title="Reject"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">
                          Reviewed
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdvanceRequests;
