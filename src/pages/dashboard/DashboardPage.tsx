import {
    Activity,
    AlertTriangle,
    ArrowUpRight,
    Laptop,
    ShieldCheck,
    Users,
    FileText,
    Download,
    Eye
} from "lucide-react";

const DashboardPage = () => {

    const stats = [
        {
            title: "Employees",
            value: "247",
            description: "Total monitored workforce",
            icon: Users,
            colorClass: "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40",
        },
        {
            title: "Online Now",
            value: "198",
            description: "Currently active employees",
            icon: Activity,
            colorClass: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40",
        },
        {
            title: "Alerts",
            value: "12",
            description: "Require attention",
            icon: AlertTriangle,
            colorClass: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40",
        },
        {
            title: "Protected Devices",
            value: "231",
            description: "Connected endpoints",
            icon: Laptop,
            colorClass: "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40",
        },
    ];

    const activities = [
        {
            employee: "John Doe",
            action: "Started work session",
            time: "2 min ago",
            status: "active"
        },
        {
            employee: "Sarah Wilson",
            action: "Idle for 15 minutes",
            time: "8 min ago",
            status: "idle"
        },
        {
            employee: "Alex Smith",
            action: "Installed Slack",
            time: "15 min ago",
            status: "system"
        },
        {
            employee: "Emma Johnson",
            action: "Logged out",
            time: "22 min ago",
            status: "inactive"
        },
        {
            employee: "Michael Brown",
            action: "Opened restricted application",
            time: "35 min ago",
            status: "alert"
        },
    ];

    return (
        <div className="space-y-6">
            {/* HERO TITLE SECTION */}
            <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-5">
                <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/50 px-2.5 py-0.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400 animate-pulse" />
                        Live Monitoring Center
                    </div>

                    <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                        Dashboard
                    </h1>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Workforce productivity, active connection states, and endpoint infrastructure status overview.
                    </p>
                </div>

                {/* OPERATIONAL BRAND STATUS TAG */}
                <div className="flex items-center gap-3 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 px-4 py-2.5 rounded-xl shadow-xs">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                        <ShieldCheck className="h-4 w-4" />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            Core Platform Status
                        </p>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                            Fully Operational
                        </p>
                    </div>
                </div>
            </section>

            {/* KEY DATA STATS METRICS GRID */}
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.title}
                            className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 p-5 rounded-xl shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
                                    {stat.title}
                                </span>

                                <div className={`p-2 rounded-lg ${stat.colorClass}`}>
                                    <Icon className="h-4 w-4" />
                                </div>
                            </div>

                            <div className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                                {stat.value}
                            </div>

                            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                                {stat.description}
                            </p>
                        </div>
                    );
                })}
            </section>

            {/* INTERACTIVE WORKSPACE DATA LAYOUT AREA */}
            <section className="grid gap-6 lg:grid-cols-3">
                {/* ACTIVITY LOG CARD FEED */}
                <div className="lg:col-span-2 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs flex flex-col overflow-hidden">
                    <div className="border-b border-slate-200 dark:border-slate-800 p-5 bg-slate-50/40 dark:bg-slate-800/20">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                            Recent Platform Operations
                        </h2>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                            Real-time transaction trace and infrastructure metrics stream log.
                        </p>
                    </div>

                    <div className="divide-y divide-slate-100 dark:divide-slate-800/60 flex-1">
                        {activities.map((activity, index) => (
                            <div
                                key={index}
                                className="flex items-center justify-between p-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/10 transition-colors duration-150"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className={`h-2 w-2 rounded-full shrink-0 ${activity.status === 'active' ? 'bg-emerald-500' :
                                        activity.status === 'idle' ? 'bg-amber-400' :
                                            activity.status === 'alert' ? 'bg-rose-500' : 'bg-slate-300'
                                        }`} />
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                                            {activity.employee}
                                        </p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                            {activity.action}
                                        </p>
                                    </div>
                                </div>

                                <span className="text-xs font-medium text-slate-400 dark:text-slate-500 whitespace-nowrap ml-4">
                                    {activity.time}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* SIDEBAR SIDE ACTION PANEL */}
                <div className="space-y-4">
                    {/* QUICK ACTIONS ACTION-LIST COMPONENT */}
                    <div className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 p-5 rounded-xl shadow-xs">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">
                            Quick Actions
                        </h2>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                            Common workforce management operations.
                        </p>

                        <div className="mt-4 space-y-2">
                            <button className="flex w-full items-center justify-between text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] px-3.5 py-2.5 rounded-lg shadow-sm transition-all duration-150 active:scale-[0.99] cursor-pointer">
                                <span className="flex items-center gap-2">
                                    <FileText size={16} />
                                    Generate Report
                                </span>
                                <ArrowUpRight size={14} className="opacity-80" />
                            </button>

                            <button className="flex w-full items-center justify-between text-sm font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-2.5 rounded-lg shadow-2xs transition-all duration-150 active:scale-[0.99] cursor-pointer">
                                <span className="flex items-center gap-2">
                                    <Download size={16} className="text-slate-400 dark:text-slate-500" />
                                    Export Activity Log
                                </span>
                                <ArrowUpRight size={14} className="text-slate-400" />
                            </button>

                            <button className="flex w-full items-center justify-between text-sm font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-2.5 rounded-lg shadow-2xs transition-all duration-150 active:scale-[0.99] cursor-pointer">
                                <span className="flex items-center gap-2">
                                    <Eye size={16} className="text-slate-400 dark:text-slate-500" />
                                    Review Activity Alerts
                                </span>
                                <ArrowUpRight size={14} className="text-slate-400" />
                            </button>
                        </div>
                    </div>

                    {/* INTERACTIVE WORKFORCE PERFORMANCE ANALYTICS SLAT */}
                    <div className="bg-linear-to-br from-blue-600 to-indigo-700 dark:from-blue-700 dark:to-indigo-900 p-5 rounded-xl shadow-md text-white">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-blue-100/80">
                            Live Performance Score
                        </p>

                        <h3 className="mt-1.5 text-3xl font-black tracking-tight">
                            98.4%
                        </h3>

                        <p className="mt-2 text-xs text-blue-50/90 leading-relaxed font-medium">
                            Aggregate operational productivity coefficient monitored seamlessly across all deployed enterprise endpoints today.
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default DashboardPage;
