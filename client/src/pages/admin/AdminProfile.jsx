
import { useEffect, useState } from "react";
import {
  User,
  Mail,
  ShieldCheck,
  CalendarDays,
  RefreshCw,
  Building2,
} from "lucide-react";
import API from "../../api/axios";
import useAuth from "../hooks/useAuth";

function AdminProfile() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(user || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/users/me");

      setProfile(response.data.user || response.data.data?.user);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load admin profile"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const details = [
    {
      label: "Full Name",
      value: profile?.name || "Not available",
      icon: User,
    },
    {
      label: "Email Address",
      value: profile?.email || "Not available",
      icon: Mail,
    },
    {
      label: "Role",
      value: profile?.role || "Admin",
      icon: ShieldCheck,
    },
    {
      label: "Department",
      value: profile?.department || "Administration",
      icon: Building2,
    },
    {
      label: "Joining Date",
      value: profile?.joiningDate
        ? new Date(profile.joiningDate).toLocaleDateString("en-IN")
        : "Not available",
      icon: CalendarDays,
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <RefreshCw className="animate-spin text-blue-600" size={30} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Admin Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          View your administrator account information
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="bg-slate-900 px-6 py-8 text-white">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-2xl font-bold">
              {profile?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div>
              <h2 className="text-xl font-bold">
                {profile?.name || "Admin"}
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Administrator Account
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 p-6 sm:grid-cols-2">
          {details.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="flex items-start gap-3 rounded-lg border p-4"
              >
                <div className="rounded-lg bg-blue-50 p-3">
                  <Icon className="text-blue-600" size={20} />
                </div>

                <div className="min-w-0">
                  <p className="text-sm text-slate-500">
                    {item.label}
                  </p>
                  <p className="mt-1 break-words font-semibold capitalize text-slate-800">
                    {item.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between border-t bg-slate-50 px-6 py-4">
          <span className="text-sm text-slate-500">
            Account Status
          </span>

          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
            {profile?.isActive === false ? "Inactive" : "Active"}
          </span>
        </div>
      </div>

      <button
        onClick={fetchProfile}
        className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
      >
        <RefreshCw size={16} />
        Refresh Profile
      </button>
    </div>
  );
}

export default AdminProfile;
