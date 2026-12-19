
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import API from "../../api/axios";

const AddEmployee = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        department: "",
        monthlySalary: "",
        joiningDate: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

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
            setLoading(true);
            setError("");
            setSuccess("");

            const response = await API.post("/users/create", {
                ...formData,
                monthlySalary: Number(formData.monthlySalary)
            });

            setSuccess(
                response.data.message || "Employee created successfully"
            );

            setTimeout(() => {
                navigate("/admin/employees");
            }, 1000);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to create employee"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mx-auto max-w-3xl space-y-6">

            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Add New Employee
                </h1>
                <p className="text-slate-500">
                    Enter employee details below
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
                            placeholder="Enter full name"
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
                            placeholder="Enter email"
                            required
                            className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Password
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Create password"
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
                            placeholder="Enter department"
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
                            placeholder="Enter salary"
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
                            required
                            className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
                        />
                    </div>

                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    <UserPlus size={18} />
                    {loading ? "Creating..." : "Create Employee"}
                </button>

            </form>
        </div>
    );
};

export default AddEmployee;
