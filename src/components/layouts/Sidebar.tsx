import { NavLink } from "react-router-dom";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { SidebarProps } from "../../types/sidebar";
import useAuthStore from "../../store/authStore";

const groups = [
    ["Operations", "/", "/devices", "/activities", "/alerts"],
    ["People", "/workforce", "/employees", "/attendance", "/monitoring"],
    ["Insights", "/productivity", "/executive", "/analytics", "/reports"],
    ["Administration", "/deployments", "/enrollment-tokens", "/access", "/audit", "/settings"],
];

export default function Sidebar({ sidebarOpen, navItems, closeSideBar }: SidebarProps) {
    const user = useAuthStore(state => state.user);
    const drawer = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        const dialog = drawer.current!;
        if (sidebarOpen) dialog.showModal();
        else dialog.close();
        const desktop = matchMedia("(min-width: 64rem)");
        const resize = () => { if (desktop.matches) dialog.close(); };
        desktop.addEventListener("change", resize);
        return () => desktop.removeEventListener("change", resize);
    }, [sidebarOpen]);
    const content = <>
        <nav aria-label="Workspace" className="flex-1 overflow-y-auto p-3 space-y-5">
            {groups.map(([title,...paths]) => {
                const items = paths.flatMap(path => navItems.filter(item => item.path === path));
                return items.length > 0 && <section key={title}>
                    <p className="px-3 mb-1.5 text-xs tracking-widest uppercase font-semibold text-slate-400">{title}</p>
                    {items.map(({name,path,icon:Icon}) =>
                        <NavLink key={path} to={path} onClick={closeSideBar} className="rail-link">
                            <Icon size={17} aria-hidden/>{name}
                        </NavLink>)}
                </section>;
            })}
        </nav>
        <div className="flex items-center gap-3 p-4 border-t border-white/10">
            <span className="grid place-items-center size-9 rounded-full bg-teal-200 text-slate-950 font-semibold shrink-0">{user?.name?.[0]?.toUpperCase()}</span>
            <div className="min-w-0 text-sm"><p className="truncate font-medium">{user?.name}</p>
                <p className="truncate text-slate-300 text-xs">{user?.email}</p></div>
        </div>
    </>;
    return <>
        <aside className="rail hidden lg:flex">{content}</aside>
        <dialog ref={drawer} aria-label="Navigation" className="rail m-0 h-dvh max-h-none open:flex" onClose={closeSideBar}
            onClick={e=>{if(e.clientX > e.currentTarget.getBoundingClientRect().right) closeSideBar();}}>
            <button className="self-end p-3" aria-label="Close navigation" onClick={closeSideBar}><X size={20}/></button>
            {sidebarOpen && content}
        </dialog>
    </>;
}
