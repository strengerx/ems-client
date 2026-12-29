export const formatRelativeTime = (timestamp: string | number | Date | undefined): string => {
    if (!timestamp) return "-";

    const date = new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    // If the timestamp is in the future or less than a second ago
    if (diffInSeconds < 1) return "just now";

    // More than 24 hours -> Show absolute date (e.g., "10 May")
    if (diffInSeconds >= 86400) {
        return date.toLocaleDateString("en-US", {
            weekday: "short",
            day: "numeric",
            month: "short",
        });
    }

    // Less than 24 hours -> Show relative time
    const hrs = Math.floor(diffInSeconds / 3600);
    const mins = Math.floor((diffInSeconds % 3600) / 60);

    if (hrs > 0) {
        return `${hrs}h ${mins}m ago`;
    }
    return `${mins} min ago`;
};