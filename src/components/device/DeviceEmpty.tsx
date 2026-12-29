const DeviceEmpty = () => {
    return (
        <tr>
            <td
                colSpan={7}
                className="px-6 py-12 text-center text-sm font-medium text-slate-400 dark:text-slate-500 bg-white dark:bg-[#1E293B]"
            >
                No devices found matching current inventory registry.
            </td>
        </tr>
    );
};

export default DeviceEmpty;
