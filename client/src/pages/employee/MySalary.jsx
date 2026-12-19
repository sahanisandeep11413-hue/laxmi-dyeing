
import { useCallback, useEffect, useState } from "react";
import {
  Wallet,
  IndianRupee,
  CheckCircle,
  Clock,
  RefreshCw,
} from "lucide-react";
import API from "../../api/axios";

function MySalary() {
  const [salaries, setSalaries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSalaries = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

     const response = await API.get("/salary/my");

const data = response.data;

const salaryRecords = Array.isArray(data.salaries)
    ? data.salaries
    : data.salary
        ? [data.salary]
        : [];

setSalaries(salaryRecords);

      if (!salaryRecords) {
        throw new Error("Unexpected salary response");
      }

//      setSalaries(salaryRecords);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load salary history"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSalaries();

    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") {
        fetchSalaries();
      }
    };

    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [fetchSalaries]);

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const totalPaid = salaries
    .filter((salary) => salary.paymentStatus === "paid")
    .reduce((total, salary) => total + Number(salary.netSalary || 0), 0);

  const totalPending = salaries
    .filter((salary) => salary.paymentStatus === "pending")
    .reduce((total, salary) => total + Number(salary.netSalary || 0), 0);

  const sortedSalaries = [...salaries].sort(
    (a, b) =>
      Number(b.year) - Number(a.year) ||
      Number(b.month) - Number(a.month)
  );

  const getMonthName = (month) =>
    new Date(2000, Number(month) - 1).toLocaleString("en-IN", {
      month: "long",
    });

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <RefreshCw className="animate-spin text-blue-600" size={30} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            My Salary
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View your monthly salary and payment history
          </p>
        </div>

        <button
          onClick={fetchSalaries}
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

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Paid Salary</p>
            <CheckCircle className="text-green-600" />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-slate-800">
            {formatCurrency(totalPaid)}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Pending Salary</p>
            <Clock className="text-yellow-600" />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-slate-800">
            {formatCurrency(totalPending)}
          </h2>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b p-5">
          <Wallet className="text-blue-600" size={20} />
          <h2 className="font-semibold text-slate-800">
            Salary History
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-5 py-4">Month / Year</th>
                <th className="px-5 py-4">Basic Salary</th>
                <th className="px-5 py-4">Advance Deduction</th>
                <th className="px-5 py-4">Net Salary</th>
                <th className="px-5 py-4">Payment Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {sortedSalaries.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    No salary records available yet.
                  </td>
                </tr>
              ) : (
                sortedSalaries.map((salary) => (
                  <tr key={salary._id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {getMonthName(salary.month)} {salary.year}
                    </td>

                    <td className="px-5 py-4">
                      <span className="flex items-center">
                        <IndianRupee size={14} />
                        {Number(salary.basicSalary || 0).toLocaleString("en-IN")}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {formatCurrency(salary.approvedAdvance)}
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {formatCurrency(salary.netSalary)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          salary.paymentStatus === "paid"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {salary.paymentStatus === "paid" ? (
                          <CheckCircle size={13} />
                        ) : (
                          <Clock size={13} />
                        )}
                        {salary.paymentStatus}
                      </span>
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
}

export default MySalary;
