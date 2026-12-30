import { useEffect, useRef } from "react";
import { useConfirmation } from "../store/confirmation";
import { ShieldAlert } from "lucide-react";

export default function Confirmation() {
    const request = useConfirmation(state=>state.request);
    const ref = useRef<HTMLDialogElement>(null);
    useEffect(()=>{
        if (!request) return;
        const dialog = ref.current!;
        dialog.showModal();
        return ()=>{ dialog.close(); request.finish(false); };
    },[request]);
    return <dialog ref={ref} className="panel w-md m-auto p-6 space-y-5" aria-labelledby="confirm-title" aria-describedby="confirm-detail"
        onCancel={()=>request?.finish(false)}>
        <h2 id="confirm-title" className="text-xl flex gap-3 items-center"><ShieldAlert className="text-amber-600"/>Confirm action</h2>
        <p id="confirm-detail" className="break-words">{request?.message}</p>
        <div className="flex justify-end gap-3">
            <button className="control" onClick={()=>request?.finish(false)}>Cancel</button>
            <button className="primary" onClick={()=>request?.finish(true)}>Confirm</button>
        </div>
    </dialog>;
}
