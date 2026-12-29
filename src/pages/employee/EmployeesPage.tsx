import { useState } from "react";
import { Users, Search, Filter, Mail, Shield, Activity, RefreshCw, Clock, Plus } from "lucide-react";

import useEmployee from "../../hooks/useEmployee";
import ModuleLoading from "../../components/loading/ModuleLoading";
import ModuleError from "../../components/error/ModuleError";
import { Link } from "react-router-dom";

// Styled relative time formatter matching the slate look
const formatRelativeTime = (timestamp: string | number | Date | undefined): string => {
    if (!timestamp) return "-";

    const date = new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 1) return "just now";
    if (diffInSeconds >= 86400) {
        return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
    }

    const hrs = Math.floor(diffInSeconds / 3600);
    const mins = Math.floor((diffInSeconds % 3600) / 60);

    if (hrs > 0) return `${hrs}h ${mins}m ago`;
    return `${mins}min ago`;
};

const EmployeesPage = () => {
    const { data, isLoading, isError, error, refetch, isFetching } = useEmployee();
    const [searchQuery, setSearchQuery] = useState("");

    if (isLoading) {
        return <ModuleLoading label="employees" />;
    }

    if (isError) {
        return <ModuleError error={error} refetch={refetch} />;
    }

    const employees = data?.data.data || [];

    const filteredEmployees = employees.filter(employee =>
        employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        employee.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const activeEmployees = employees.filter((employee) => employee.active).length;
    const inactiveEmployees = employees.length - activeEmployees;

    return (
        <div className="space-y-6">
            {/* HEADER */}
            <section className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
                <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/50 px-2.5 py-0.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400 animate-pulse" />
                        Employee Directory
                    </div>

                    <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Employees
                    </h1>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Manage employee profiles, roles, and device activity.
                    </p>
                </div>

                {/* CONTROLS */}
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                    <div className="relative">
                        <Search
                            size={16}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                        />

                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search employees..."
                            className="h-9 w-full sm:w-64 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 pl-9 pr-4 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-blue-500 focus:outline-hidden focus:ring-1 focus:ring-blue-500 transition-colors"
                        />
                    </div>

                    <button className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 px-3.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-2xs transition-all active:scale-[0.99] cursor-pointer">
                        <Filter size={14} className="text-slate-400 dark:text-slate-500" />
                        Filter
                    </button>

                    <button
                        onClick={() => refetch()}
                        disabled={isFetching}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/40 px-3.5 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-2xs transition-all active:scale-[0.99] disabled:opacity-60 cursor-pointer"
                    >
                        <RefreshCw
                            size={14}
                            className={`text-slate-400 dark:text-slate-500 ${isFetching ? "animate-spin" : ""}`}
                        />
                        Refresh
                    </button>

                    <Link
                        to="/employees/new"
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 active:scale-[0.99]"
                    >
                        <Plus size={16} />
                        New Employee
                    </Link>
                </div>
            </section>

            {/* STATS */}
            <section className="grid gap-4 sm:grid-cols-3">
                <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 p-5 rounded-xl shadow-xs">
                    <p className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                        Total Employees
                    </p>
                    <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {employees.length}
                    </h2>
                </div>

                <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 p-5 rounded-xl shadow-xs">
                    <p className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                        Active
                    </p>
                    <h2 className="mt-3 text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                        {activeEmployees}
                    </h2>
                </div>

                <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 p-5 rounded-xl shadow-xs">
                    <p className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                        Inactive
                    </p>
                    <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-400 dark:text-slate-500">
                        {inactiveEmployees}
                    </h2>
                </div>
            </section>

            {/* DIRECTORY TABLE */}
            <section className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
                <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/20">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        Employee Inventory
                    </h2>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                        Comprehensive state directory of all registered personnel endpoints.
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/40 text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
                                <th className="px-6 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <Users size={14} className="text-slate-400" />
                                        Employee
                                    </div>
                                </th>
                                <th className="px-6 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <Mail size={14} className="text-slate-400" />
                                        Email
                                    </div>
                                </th>
                                <th className="px-6 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <Shield size={14} className="text-slate-400" />
                                        Role
                                    </div>
                                </th>
                                <th className="px-6 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <Clock size={14} className="text-slate-400" />
                                        Last Active
                                    </div>
                                </th>
                                <th className="px-6 py-3.5">
                                    <div className="flex items-center gap-2">
                                        <Activity size={14} className="text-slate-400" />
                                        Status
                                    </div>
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm text-slate-700 dark:text-slate-300">
                            {filteredEmployees.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-sm font-medium text-slate-400 dark:text-slate-500 bg-white dark:bg-[#1E293B]">
                                        No employees found matching current layout registry.
                                    </td>
                                </tr>
                            ) : (
                                filteredEmployees.map((employee) => (
                                    <tr key={employee._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors duration-150">
                                        <td className="px-6 py-4 font-semibold text-slate-900 dark:text-slate-100">
                                            {employee.name}
                                        </td>

                                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400 font-medium">
                                            {employee.email}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center rounded-md bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60">
                                                {employee.role}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-xs text-slate-400 dark:text-slate-500 font-medium">
                                            {formatRelativeTime(employee.lastActive || employee.updatedAt)}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold ${employee.active
                                                ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400"
                                                : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                                                }`}>
                                                <span className={`h-1.5 w-1.5 rounded-full ${employee.active ? "bg-emerald-500" : "bg-slate-400"}`} />
                                                {employee.active ? "Active" : "Offline"}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
};

export default EmployeesPage;
