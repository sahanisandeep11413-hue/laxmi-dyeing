import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    UserPlus,
    Wallet,
    IndianRupee,
    User
} from "lucide-react";

const AdminSidebar = () => {
    const menuItems = [
        {
            name: "Dashboard",
            path: "/admin",
            icon: LayoutDashboard
        },
        {
            name: "Employees",
            path: "/admin/employees",
            icon: Users
        },
        {
            name: "Add Employee",
            path: "/admin/add-employee",
            icon: UserPlus
        },
        {
            name: "Advance Requests",
            path: "/admin/advance-requests",
            icon: Wallet
        },
        {
            name: "Salary Management",
            path: "/admin/salaries",
            icon: IndianRupee
        }
    ];

    return (
        <aside className="w-64 min-h-screen bg-slate-900 text-white p-5">
            <h1 className="text-2xl font-bold mb-8">
                Laxmi Dying
            </h1>

            <nav className="space-y-2">
                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === "/admin"}
                            className={({ isActive }) =>
                                `flex items-center gap-3 p-3 rounded-lg transition ${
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

export default AdminSidebar;