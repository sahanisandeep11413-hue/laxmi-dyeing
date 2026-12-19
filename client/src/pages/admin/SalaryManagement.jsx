
import { useEffect, useState } from "react";
import API from "../../api/axios";

import {
    Wallet,
    CheckCircle,
    Clock,
    RefreshCw,
    Plus,
    IndianRupee
} from "lucide-react";

const SalaryManagement = () => {
    const today = new Date();

    const [month, setMonth] = useState(today.getMonth() + 1);
    const [year, setYear] = useState(today.getFullYear());

    const [salaries, setSalaries] = useState([]);
    const [loading, setLoading] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const months = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ];

    const years = [2025, 2026, 2027, 2028, 2029, 2030];

    // Fetch salaries for selected month and year
    const fetchSalaries = async () => {
        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const response = await API.get("/salary/all", {
                params: {
                    month: Number(month),
                    year: Number(year)
                }
            });

            setSalaries(response.data.salaries || []);

        } catch (err) {
            console.error("Fetch Salary Error:", err);

            setSalaries([]);

            setError(
                err.response?.data?.message ||
                "Unable to fetch salary records"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSalaries();
    }, [month, year]);

    // Generate monthly salary
    const handleGenerateSalary = async () => {
        try {
            setGenerating(true);
            setError("");
            setSuccess("");

            const response = await API.post("/salary/generate", {
                month: Number(month),
                year: Number(year)
            });

            setSuccess(
                response.data.message ||
                "Salary generated successfully"
            );

            await fetchSalaries();

        } catch (err) {
            console.error("Generate Salary Error:", err);

            setError(
                err.response?.data?.message ||
                "Salary generation failed"
            );
        } finally {
            setGenerating(false);
        }
    };

    // Mark salary as paid
    const handlePaySalary = async (salaryId) => {
        try {
            setUpdatingId(salaryId);
            setError("");
            setSuccess("");

            const response = await API.patch(
                `/salary/${salaryId}/pay`
            );

            setSuccess(
                response.data.message ||
                "Salary marked as paid"
            );

            await fetchSalaries();

        } catch (err) {
            console.error("Pay Salary Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update salary payment"
            );
        } finally {
            setUpdatingId(null);
        }
    };

    // Salary statistics
    const totalSalary = salaries.reduce(
        (total, salary) => total + Number(salary.netSalary || 0),
        0
    );

    const paidSalary = salaries
        .filter((salary) => salary.paymentStatus === "paid")
        .reduce(
            (total, salary) => total + Number(salary.netSalary || 0),
            0
        );

    const unpaidSalary = salaries
        .filter((salary) => salary.paymentStatus !== "paid")
        .reduce(
            (total, salary) => total + Number(salary.netSalary || 0),
            0
        );

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(amount || 0);

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Salary Management
                    </h1>

                    <p className="text-slate-500">
                        Manage employee monthly salaries and payments
                    </p>
                </div>

                <button
                    onClick={handleGenerateSalary}
                    disabled={generating || loading}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    <Plus size={20} />

                    {generating ? "Generating..." : "Generate Salary"}
                </button>

            </div>

            {/* Messages */}
            {error && (
                <div className="rounded-xl bg-red-50 p-4 text-red-600">
                    {error}
                </div>
            )}

            {success && (
                <div className="rounded-xl bg-green-50 p-4 text-green-700">
                    {success}
                </div>
            )}

            {/* Month and Year Filter */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

                <div className="flex flex-wrap items-end gap-4">

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-600">
                            Select Month
                        </label>

                        <select
                            value={month}
                            onChange={(e) =>
                                setMonth(Number(e.target.value))
                            }
                            className="rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                        >
                            {months.map((item, index) => (
                                <option key={item} value={index + 1}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-600">
                            Select Year
                        </label>

                        <select
                            value={year}
                            onChange={(e) =>
                                setYear(Number(e.target.value))
                            }
                            className="rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                        >
                            {years.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button
                        onClick={fetchSalaries}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-lg border border-slate-300 px-5 py-3 hover:bg-slate-100 disabled:opacity-50"
                    >
                        <RefreshCw size={18} />
                        Refresh
                    </button>

                </div>

            </div>

            {/* Salary Statistics */}
            <div className="grid gap-5 md:grid-cols-3">

                <div className="rounded-xl border bg-white p-6 shadow-sm">
                    <Wallet className="mb-4 text-blue-600" size={30} />

                    <p className="text-slate-500">
                        Total Salary
                    </p>

                    <h2 className="mt-2 text-2xl font-bold">
                        {formatCurrency(totalSalary)}
                    </h2>
                </div>

                <div className="rounded-xl border bg-white p-6 shadow-sm">
                    <CheckCircle className="mb-4 text-green-600" size={30} />

                    <p className="text-slate-500">
                        Paid Salary
                    </p>

                    <h2 className="mt-2 text-2xl font-bold">
                        {formatCurrency(paidSalary)}
                    </h2>
                </div>

                <div className="rounded-xl border bg-white p-6 shadow-sm">
                    <Clock className="mb-4 text-amber-600" size={30} />

                    <p className="text-slate-500">
                        Unpaid Salary
                    </p>

                    <h2 className="mt-2 text-2xl font-bold">
                        {formatCurrency(unpaidSalary)}
                    </h2>
                </div>

            </div>

            {/* Salary Records */}
            <div className="rounded-xl bg-white p-6 shadow-sm">

                <div className="mb-5">
                    <h2 className="text-xl font-semibold text-slate-800">
                        Employee Salary Records
                    </h2>

                    <p className="mt-1 text-slate-500">
                        Showing {salaries.length} records for {month}/{year}
                    </p>
                </div>

                {loading ? (
                    <div className="py-10 text-center text-slate-500">
                        Loading salary records...
                    </div>
                ) : (
                    <div className="overflow-x-auto">

                        <table className="w-full text-left">

                            <thead className="bg-slate-50 text-sm text-slate-600">
                                <tr>
                                    <th className="p-3">Employee</th>
                                    <th className="p-3">Basic Salary</th>
                                    <th className="p-3">Advance</th>
                                    <th className="p-3">Net Salary</th>
                                    <th className="p-3">Status</th>
                                    <th className="p-3">Action</th>
                                </tr>
                            </thead>

                            <tbody>

                                {salaries.map((salary) => (

                                    <tr
                                        key={salary._id}
                                        className="border-b border-slate-100"
                                    >

                                        <td className="p-3">
                                            <p className="font-medium text-slate-800">
                                                {salary.employee?.name || "Employee"}
                                            </p>

                                            <p className="text-sm text-slate-500">
                                                {salary.employee?.email || "-"}
                                            </p>
                                        </td>

                                        <td className="p-3">
                                            {formatCurrency(salary.basicSalary)}
                                        </td>

                                        <td className="p-3">
                                            {formatCurrency(salary.approvedAdvance)}
                                        </td>

                                        <td className="p-3 font-semibold">
                                            {formatCurrency(salary.netSalary)}
                                        </td>

                                        <td className="p-3">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                    salary.paymentStatus === "paid"
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-amber-100 text-amber-700"
                                                }`}
                                            >
                                                {salary.paymentStatus === "paid"
                                                    ? "Paid"
                                                    : "Pending"}
                                            </span>
                                        </td>

                                        <td className="p-3">
                                            {salary.paymentStatus === "paid" ? (
                                                <span className="font-medium text-green-600">
                                                    Completed
                                                </span>
                                            ) : (
                                                <button
                                                    onClick={() =>
                                                        handlePaySalary(salary._id)
                                                    }
                                                    disabled={
                                                        updatingId === salary._id
                                                    }
                                                    className="rounded-lg bg-green-600 px-3 py-2 text-sm text-white hover:bg-green-700 disabled:opacity-50"
                                                >
                                                    {updatingId === salary._id
                                                        ? "Updating..."
                                                        : "Mark as Paid"}
                                                </button>
                                            )}
                                        </td>

                                    </tr>

                                ))}

                                {salaries.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan="6"
                                            className="p-8 text-center text-slate-500"
                                        >
                                            No salary records found for this month.
                                        </td>
                                    </tr>
                                )}

                            </tbody>

                        </table>

                    </div>
                )}

            </div>

        </div>
    );
};

export default SalaryManagement;
