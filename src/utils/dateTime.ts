import { Temporal } from "@js-temporal/polyfill";

export const locale = "en-IN";
export const organizationZone = "Asia/Kolkata";
export type Display = { brand:string; logo:string; zone:string; dateStyle:string; clock:string };
let display = { zone:organizationZone, dateStyle:"standard", clock:"24" };
export function configureDisplay(value?: Display) {
    display = value ? { zone:value.zone, dateStyle:value.dateStyle, clock:value.clock }
        : { zone:organizationZone, dateStyle:"standard", clock:"24" };
}
const missing = "—";
type Timestamp = string | Date | number | undefined | null;
const two = (value:number) => String(value).padStart(2,"0");
const months = Array.from({length:12},(_,i)=>new Intl.DateTimeFormat(locale,{
    month:"short",timeZone:"UTC",
}).format(Date.UTC(2024,i,1)).slice(0,3));

// Plain calendar dates are not midnight instants. Never parse unzoned timestamps as browser time.
function instant(value:Timestamp) {
    try {
        if (value == null) return null;
        return typeof value==="string" ? Temporal.Instant.from(value) : Temporal.Instant.fromEpochMilliseconds(+value);
    } catch { return null; }
}

function local(value:Timestamp,zone=organizationZone) {
    try { return instant(value)?.toZonedDateTimeISO(zone); }
    catch { return undefined; }
}

export function date(value:Timestamp,zone=display.zone) {
    try {
        const d=typeof value==="string" && /^\d{4}-\d\d-\d\d$/.test(value)
            ? Temporal.PlainDate.from(value) : local(value,zone);
        if (d && display.dateStyle==="iso") return String(d.year).padStart(4,"0")+"-"+two(d.month)+"-"+two(d.day);
        if (d && display.dateStyle==="long") return d.toLocaleString(locale,{day:"2-digit",month:"long",year:"numeric"});
        return d ? two(d.day)+" "+months[d.month-1]+" "+String(d.year).padStart(4,"0") : missing;
    } catch { return missing; }
}

export function time(value:Timestamp,zone=display.zone,seconds=false) {
    const d=local(value,zone);
    if (!d) return missing;
    const twelve=display.clock==="12";
    return two(twelve ? d.hour%12 || 12 : d.hour)+":"+two(d.minute)+(seconds?":"+two(d.second):"")
        +(twelve ? d.hour<12 ? " AM" : " PM" : "");
}
export const detailedTime=(v:Timestamp)=>time(v,display.zone,true);
export function exact(value:Timestamp,zone=display.zone) {
    const day=date(value,zone), clock=time(value,zone,true);
    return clock===missing ? missing : day+", "+clock+" "+zone;
}
export function tableTime(value:Timestamp) {
    const d=local(value,display.zone);
    if(display.dateStyle!=="standard") return d ? date(value)+", "+time(value) : missing;
    return d ? two(d.day)+" "+months[d.month-1]+", "+time(value) : missing;
}
export const auditTime=(value:Timestamp)=>instant(value)?.toString({smallestUnit:"millisecond"})??missing;
export const exportDate=(value:Timestamp)=>local(value)?.toPlainDate().toString()??missing;
export const localInput=(value:Timestamp,zone=organizationZone)=>
    local(value,zone)?.toPlainDateTime().toString({smallestUnit:"minute"})??"";
export function toUTC(value:string,zone=organizationZone) {
    try {
        if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value)) return undefined;
        return Temporal.PlainDateTime.from(value).toZonedDateTime(zone,{disambiguation:"reject"})
            .toInstant().toString({smallestUnit:"millisecond"});
    } catch { return undefined; }
}
export function boundary(day:string|null,offset=0) {
    try {
        if(!day || !/^\d{4}-\d\d-\d\d$/.test(day)) return undefined;
        return Temporal.PlainDate.from(day).add({days:offset}).toZonedDateTime(organizationZone)
            .toInstant().toString({smallestUnit:"millisecond"});
    } catch { return undefined; }
}
export function monthInfo(month:string) {
    try {
        const first=Temporal.PlainYearMonth.from(month).toPlainDate({day:1});
        return {offset:first.dayOfWeek-1,count:first.daysInMonth,
            label:first.toLocaleString(locale,{month:"long",year:"numeric"})};
    } catch { return {offset:0,count:0,label:missing}; }
}
export function duration(ms:number|null|undefined) {
    if(ms==null || !Number.isFinite(ms) || ms<0) return missing;
    if(ms<60000) return ms===0?"0m":Math.round(ms)/1000+"s";
    const hours=Math.floor(ms/3600000);
    return (hours?hours+"h ":"")+Math.floor(ms/60000%60)+"m";
}
export function elapsed(start:Timestamp,end:Timestamp) {
    const a=instant(start), b=instant(end);
    return a && b ? Math.max(0,b.epochMilliseconds-a.epochMilliseconds) : undefined;
}
export function relative(value:Timestamp,now=Date.now()) {
    const at=instant(value);
    if(!at) return missing;
    const diff=now-at.epochMilliseconds;
    if(Math.abs(diff)<60000) return "Just now";
    const minutes=Math.floor(Math.abs(diff)/60000);
    const span=minutes<60?minutes+"m":minutes<1440?Math.floor(minutes/60)+"h":Math.floor(minutes/1440)+"d";
    return diff<0?"in "+span:span+" ago";
}

export function scheduleTime(minutes:number) {
    return Number.isInteger(minutes) && minutes>=0 && minutes<=1440
        ? two(Math.floor(minutes/60)%24)+":"+two(minutes%60) : missing;
}
export function scheduleMinutes(clock:string) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(clock)) return NaN;
    return Number(clock.slice(0,2))*60+Number(clock.slice(3));
}
