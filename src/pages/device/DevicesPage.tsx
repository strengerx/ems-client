import { useEffect } from "react";

import useDevices from "../../hooks/useDevices";
import { useDeviceFilters } from "../../hooks/useDeviceFilters";
import { usePagination } from "../../hooks/usePagination";
import { getDeviceStats } from "../../utils/deviceMapper";

import ModuleError from "../../components/error/ModuleError";
import DeviceLoading from "../../components/device/DeviceLoading";
import DeviceToolbar from "../../components/device/DeviceToolbar";
import DeviceStatsCards from "../../components/device/DeviceStatsCards";
import DeviceTable from "../../components/device/DeviceTable";
import DevicePagination from "../../components/device/DevicePagination";
import { useLiveDeviceStore } from "../../store/useLiveDeviceStore";

const DevicesPage = () => {
    const {
        devices: snapshotDevices,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useDevices();
    const mergeSnapshot = useLiveDeviceStore((state) => state.mergeSnapshot);
    const devices = useLiveDeviceStore((state) => state.deviceList);

    useEffect(() => {
        console.log("[live-device-debug] DevicesPage:mergeSnapshot-effect", {
            snapshotCount: snapshotDevices.length,
            liveCount: devices.length,
        });
        mergeSnapshot(snapshotDevices);
    }, [mergeSnapshot, snapshotDevices, devices.length]);

    const { query, setQuery, statusFilter, setStatusFilter, filteredDevices } =
        useDeviceFilters(devices);

    const { paginatedItems, page, totalPages, canGoNext, canGoPrev, goNext, goPrev } =
        usePagination(filteredDevices);

    if (isLoading) {
        return <DeviceLoading />;
    }

    if (isError) {
        return <ModuleError error={error as Error} refetch={refetch} />;
    }

    const stats = getDeviceStats(devices);

    console.log("[live-device-debug] DevicesPage:render", {
        liveCount: devices.length,
        filteredCount: filteredDevices.length,
        page,
        totalPages,
    });

    return (
        <div className="space-y-6">
            <DeviceToolbar
                query={query}
                onQueryChange={setQuery}
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                onRefresh={() => refetch()}
                isRefreshing={isFetching}
            />

            <DeviceStatsCards stats={stats} />

            <section className="bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs overflow-hidden">
                <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/20">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                        Device Inventory
                    </h2>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                        Comprehensive state directory of all registered infrastructure endpoints.
                    </p>
                </div>

                <DeviceTable devices={paginatedItems} />

                <DevicePagination
                    page={page}
                    totalPages={totalPages}
                    canGoNext={canGoNext}
                    canGoPrev={canGoPrev}
                    onNext={goNext}
                    onPrev={goPrev}
                />
            </section>
        </div>
    );
};

export default DevicesPage;
