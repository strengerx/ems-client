import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, useReport } from "../../services/operations";
import { authHeaders } from "../../utils/authHeader";
import { Status } from "../../components/Operations";

import { labels, type Classification } from "./classifications";
type Rule = { app: string; category?: string; classification: Classification };
type Config = { scope: string; revision: number; minutes: number | null; rules: Rule[] };

function Editor({ initial }: { initial: Config }) {
    const [revision, setRevision] = useState(initial.revision);
    const [rules, setRules] = useState(initial.rules);
    const [minutes, setMinutes] = useState(initial.minutes?.toString() ?? "");
    const client = useQueryClient();
    const save = useMutation({
        mutationFn: () => api.patch("productivity/config", {
            ...initial, revision, minutes: minutes ? Number(minutes) : null,
            rules: rules.map(r => ({ ...r, app: r.app.trim(), category: r.category?.trim() || undefined })),
        }, authHeaders()),
        onSuccess: async response => {
            setRevision(response.data.data.revision);
            await Promise.all(["productivity", "productivity/config"].map(path =>
                client.invalidateQueries({ queryKey: ["operations", path] })));
        },
    });
    const duplicate = new Set(rules.map(r => r.app.trim().toLowerCase())).size !== rules.length;
    function update(index: number, fields: Partial<Rule>) {
        setRules(rules.map((r, i) => i === index ? { ...r, ...fields } : r));
    }
    return <form className="space-y-3" onChange={() => save.reset()} onSubmit={e => { e.preventDefault(); save.mutate(); }}>
        <fieldset disabled={save.isPending} className="space-y-3">
        <p className="muted">Exact application names, case insensitive. Department entries replace organization rules. Remove an entry to inherit again. Save before changing scope. Changes apply to past reports too.</p>
        <label className="filter max-w-xs">Target minutes per completed shift
            <input type="number" className="field" min={1} max={1440} value={minutes}
                placeholder={initial.scope === "organization" ? "Default: 480" : "Use organization target"}
                onChange={e => setMinutes(e.target.value)}/>
        </label>
        {rules.map((rule, i) => <div key={i} className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4 items-end">
            <label className="filter">Application name<input className="field" required minLength={2} maxLength={128}
                placeholder="code.exe" value={rule.app} onChange={e => update(i, { app: e.target.value })}/></label>
            <label className="filter">Category<input className="field" maxLength={50} placeholder="Automatic"
                value={rule.category ?? ""} onChange={e => update(i, { category: e.target.value })}/></label>
            <label className="filter">Classification<select aria-label="Classification" className="field capitalize" value={rule.classification}
                onChange={e => update(i, { classification: e.target.value as Classification })}>
                {labels.map(label => <option key={label} value={label}>{label}</option>)}
            </select></label>
            <button type="button" className="control" onClick={() => { save.reset(); setRules(rules.filter((_, j) => j !== i)); }}>Remove rule</button>
        </div>)}
        {duplicate && <p role="alert">Only one rule per application is allowed in this scope.</p>}
        {save.isSuccess && <p role="status">Settings saved.</p>}
        {save.isError && <p role="alert">Could not save. Check executable names and reload if another administrator changed these settings.</p>}
        <div className="flex flex-wrap gap-2">
            <button type="button" className="control" disabled={rules.length >= 250}
                onClick={() => { save.reset(); setRules([...rules, { app: "", classification: "neutral" }]); }}>Add rule</button>
            <button className="primary" disabled={duplicate || save.isPending}>Save rules and target</button>
        </div>
        </fieldset>
    </form>;
}

export default function ProductivityRules({ departments }: { departments: { _id: string; name: string }[] }) {
    const [scope, select] = useState("organization");
    const query = useReport<Config>("productivity/config", { scope });
    return <details className="panel p-5 space-y-4">
        <summary className="cursor-pointer font-semibold">Classification rules and working-hour targets</summary>
        <label className="filter max-w-xs">Rule scope
            <select className="field" value={scope} onChange={e => select(e.target.value)}>
                <option value="organization">Organization</option>
                {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
        </label>
        <Status query={query}/>
        {query.data && <Editor key={scope} initial={query.data}/>}
    </details>;
}
