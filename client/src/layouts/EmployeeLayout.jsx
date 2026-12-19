import { Outlet } from "react-router-dom";
import EmployeeSidebar from "../components/employee/EmployeeSidebar";
import EmployeeNavbar from "../components/employee/EmployeeNavbar";

const EmployeeLayout = () => {
    return (
        <div className="flex min-h-screen bg-slate-100">
            <EmployeeSidebar />

            <div className="flex-1 min-w-0">
                <EmployeeNavbar />

                <main className="p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default EmployeeLayout;