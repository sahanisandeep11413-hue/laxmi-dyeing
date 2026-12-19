import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    User,
    Wallet,
    History,
    IndianRupee
} from "lucide-react";

const EmployeeSidebar = () => {
    const menuItems = [
        { name: "Dashboard", path: "/employee", icon: LayoutDashboard },
        { name: "My Profile", path: "/employee/profile", icon: User },
        { name: "My Salary", path: "/employee/salary", icon: IndianRupee },
        { name: "Request Advance", path: "/employee/advance", icon: Wallet },
        { name: "Advance History", path: "/employee/advance-history", icon: History }
    ];

    return (
        <aside className="w-64 min-h-screen bg-slate-900 text-white p-5">
            <h1 className="text-2xl font-bold mb-8">Laxmi Dying</h1>

            <nav className="space-y-2">
                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === "/employee"}
                            className={({ isActive }) =>
                                `flex items-center gap-3 p-3 rounded-lg ${
                                    isActive
                                        ? "bg-blue-600 text-white"
                                        : "text-slate-300 hover:bg-slate-800"
                                }`
                            }
                        >
                            <Icon size={20} />
                            <span>{item.name}</span>
                        </NavLink>
                    );
                })}
            </nav>
        </aside>
    );
};

export default EmployeeSidebar;