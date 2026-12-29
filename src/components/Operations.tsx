import type { ReactNode } from "react";
import { RefreshCw } from "lucide-react";
import DevicePagination from "./device/DevicePagination";

export function Title({ title, detail, children }: { title: string; detail: string; children?: ReactNode }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                <p className="muted mt-1">{detail}</p>
            </div>
            <div className="flex flex-wrap gap-2">{children}</div>
        </div>
    );
}

export function Refresh({ query }: { query: { isFetching: boolean; refetch: () => unknown } }) {
    return (
        <button className="control" disabled={query.isFetching} onClick={() => query.refetch()}>
            <RefreshCw size={15} className={query.isFetching ? "animate-spin" : ""} /> Refresh
        </button>
    );
}

export function Status({ query }: { query: { isPending: boolean; isError: boolean; refetch: () => unknown } }) {
    if (query.isPending)
        return (
            <p role="status" className="panel p-6">
                Loading records…
            </p>
        );
    if (query.isError)
        return (
            <div role="alert" className="panel p-5 text-rose-600">
                Could not refresh these records.{" "}
                <button className="underline" onClick={() => query.refetch()}>
                    Retry
                </button>
            </div>
        );
    return null;
}

export function Pager({
    page,
    total,
    limit,
    change,
}: {
    page: number;
    total: number;
    limit: number;
    change: (n: number) => void;
}) {
    const pages = Math.max(1, Math.ceil(total / limit));
    return (
        <DevicePagination
            page={page}
            totalPages={Math.max(page, pages)}
            canGoNext={page < pages}
            canGoPrev={page > 1}
            onNext={() => change(page + 1)}
            onPrev={() => change(page - 1)}
        />
    );
}
