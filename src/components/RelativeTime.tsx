import { useEffect, useState } from "react";
import { auditTime, exact, relative } from "../utils/dateTime";

export default function RelativeTime({value}:{value:string|number|Date}) {
    const [expanded,setExpanded]=useState(false);
    const [now,setNow]=useState(Date.now);
    useEffect(()=>{
        const timer=setInterval(()=>setNow(Date.now()),15000);
        return ()=>clearInterval(timer);
    },[]);
    const label=exact(value);
    if(label==="—") return <>—</>;
    return <button type="button" title={label} aria-pressed={expanded}
        className="cursor-help text-left underline decoration-dotted underline-offset-4"
        onClick={()=>setExpanded(!expanded)}>
        <time dateTime={auditTime(value)}>{expanded?label:relative(value,now)}</time>
    </button>;
}
