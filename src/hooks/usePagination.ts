import { useMemo, useState } from "react";

export function usePagination<T>(items: T[], pageSize = 10) {
    const [requestedPage, setRequestedPage] = useState(1);

    const totalPages = Math.max(1, Math.ceil(items.length / pageSize));

    // If the filtered set shrinks (e.g. a new search query) and the
    // requested page no longer exists, clamp during render instead of
    // scheduling a follow-up setState from an effect.
    const page = Math.min(requestedPage, totalPages);

    const paginatedItems = useMemo(() => {
        const start = (page - 1) * pageSize;
        return items.slice(start, start + pageSize);
    }, [items, page, pageSize]);

    console.log("[live-device-debug] usePagination:state", {
        itemCount: items.length,
        page,
        totalPages,
        paginatedCount: paginatedItems.length,
    });

    return {
        page,
        setPage: setRequestedPage,
        totalPages,
        pageSize,
        paginatedItems,
        canGoNext: page < totalPages,
        canGoPrev: page > 1,
        goNext: () => setRequestedPage((p) => Math.min(p + 1, totalPages)),
        goPrev: () => setRequestedPage((p) => Math.max(p - 1, 1)),
    };
}
