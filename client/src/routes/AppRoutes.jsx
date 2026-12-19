
import { Routes, Route } from "react-router-dom";


import Login from "../pages/auth/Login";
import ProtectedRoute from "./ProtectedRoute";

import AdminLayout from "../layouts/AdminLayout";
import EmployeeLayout from "../layouts/EmployeeLayout";

import AdminDashboard from "../pages/admin/AdminDashboard";
import Employees from "../pages/admin/Employees";
import AddEmployee from "../pages/admin/AddEmployee";
import EmployeeDetails from "../pages/admin/EmployeeDetails";
import EditEmployee from "../pages/admin/EditEmployee";
import AdvanceRequests from "../pages/admin/AdvanceRequests";
import SalaryManagement from "../pages/admin/SalaryManagement";

import EmployeeDashboard from "../pages/employee/EmployeeDashboard";
import MyProfile from "../pages/employee/MyProfile";
import MySalary from "../pages/employee/MySalary";
import MyAdvance from "../pages/employee/MyAdvance";
import AdvanceHistory from "../pages/employee/AdvanceHistory";

const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/" element={<Login />} />

            <Route element={<ProtectedRoute allowedRole="admin" />}>
                <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboard />} />
                    <Route path="employees" element={<Employees />} />
                    <Route path="employees/:id" element={<EmployeeDetails />} />
                    <Route path="employees/:id/edit" element={<EditEmployee />} />
                    <Route path="add-employee" element={<AddEmployee />} />
                    <Route path="advance-requests" element={<AdvanceRequests />} />
                    <Route path="salaries" element={<SalaryManagement />} />
                </Route>
            </Route>

            <Route element={<ProtectedRoute allowedRole="user" />}>
                <Route path="/employee" element={<EmployeeLayout />}>
                    <Route index element={<EmployeeDashboard />} />
                    <Route path="profile" element={<MyProfile />} />
                    <Route path="salary" element={<MySalary />} />
                    <Route path="advance" element={<MyAdvance />} />
                    <Route path="advance-history" element={<AdvanceHistory />} />
                </Route>
            </Route>

            <Route path="*" element={<Login />} />
        </Routes>
    );
};

export default AppRoutes;
