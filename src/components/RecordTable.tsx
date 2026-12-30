import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Empty } from "./Operations";

type Column<T> = {label:string; value:(row:T)=>string|number; cell?:(row:T)=>ReactNode; className?:string; facet?:boolean; sortable?:boolean};

export default function RecordTable<T extends {_id:string}>({rows,columns,label}:{
    rows:T[]; columns:Column<T>[]; label:string;
}) {
    const [sort,setSort] = useState({index:-1,direction:1});
    const [filters,setFilters] = useState<Record<string,string>>({});
    const [q,search] = useState("");
    const visible = rows.filter(row=>columns.every(c=>!filters[c.label] || String(c.value(row))===filters[c.label])
        && columns.some(c=>String(c.value(row)).toLowerCase().includes(q.trim().toLowerCase())));
    const order = columns[sort.index];
    if (order) visible.sort((a,b)=>sort.direction*String(order.value(a)).localeCompare(String(order.value(b)),"en-IN",{numeric:true}));
    function reset() { setFilters({}); search(""); setSort({index:-1,direction:1}); }
    return <>
        <details className="px-5 pb-4 pt-3">
            <summary className="action">Filter this page · {visible.length} of {rows.length}</summary>
            <div className="flex flex-wrap items-end gap-3 mt-3">
                <label className="filter">Contains<input className="field" value={q} onChange={e=>search(e.target.value)}/></label>
                {columns.filter(c=>c.facet).map(c=><label key={c.label} className="filter">{c.label}
                    <select className="field" value={filters[c.label]??""} onChange={e=>setFilters({...filters,[c.label]:e.target.value})}>
                        <option value="">All</option>
                        {[...new Set([...rows.map(row=>String(c.value(row))),filters[c.label]])].filter(Boolean).map(v=><option key={v}>{v}</option>)}
                    </select></label>)}
                <button className="control" onClick={reset}>Clear filters</button>
            </div>
        </details>
        <div className="overflow-x-auto" role="region" aria-label={label} tabIndex={0}>
            <table className="grid-table">
                <thead><tr>{columns.map((c,index)=>{
                    const active = index===sort.index;
                    const Icon = !active?ArrowUpDown:sort.direction===1?ArrowUp:ArrowDown;
                    return <th scope="col" key={c.label} aria-sort={!active?"none":sort.direction===1?"ascending":"descending"}>
                        {c.sortable===false?c.label:<button className="flex items-center gap-2" title="Sort this page" onClick={()=>setSort({index,direction:active?-sort.direction:1})}>
                            {c.label}<Icon aria-hidden size={14}/>
                        </button>}
                    </th>;
                })}</tr></thead>
                <tbody>{visible.map(row=><tr key={row._id}>{columns.map(c=>
                    <td key={c.label} className={c.className}>{c.cell?c.cell(row):c.value(row)}</td>)}</tr>)}</tbody>
            </table>
        </div>
        {!visible.length && <Empty>{rows.length?<><span>No matches on this page.</span><button className="action" onClick={reset}>Clear page filters</button></>:"No records to display."}</Empty>}
    </>;
}
