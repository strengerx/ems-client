import { useState, useEffect, useRef } from "react";
import { Command } from "cmdk";
import { Search, X, Laptop, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import type { NavItem } from "../../types/navitems";
import { api, type Page } from "../../services/operations";
import { authHeaders } from "../../utils/authHeader";

type Result = { _id:string; name?:string; hostname?:string; deviceId?:string };
function useMatches(path:string, q:string, allowed:boolean) {
    return useQuery({
        queryKey:["operations",path,"quick",q], enabled:allowed && q.length>=2,
        retry:false, gcTime:0,
        queryFn:async ({signal}) => (await api.get<{data:Page<Result>}>(path,{
            ...authHeaders(), signal, params:{q,limit:5,page:1}
        })).data.data.data,
    });
}

function Palette({items,close}:{items:NavItem[];close:()=>void}) {
    const navigate = useNavigate();
    const [input,type] = useState("");
    const [q,search] = useState("");
    useEffect(()=>{
        const timer = setTimeout(()=>search(input.trim()),300);
        return ()=>clearTimeout(timer);
    },[input]);
    const devices = useMatches("devices",q,items.some(i=>i.path==="/devices"));
    const people = useMatches("employees",q,items.some(i=>i.path==="/employees"));
    function go(path:string) { close(); navigate(path); }
    const current = q === input.trim();
    return <Command label="Search workspace" shouldFilter={false}>
        <div className="flex items-center gap-3 border-b border-slate-400/30 p-4">
            <Search size={18}/><Command.Input autoFocus maxLength={80} className="flex-1 min-w-0 p-1" value={input} onValueChange={type}
                placeholder="Search workspace" />
            <button aria-label="Close search" onClick={close}><X size={20}/></button>
        </div>
        <Command.List className="max-h-[55dvh] overflow-y-auto p-2">
            <Command.Empty className="p-4 muted">{!current || devices.isFetching || people.isFetching ? "Searching…" : "No matching results."}</Command.Empty>
            {items.filter(i=>i.name.toLowerCase().includes(input.trim().toLowerCase())).map(({path,name,icon:Icon})=>
                <Command.Item key={path} value={path} onSelect={()=>go(path)}><Icon size={17}/>{name}</Command.Item>)}
            {current && devices.data?.map(d=><Command.Item key={d._id} value={"device"+d._id} onSelect={()=>go("/devices?q="+encodeURIComponent(d.deviceId??q))}>
                <Laptop size={17}/>Device · {d.hostname || d.deviceId}</Command.Item>)}
            {current && people.data?.map(p=><Command.Item key={p._id} value={"person"+p._id} onSelect={()=>go("/workforce?profile="+p._id)}>
                <UserRound size={17}/>Employee · {p.name}</Command.Item>)}
        </Command.List>
        {(devices.isError || people.isError) && <p role="alert" className="p-3">Directory results incomplete. Try again.</p>}
        <p className="muted p-3 border-t border-slate-400/30">↑ ↓ Navigate · Enter to open · Esc to close</p>
    </Command>;
}

export default function WorkspaceSearch({items}:{items:NavItem[]}) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [open,setOpen] = useState(false);
    useEffect(()=>{
        function key(e:KeyboardEvent) {
            if (document.querySelector("dialog[open]")) return;
            if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==="k") ||
                (e.key==="/" && !(e.target as HTMLElement).closest("input,textarea,select,[contenteditable]"))) {
                e.preventDefault(); setOpen(true);
            }
        }
        document.addEventListener("keydown",key);
        return ()=>document.removeEventListener("keydown",key);
    },[]);
    useEffect(()=>{if(open) dialog.current?.showModal();},[open]);
    return <>
        <button className="control lg:ml-6 lg:w-56 lg:justify-start" aria-label="Search workspace" aria-keyshortcuts="Control+k Meta+k /" onClick={()=>setOpen(true)}>
            <Search size={16}/><span className="hidden lg:inline">Search workspace</span><kbd className="hidden lg:block ml-auto muted">Ctrl K</kbd>
        </button>
        <dialog ref={dialog} className="panel m-auto w-xl" aria-label="Search workspace" onClose={()=>setOpen(false)}>
            {open && <Palette items={items} close={()=>dialog.current?.close()}/>}
        </dialog>
    </>;
}
