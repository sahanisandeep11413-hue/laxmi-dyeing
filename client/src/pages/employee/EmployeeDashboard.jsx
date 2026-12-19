
import { useEffect, useState } from "react";

import {
    Wallet,
    IndianRupee,
    Clock,
    CheckCircle,
    RefreshCw,
    CalendarDays
} from "lucide-react";

import API from "../../api/axios";

function EmployeeDashboard() {
    const [user, setUser] = useState(null);
    const [salaries, setSalaries] = useState([]);
    const [advances, setAdvances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");



    const formatCurrency = (amount) =>
        `₹${Number(amount || 0).toLocaleString("en-IN")}`;

    // Extract employee information
    const getUserData = (response) => {
        let data = response;

        // Handle nested API responses
        for (let i = 0; i < 4; i++) {
            if (!data || typeof data !== "object") break;

            if (
                data.name ||
                data.email ||
                data.monthlySalary !== undefined
            ) {
                return data;
            }

            data =
                data.user ||
                data.employee ||
                data.userData ||
                data.employeeData ||
                data.profile ||
                data.data ||
                data.result;
        }

        return null;
    };

    // Extract salary records
    const getSalaryData = (response) => {
        if (!response) return [];

        if (Array.isArray(response.salaries)) {
            return response.salaries;
        }

        if (Array.isArray(response.data?.salaries)) {
            return response.data.salaries;
        }

        if (
            response.salary &&
            typeof response.salary === "object"
        ) {
            return [response.salary];
        }

        if (
            response.data?.salary &&
            typeof response.data.salary === "object"
        ) {
            return [response.data.salary];
        }

        if (
            response.data &&
            response.data._id
        ) {
            return [response.data];
        }

        return [];
    };

    // Extract advance records
    const getAdvanceData = (response) => {
        if (!response) return [];

        if (Array.isArray(response.advances)) {
            return response.advances;
        }

        if (Array.isArray(response.requests)) {
            return response.requests;
        }

        if (Array.isArray(response.data?.advances)) {
            return response.data.advances;
        }

        if (Array.isArray(response.data?.requests)) {
            return response.data.requests;
        }

        return [];
    };

    // Fetch dashboard data
    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const currentDate = new Date();

            const month = currentDate.getMonth() + 1;
            const year = currentDate.getFullYear();

            const results = await Promise.allSettled([
                API.get("/users/me"),

                API.get("/salary/my", {
                    params: {
                        month,
                        year
                    }
                }),

                API.get("/advance/my-history")
            ]);

            // Employee profile
            if (results[0].status === "fulfilled") {
                const profileResponse = results[0].value.data;

                const userData = getUserData(profileResponse);

                setUser(userData);

                console.log("EMPLOYEE PROFILE:", profileResponse);
                console.log("EXTRACTED USER:", userData);
            } else {
                setUser(null);

                console.error(
                    "Profile API Error:",
                    results[0].reason?.response?.data ||
                    results[0].reason
                );
            }

            // Employee salary
            if (results[1].status === "fulfilled") {
                const salaryResponse = results[1].value.data;

                const salaryData = getSalaryData(salaryResponse);

                setSalaries(salaryData);

                console.log("EMPLOYEE SALARY:", salaryResponse);
            } else {
                setSalaries([]);

                console.error(
                    "Salary API Error:",
                    results[1].reason?.response?.data ||
                    results[1].reason
                );
            }

            // Employee advances
            if (results[2].status === "fulfilled") {
                const advanceResponse = results[2].value.data;

                const advanceData = getAdvanceData(advanceResponse);

                setAdvances(advanceData);

                console.log("EMPLOYEE ADVANCES:", advanceResponse);
            } else {
                setAdvances([]);

                console.error(
                    "Advance API Error:",
                    results[2].reason?.response?.data ||
                    results[2].reason
                );
            }

            if (
                results.every(
                    (result) => result.status === "rejected"
                )
            ) {
                setError(
                    "Unable to load dashboard. Please try again."
                );
            }

        } catch (err) {
            console.error("Dashboard Error:", err);

            setError(
                "Something went wrong while loading dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    // Latest salary
    const latestSalary = [...salaries].sort((a, b) => {
        return (
            Number(b.year || 0) - Number(a.year || 0) ||
            Number(b.month || 0) - Number(a.month || 0)
        );
    })[0];

    // Advance statistics
    const pendingAdvances = advances.filter(
        (advance) => advance.status === "pending"
    );

    const approvedAdvances = advances.filter(
        (advance) => advance.status === "approved"
    );

    const recentAdvances = [...advances]
        .sort((a, b) => {
            return (
                new Date(b.createdAt || 0) -
                new Date(a.createdAt || 0)
            );
        })
        .slice(0, 3);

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

            {/* Welcome */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Welcome, {user?.name || "Employee"}!
                    </h1>

                    <p className="mt-2 text-slate-500">
                        Here's your employee dashboard.
                    </p>
                </div>

                <button
                    onClick={fetchDashboard}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Employee Information */}
            <div className="rounded-xl bg-white p-5 shadow-sm">
                <h2 className="mb-4 font-semibold text-slate-800">
                    Employee Information
                </h2>

                <div className="grid gap-4 text-sm sm:grid-cols-2">

                    <p>
                        <span className="text-slate-500">Name: </span>
                        <strong>
                            {user?.name || "Not available"}
                        </strong>
                    </p>

                    <p>
                        <span className="text-slate-500">Email: </span>
                        <strong>
                            {user?.email || "Not available"}
                        </strong>
                    </p>

                    <p>
                        <span className="text-slate-500">Department: </span>
                        <strong>
                            {user?.department || "Not available"}
                        </strong>
                    </p>

                    <p>
                        <span className="text-slate-500">
                            Monthly Salary:{" "}
                        </span>

                        <strong>
                            {formatCurrency(user?.monthlySalary)}
                        </strong>
                    </p>

                </div>
            </div>

            {/* Dashboard Cards */}
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

                {/* Monthly Salary */}
                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            Monthly Salary
                        </p>

                        <Wallet className="text-blue-600" />
                    </div>

                    <h2 className="mt-4 text-2xl font-bold text-slate-800">
                        {formatCurrency(
                            latestSalary?.netSalary ??
                            user?.monthlySalary
                        )}
                    </h2>

                    <p className="mt-1 text-xs text-slate-400">
                        Latest net salary
                    </p>
                </div>

                {/* Salary Status */}
                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            Salary Status
                        </p>

                        {latestSalary?.paymentStatus === "paid" ? (
                            <CheckCircle className="text-green-600" />
                        ) : (
                            <Clock className="text-yellow-600" />
                        )}
                    </div>

                    <h2 className="mt-4 text-xl font-bold capitalize text-slate-800">
                        {latestSalary?.paymentStatus || "Not Generated"}
                    </h2>

                    <p className="mt-1 text-xs text-slate-400">
                        Latest salary payment
                    </p>
                </div>

                {/* Pending Advances */}
                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            Pending Advances
                        </p>

                        <Clock className="text-yellow-600" />
                    </div>

                    <h2 className="mt-4 text-2xl font-bold text-slate-800">
                        {pendingAdvances.length}
                    </h2>
                </div>

                {/* Approved Advances */}
                <div className="rounded-xl border bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                            Approved Advances
                        </p>

                        <CheckCircle className="text-green-600" />
                    </div>

                    <h2 className="mt-4 text-2xl font-bold text-slate-800">
                        {approvedAdvances.length}
                    </h2>
                </div>

            </div>

            {/* Latest Salary Details */}
            <div className="rounded-xl border bg-white p-5 shadow-sm">

                <h2 className="mb-4 flex items-center gap-2 font-semibold text-slate-800">
                    <IndianRupee size={20} />
                    Latest Salary Details
                </h2>

                {latestSalary ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                        <div>
                            <p className="text-sm text-slate-500">
                                Month / Year
                            </p>

                            <p className="mt-1 font-semibold">
                                {latestSalary.month} / {latestSalary.year}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-slate-500">
                                Basic Salary
                            </p>

                            <p className="mt-1 font-semibold">
                                {formatCurrency(latestSalary.basicSalary)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-slate-500">
                                Advance Deduction
                            </p>

                            <p className="mt-1 font-semibold">
                                {formatCurrency(latestSalary.approvedAdvance)}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-slate-500">
                                Net Salary
                            </p>

                            <p className="mt-1 font-bold text-blue-600">
                                {formatCurrency(latestSalary.netSalary)}
                            </p>
                        </div>

                    </div>
                ) : (
                    <p className="text-sm text-slate-500">
                        No salary has been generated for this employee.
                    </p>
                )}

            </div>

            {/* Recent Advances */}
            <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

                <div className="flex items-center gap-2 border-b p-5">
                    <CalendarDays
                        size={20}
                        className="text-blue-600"
                    />

                    <h2 className="font-semibold text-slate-800">
                        Recent Advance Requests
                    </h2>
                </div>

                {recentAdvances.length === 0 ? (
                    <p className="p-6 text-center text-sm text-slate-500">
                        No advance requests found.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">

                            <thead className="bg-slate-50 text-slate-600">
                                <tr>
                                    <th className="px-5 py-3">Amount</th>
                                    <th className="px-5 py-3">Reason</th>
                                    <th className="px-5 py-3">Month / Year</th>
                                    <th className="px-5 py-3">Status</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {recentAdvances.map((advance) => (
                                    <tr key={advance._id}>
                                        <td className="px-5 py-4 font-semibold">
                                            {formatCurrency(advance.amount)}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {advance.reason}
                                        </td>

                                        <td className="px-5 py-4">
                                            {advance.month} / {advance.year}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                                                    advance.status === "approved"
                                                        ? "bg-green-100 text-green-700"
                                                        : advance.status === "rejected"
                                                        ? "bg-red-100 text-red-700"
                                                        : "bg-yellow-100 text-yellow-700"
                                                }`}
                                            >
                                                {advance.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>
                )}

            </div>

        </div>
    );
}

export default EmployeeDashboard;
