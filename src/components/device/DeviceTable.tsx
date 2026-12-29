import { Monitor, HardDrive, Wifi } from "lucide-react";

import type { IDeviceClientResponse } from "../../types/device";
import DeviceTableRow from "./DeviceTableRow";
import DeviceEmpty from "./DeviceEmpty";

interface DeviceTableProps {
    devices: IDeviceClientResponse[];
}

const DeviceTable = ({ devices }: DeviceTableProps) => {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-800/40 text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
                        <th className="px-6 py-3.5">
                            <div className="flex items-center gap-2">
                                <Monitor size={14} className="text-slate-400" />
                                Device
                            </div>
                        </th>

                        <th className="px-6 py-3.5">User</th>

                        <th className="px-6 py-3.5">
                            <div className="flex items-center gap-2">
                                <HardDrive size={14} className="text-slate-400" />
                                System
                            </div>
                        </th>

                        <th className="px-6 py-3.5">Current Activity</th>

                        <th className="px-6 py-3.5">Resources</th>

                        <th className="px-6 py-3.5">
                            <div className="flex items-center gap-2">
                                <Wifi size={14} className="text-slate-400" />
                                Status
                            </div>
                        </th>

                        <th className="px-6 py-3.5">Last Seen</th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm text-slate-700 dark:text-slate-300">
                    {devices.length === 0 ? (<DeviceEmpty />) : (
                        devices.map((device) => (
                            <DeviceTableRow key={device._id} device={device} />
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default DeviceTable;
