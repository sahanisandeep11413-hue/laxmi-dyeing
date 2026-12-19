
import { useEffect, useState } from "react";

import {
    Users,
    IndianRupee,
    Wallet,
    TrendingUp,
    RefreshCw,
    CheckCircle,
    Clock
} from "lucide-react";

import API from "../../api/axios";

const AdminDashboard = () => {
    const currentDate = new Date();

    const [month, setMonth] = useState(currentDate.getMonth() + 1);
    const [year, setYear] = useState(currentDate.getFullYear());

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/salary/dashboard", {
                params: { month, year }
            });

            console.log("ADMIN DASHBOARD:", response.data);

            setDashboard(response.data);

        } catch (err) {
            console.error("Dashboard Error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load dashboard"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, [month, year]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        }).format(Number(amount || 0));
    };

    if (loading && !dashboard) {
        return (
            <div className="p-10 text-center text-slate-500">
                Loading dashboard...
            </div>
        );
    }

    if (error && !dashboard) {
        return (
            <div className="rounded-xl bg-white p-6">
                <p className="text-red-600">{error}</p>

                <button
                    onClick={fetchDashboard}
                    className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white"
                >
                    Retry
                </button>
            </div>
        );
    }

    const stats = [
        {
            title: "Total Employees",
            value: dashboard?.employees?.total ?? 0,
            icon: Users,
            color: "bg-blue-100 text-blue-600"
        },
        {
            title: "Active Employees",
            value: dashboard?.employees?.active ?? 0,
            icon: TrendingUp,
            color: "bg-green-100 text-green-600"
        },
        {
            title: "Pending Advances",
            value: dashboard?.advances?.pendingRequests ?? 0,
            icon: Wallet,
            color: "bg-orange-100 text-orange-600"
        },
        {
            title: "Total Monthly Salary",
            value: formatCurrency(
                dashboard?.salaries?.totalMonthlySalary
            ),
            icon: IndianRupee,
            color: "bg-purple-100 text-purple-600"
        }
    ];

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Admin Dashboard
                    </h1>

                    <p className="mt-2 text-slate-500">
                        Welcome to Laxmi Dying Employee Management System
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <select
                        value={month}
                        onChange={(e) => setMonth(Number(e.target.value))}
                        className="rounded-lg border bg-white px-3 py-2"
                    >
                        {Array.from({ length: 12 }, (_, i) => (
                            <option key={i + 1} value={i + 1}>
                                {new Date(2026, i).toLocaleString("en-IN", {
                                    month: "long"
                                })}
                            </option>
                        ))}
                    </select>

                    <select
                        value={year}
                        onChange={(e) => setYear(Number(e.target.value))}
                        className="rounded-lg border bg-white px-3 py-2"
                    >
                        {[2025, 2026, 2027, 2028, 2029, 2030].map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>

                    <button
                        onClick={fetchDashboard}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>
            </div>

            {error && (
                <div className="rounded-lg bg-red-50 p-3 text-red-600">
                    {error}
                </div>
            )}

            {/* Main Statistics */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">

                {stats.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.title}
                            className="flex items-center justify-between rounded-xl bg-white p-6 shadow-sm"
                        >
                            <div>
                                <p className="text-sm text-slate-500">
                                    {item.title}
                                </p>

                                <h2 className="mt-2 text-2xl font-bold text-slate-800">
                                    {item.value}
                                </h2>
                            </div>

                            <div className={`rounded-xl p-4 ${item.color}`}>
                                <Icon size={25} />
                            </div>
                        </div>
                    );
                })}

            </div>

            {/* Generated Salary Details */}
            <div className="rounded-xl bg-white p-6 shadow-sm">

                <div className="mb-5">
                    <h2 className="text-lg font-bold text-slate-800">
                        Generated Salary Summary
                    </h2>

                    <p className="text-sm text-slate-500">
                        {month}/{year}
                    </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-3">

                    <div>
                        <p className="text-sm text-slate-500">
                            Generated Salary
                        </p>
                        <h3 className="mt-2 text-xl font-bold">
                            {formatCurrency(
                                dashboard?.salaries?.totalSalary
                            )}
                        </h3>
                    </div>

                    <div>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                            <CheckCircle size={16} />
                            Paid Salary
                        </div>

                        <h3 className="mt-2 text-xl font-bold text-green-600">
                            {formatCurrency(
                                dashboard?.salaries?.paidSalary
                            )}
                        </h3>
                    </div>

                    <div>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                            <Clock size={16} />
                            Unpaid Salary
                        </div>

                        <h3 className="mt-2 text-xl font-bold text-orange-600">
                            {formatCurrency(
                                dashboard?.salaries?.unpaidSalary
                            )}
                        </h3>
                    </div>

                </div>

                <div className="mt-5 border-t pt-4 text-sm text-slate-500">
                    Generated for {dashboard?.salaries?.generatedEmployees ?? 0} employees
                </div>

            </div>

        </div>
    );
};

export default AdminDashboard;
