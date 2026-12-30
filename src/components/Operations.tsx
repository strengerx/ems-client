import type { ReactNode } from "react";
import toast from "react-hot-toast";
import { Inbox, RefreshCw } from "lucide-react";
import DevicePagination from "./device/DevicePagination";

export function Title({ title, detail, children }: { title: string; detail: string; children?: ReactNode }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
                <p className="muted mt-1">{detail}</p>
            </div>
            <div className="flex flex-wrap gap-2">{children}</div>
        </div>
    );
}

export function Refresh({ query }: { query: { isFetching: boolean; refetch: () => unknown } }) {
    return (
        <button className="control" disabled={query.isFetching} onClick={async () => {
            try {
                const result = await query.refetch();
                const results = Array.isArray(result) ? result : [result];
                if (results.some(item => item?.isError)) {
                    toast.error("Some records could not be refreshed", {id:"refresh"});
                    return;
                }
                toast.success("Refresh complete", {id:"refresh"});
            } catch { toast.error("Refresh failed"); }
        }}>
            <RefreshCw size={15} className={query.isFetching ? "animate-spin" : ""} /> Refresh
        </button>
    );
}

export function Status({ query }: { query: { isPending: boolean; isError: boolean; refetch: () => unknown } }) {
    if (query.isPending) return <Skeleton/>;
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

export function Skeleton() {
    return <div role="status" className="panel space-y-4 p-6">
        <span className="sr-only">Loading records…</span>
        {["w-1/3","w-full","w-4/5"].map(width=><div key={width} className={"motion-safe:animate-pulse rounded h-4 bg-slate-200 dark:bg-slate-700 "+width}/>)}
    </div>;
}

export function Empty({children}:{children:ReactNode}) {
    return <div className="flex flex-col gap-3 p-6 items-center text-center muted">
        <Inbox size={26} aria-hidden/>{children}
    </div>;
}
