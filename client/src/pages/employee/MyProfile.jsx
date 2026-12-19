
import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Building2,
  IndianRupee,
  CalendarDays,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import API from "../../api/axios";

function MyProfile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/users/me");
      setUser(response.data.user);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load profile"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const profileFields = [
    {
      label: "Full Name",
      value: user?.name,
      icon: User,
    },
    {
      label: "Email Address",
      value: user?.email,
      icon: Mail,
    },
    {
      label: "Department",
      value: user?.department,
      icon: Building2,
    },
    {
      label: "Monthly Salary",
      value: formatCurrency(user?.monthlySalary),
      icon: IndianRupee,
    },
    {
      label: "Joining Date",
      value: formatDate(user?.joiningDate),
      icon: CalendarDays,
    },
    {
      label: "Account Status",
      value: user?.isActive ? "Active" : "Inactive",
      icon: ShieldCheck,
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <RefreshCw
          size={30}
          className="animate-spin text-blue-600"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View your personal and employment information
          </p>
        </div>

        <button
          onClick={fetchProfile}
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

      {user && (
        <>
          <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white shadow-sm">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20">
                <User size={34} />
              </div>

              <div>
                <h2 className="text-2xl font-bold">
                  {user.name}
                </h2>
                <p className="mt-1 text-sm text-blue-100">
                  {user.email}
                </p>
                <span className="mt-2 inline-block rounded-full bg-white/20 px-3 py-1 text-xs capitalize">
                  {user.role || "Employee"}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-lg font-semibold text-slate-800">
              Personal & Employment Details
            </h2>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {profileFields.map((field) => {
                const Icon = field.icon;

                return (
                  <div
                    key={field.label}
                    className="flex items-start gap-3 rounded-xl bg-slate-50 p-4"
                  >
                    <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
                      <Icon size={20} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm text-slate-500">
                        {field.label}
                      </p>

                      <p className="mt-1 break-words font-semibold text-slate-800">
                        {field.value || "Not available"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default MyProfile;
