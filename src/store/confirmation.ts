import { create } from "zustand";

type Request = {message:string;finish:(accepted:boolean)=>void};
export const useConfirmation = create<{request:Request|null}>(()=>({request:null}));

export function confirmAction(message:string):Promise<boolean> {
    if (useConfirmation.getState().request) return Promise.resolve(false);
    return new Promise(resolve=>{
        function finish(accepted:boolean) {
            if (useConfirmation.getState().request?.finish === finish) useConfirmation.setState({request:null});
            resolve(accepted);
        }
        useConfirmation.setState({request:{message,finish}});
    });
}
