import { LogOut, User } from "lucide-react";
import useAuth from "../../hooks/UseAuth";

const AdminNavbar = () => {
    const { user, logout } = useAuth();

    return (
        <header className="h-16 bg-white shadow-sm flex items-center justify-between px-6">
            <h2 className="text-lg font-semibold text-slate-800">
                Admin Panel
            </h2>

            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <User size={20} />
                    <span className="font-medium">
                        {user?.name || "Admin"}
                    </span>
                </div>

                <button
                    onClick={logout}
                    className="flex items-center gap-2 text-red-600 hover:text-red-700"
                >
                    <LogOut size={18} />
                    Logout
                </button>
            </div>
        </header>
    );
};

export default AdminNavbar;