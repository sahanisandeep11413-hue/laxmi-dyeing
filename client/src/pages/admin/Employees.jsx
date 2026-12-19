
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Search,
    Users,
    UserCheck,
    UserX,
    Eye,
    Power,
    RefreshCw
} from "lucide-react";

import API from "../../api/axios";

const Employees = () => {
    const navigate = useNavigate();

    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

    // Fetch all employees
    const fetchEmployees = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/users/all");

            console.log("EMPLOYEE API RESPONSE:", response.data);

            // Handle different possible response structures
            const employeeData =
                Array.isArray(response.data)
                    ? response.data
                    : response.data.users ||
                      response.data.employees ||
                      response.data.data?.users ||
                      response.data.data?.employees ||
                      [];

            if (!Array.isArray(employeeData)) {
                throw new Error("Invalid employee data received from server");
            }

            setEmployees(employeeData);

        } catch (error) {
            console.error("Fetch Employees Error:", error);

            setError(
                error.response?.data?.message ||
                error.message ||
                "Unable to fetch employees"
            );

            setEmployees([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    // Activate / Deactivate employee
    const handleStatusChange = async (employee) => {
        const newStatus = !employee.isActive;

        try {
            setUpdatingId(employee._id);
            setError("");

            await API.patch(
                `/users/${employee._id}/status`,
                { isActive: newStatus }
            );

            setEmployees((prev) =>
                prev.map((item) =>
                    item._id === employee._id
                        ? { ...item, isActive: newStatus }
                        : item
                )
            );

        } catch (error) {
            console.error("Update Status Error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to update employee status"
            );
        } finally {
            setUpdatingId(null);
        }
    };

    // Search employees
    const filteredEmployees = employees.filter((employee) => {
        const name = employee.name || "";
        const email = employee.email || "";
        const department = employee.department || "";

        const searchText = search.toLowerCase();

        return (
            name.toLowerCase().includes(searchText) ||
            email.toLowerCase().includes(searchText) ||
            department.toLowerCase().includes(searchText)
        );
    });

    // Employee statistics
    const totalEmployees = employees.length;

    const activeEmployees = employees.filter(
        (employee) => employee.isActive === true
    ).length;

    const inactiveEmployees = employees.filter(
        (employee) => employee.isActive === false
    ).length;

    if (loading) {
        return (
            <div className="flex min-h-[300px] items-center justify-center">
                <p className="text-lg text-slate-500">
                    Loading employees...
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">

                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Employees
                    </h1>

                    <p className="text-slate-500">
                        Manage all your employees
                    </p>
                </div>

                <div className="flex gap-3">

                    <button
                        onClick={fetchEmployees}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-lg bg-slate-600 px-4 py-3 font-medium text-white hover:bg-slate-700 disabled:opacity-50"
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                    <button
                        onClick={() => navigate("/admin/add-employee")}
                        className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
                    >
                        + Add Employee
                    </button>

                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-lg bg-red-100 p-3 text-red-600">
                    {error}
                </div>
            )}

            {/* Statistics */}
            <div className="grid gap-4 sm:grid-cols-3">

                <div className="rounded-xl bg-white p-5 shadow-sm">
                    <Users className="mb-3 text-blue-600" />

                    <p className="text-sm text-slate-500">
                        Total Employees
                    </p>

                    <h2 className="text-2xl font-bold">
                        {totalEmployees}
                    </h2>
                </div>

                <div className="rounded-xl bg-white p-5 shadow-sm">
                    <UserCheck className="mb-3 text-green-600" />

                    <p className="text-sm text-slate-500">
                        Active Employees
                    </p>

                    <h2 className="text-2xl font-bold">
                        {activeEmployees}
                    </h2>
                </div>

                <div className="rounded-xl bg-white p-5 shadow-sm">
                    <UserX className="mb-3 text-red-600" />

                    <p className="text-sm text-slate-500">
                        Inactive Employees
                    </p>

                    <h2 className="text-2xl font-bold">
                        {inactiveEmployees}
                    </h2>
                </div>

            </div>

            {/* Employee Table */}
            <div className="rounded-xl bg-white p-5 shadow-sm">

                {/* Search */}
                <div className="relative mb-5 max-w-sm">

                    <Search
                        className="absolute left-3 top-3 text-slate-400"
                        size={18}
                    />

                    <input
                        type="text"
                        placeholder="Search employee..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-4 outline-none focus:border-blue-500"
                    />

                </div>

                {/* Table */}
                <div className="overflow-x-auto">

                    <table className="w-full text-left">

                        <thead className="bg-slate-50 text-sm text-slate-600">
                            <tr>
                                <th className="p-3">Name</th>
                                <th className="p-3">Email</th>
                                <th className="p-3">Department</th>
                                <th className="p-3">Salary</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredEmployees.map((employee) => (

                                <tr
                                    key={employee._id}
                                    className="border-b border-slate-100"
                                >

                                    <td className="p-3 font-medium">
                                        {employee.name}
                                    </td>

                                    <td className="p-3 text-slate-600">
                                        {employee.email}
                                    </td>

                                    <td className="p-3">
                                        {employee.department || "-"}
                                    </td>

                                    <td className="p-3">
                                        ₹{employee.monthlySalary || 0}
                                    </td>

                                    <td className="p-3">

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                employee.isActive
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-red-100 text-red-700"
                                            }`}
                                        >
                                            {employee.isActive
                                                ? "Active"
                                                : "Inactive"}
                                        </span>

                                    </td>

                                    <td className="p-3">

                                        <div className="flex items-center gap-3">

                                            <button
                                                onClick={() =>
                                                    navigate(
                                                        `/admin/employees/${employee._id}`
                                                    )
                                                }
                                                className="flex items-center gap-1 text-blue-600 hover:underline"
                                            >
                                                <Eye size={16} />
                                                View
                                            </button>

                                            <button
                                                onClick={() =>
                                                    handleStatusChange(employee)
                                                }
                                                disabled={
                                                    updatingId === employee._id
                                                }
                                                className={`flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-medium text-white disabled:opacity-50 ${
                                                    employee.isActive
                                                        ? "bg-red-600 hover:bg-red-700"
                                                        : "bg-green-600 hover:bg-green-700"
                                                }`}
                                            >
                                                <Power size={14} />

                                                {updatingId === employee._id
                                                    ? "Updating..."
                                                    : employee.isActive
                                                        ? "Deactivate"
                                                        : "Activate"}
                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))}

                            {filteredEmployees.length === 0 && (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="p-6 text-center text-slate-500"
                                    >
                                        No employees found
                                    </td>
                                </tr>
                            )}

                        </tbody>

                    </table>

                </div>

            </div>

        </div>
    );
};

export default Employees;
