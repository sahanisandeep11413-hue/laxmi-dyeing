
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import API from "../../api/axios";

const EditEmployee = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        department: "",
        monthlySalary: "",
        joiningDate: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const fetchEmployee = async () => {
            try {
                const response = await API.get(`/users/${id}`);

                const employee = response.data.employee;

                setFormData({
                    name: employee.name || "",
                    email: employee.email || "",
                    department: employee.department || "",
                    monthlySalary: employee.monthlySalary ?? "",
                    joiningDate: employee.joiningDate
                        ? new Date(employee.joiningDate)
                            .toISOString().split("T")[0]
                        : ""
                });
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Unable to fetch employee"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchEmployee();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const response = await API.patch(`/users/${id}`, {
                ...formData,
                monthlySalary: Number(formData.monthlySalary)
            });

            setSuccess(
                response.data.message || "Employee updated successfully"
            );

            setTimeout(() => {
                navigate(`/admin/employees/${id}`);
            }, 1000);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to update employee"
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <p className="p-6">Loading employee...</p>;
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6">

            <button
                onClick={() => navigate(`/admin/employees/${id}`)}
                className="flex items-center gap-2 text-slate-600 hover:text-blue-600"
            >
                <ArrowLeft size={18} />
                Back to Employee Details
            </button>

            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Update Employee
                </h1>
                <p className="text-slate-500">
                    Edit employee information
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-5 rounded-xl bg-white p-6 shadow-sm"
            >

                {error && (
                    <p className="rounded-lg bg-red-100 p-3 text-red-600">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="rounded-lg bg-green-100 p-3 text-green-700">
                        {success}
                    </p>
                )}

                <div className="grid gap-5 sm:grid-cols-2">

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Full Name
                        </label>
                        <input
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Email
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Department
                        </label>
                        <input
                            name="department"
                            value={formData.department}
                            onChange={handleChange}
                            className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Monthly Salary
                        </label>
                        <input
                            type="number"
                            name="monthlySalary"
                            value={formData.monthlySalary}
                            onChange={handleChange}
                            min="0"
                            required
                            className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Joining Date
                        </label>
                        <input
                            type="date"
                            name="joiningDate"
                            value={formData.joiningDate}
                            onChange={handleChange}
                            className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                        />
                    </div>

                </div>

                <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    <Save size={18} />
                    {saving ? "Updating..." : "Update Employee"}
                </button>

            </form>
        </div>
    );
};

export default EditEmployee;
