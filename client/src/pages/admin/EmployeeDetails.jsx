
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    User,
    Mail,
    Building2,
    Wallet,
    Calendar,
    Pencil
} from "lucide-react";

import API from "../../api/axios";

const EmployeeDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchEmployee = async () => {
            try {
                const response = await API.get(`/users/${id}`);
                setEmployee(response.data.user);
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Unable to fetch employee details"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchEmployee();
    }, [id]);

    if (loading) {
        return <p className="p-6">Loading employee details...</p>;
    }

    if (error || !employee) {
        return (
            <div className="p-6">
                <p className="text-red-600">
                    {error || "Employee not found"}
                </p>
                <button
                    onClick={() => navigate("/admin/employees")}
                    className="mt-4 text-blue-600"
                >
                    Back to Employees
                </button>
            </div>
        );
    }

    const details = [
        { label: "Full Name", value: employee.name, icon: User },
        { label: "Email Address", value: employee.email, icon: Mail },
        {
            label: "Department",
            value: employee.department || "Not assigned",
            icon: Building2
        },
        {
            label: "Monthly Salary",
            value: `₹${employee.monthlySalary || 0}`,
            icon: Wallet
        },
        {
            label: "Joining Date",
            value: employee.joiningDate
                ? new Date(employee.joiningDate).toLocaleDateString("en-IN")
                : "Not available",
            icon: Calendar
        }
    ];

    return (
        <div className="space-y-6">

            <div className="flex flex-wrap items-center justify-between gap-3">

                <button
                    onClick={() => navigate("/admin/employees")}
                    className="flex items-center gap-2 text-slate-600 hover:text-blue-600"
                >
                    <ArrowLeft size={18} />
                    Back to Employees
                </button>

                <button
                    onClick={() => navigate(`/admin/employees/${id}/edit`)}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
                >
                    <Pencil size={18} />
                    Edit Employee
                </button>

            </div>

            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Employee Details
                </h1>
                <p className="text-slate-500">
                    View complete employee information
                </p>
            </div>

            <div className="rounded-xl bg-white p-6 shadow-sm">

                <div className="mb-6 flex items-center gap-4 border-b pb-6">

                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                        <User size={32} />
                    </div>

                    <div>
                        <h2 className="text-xl font-bold text-slate-800">
                            {employee.name}
                        </h2>

                        <p className="text-slate-500">
                            {employee.role || "Employee"}
                        </p>

                        <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium ${
                            employee.isActive
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                        }`}>
                            {employee.isActive ? "Active" : "Inactive"}
                        </span>
                    </div>

                </div>

                <div className="grid gap-6 sm:grid-cols-2">

                    {details.map((item) => {
                        const Icon = item.icon;

                        return (
                            <div key={item.label} className="flex gap-3">

                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
                                    <Icon size={20} className="text-slate-600" />
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500">
                                        {item.label}
                                    </p>

                                    <p className="font-semibold text-slate-800">
                                        {item.value}
                                    </p>
                                </div>

                            </div>
                        );
                    })}

                </div>

            </div>
        </div>
    );
};

export default EmployeeDetails;
