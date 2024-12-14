import EventEmitter from 'events'

async function* onUpdateStatusChange(id, abortController) {
    while(true){          
        yield await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${id}/waitForStatusChange`, {
            signal: abortController.signal
        }).then(res=>res.json())
    }
}

class Client extends EventEmitter {
    constructor(clientid, supabase, ws, userid=null){
        super();
        (this as any).id = clientid;
        (this as any).status = null;
        (this as any).userid = userid;
        (this as any).pushname = null;
        (this as any).qr = null;
        (this as any)._abortController = null;
        (this as any).supabase = supabase;
        (this as any).ws = ws;
        (this as any)._token = null;
    }
    _reset(){
        (this as any).id = null;
        (this as any).status = null;
        (this as any).userid = null;
        (this as any).pushname = null;
        (this as any).qr = null;
        (this as any)._abortController = null;  
    }
    async fetchStatus(){
        const client = (this as any);
        const status = await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${client.id}/status`).then(res=>res.json())
        client.qr = status.qr;
        client.status = status;
        client.emit("status", client);
    }
    async removeClient(){
        const client = (this as any);
        const callback = await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${client.id}`, {
            method: "delete"
        })
        client.emit("removed", this)
        this._reset()
    }
    async closeConection(){
        this.ws.close()
    }
    async getClientInfo(selector){
        const client = (this as any);
        return (await client.supabase.from("Clients").select(selector).eq("id", client.userid))?.data[0]
    }
    async setClientInfo(update){
        const client = (this as any);
        return (await client.supabase.from("Clients").update(update).eq("id", client.userid))
    }
    async getChats(){
        const client = (this as any);
        if(client.status.clientProgressStatus == "authenticated" || client.status.clientProgressStatus == "ready"){
            const chats = await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${client.id}/chats`).then(res=>res.json())
            return chats
        }else{
            return false
        }
    }
    async generatePattern(arg){
        const client = (this as any);
        if(client.id){
            return await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${client.id}/generateAdditionally`, {
                method: "post",
                body: JSON.stringify({ arg }),
                headers: {
                    "Content-Type": "application/json"
                }
            }).then(res=>res.text())
        }
    }
    async initialize(){
        const currentClient = (this as any);
        (async ()=> {
            this.ws.addEventListener("message", (message)=>{
                const { status, client_id, _token } = JSON.parse(message.data)
                currentClient.qr = status.qr
                currentClient.status = status
                currentClient.id = client_id
                currentClient._token = _token;
                currentClient.emit("status", currentClient)
            })
            this.ws.send(JSON.stringify({command: "client_connect"}))

            // console.log(socket)            
            // try{
            //     const client = await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${currentClient.id??"auto"}`).then(res=>res.json())
            //     const status = await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${client.id}/status`).then(res=>res.json())
            //     const statusFromSupabase = (await currentClient.supabase.from("Clients").select().eq("clientid", client.id))?.data?.[0]?.status??null
            //     currentClient.qr = status.qr
            //     currentClient.status = {...status, statusFromSupabase}
            //     currentClient.id = client.id
            //     switch(currentClient.status.clientProgressStatus){
            //         case "authenticated":
            //             const clientinfo = await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${currentClient.id??"auto"}/info`).then(res=>res.json())
            //             currentClient.userid = clientinfo.wid._serialized
            //             currentClient.pushname = clientinfo.pushname
            //             currentClient.qr = null
            //             currentClient.status = {...currentClient.status, statusFromSupabase}
            //         break
            //     }
            //     
            //     (async ()=>{
            //         const controller = new AbortController()
            //         currentClient._abortController=controller
            //         const updateGenerator = onUpdateStatusChange(client?.id, currentClient._abortController)
            //         while(true){
            //             const status = (await updateGenerator.next()).value
            //             currentClient.qr = status.qr
            //             currentClient.status = status
            //             // if(update.error){
            //             //     currentClient.status = "-"
            //             //     currentClient.emit("error", currentClient)
            //             // }
            //             switch(currentClient.status.clientProgressStatus){
            //                 case "ready":
            //                     const statusFromSupabase = (await currentClient.supabase.from("Clients").select().eq("clientid", currentClient.id))?.data?.[0]?.status??null
            //                     const clientinfo = await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${currentClient.id??"auto"}/info`)
            //                         .then(res=>res.json())
            //                     currentClient.userid = clientinfo.wid._serialized
            //                     currentClient.pushname = clientinfo.pushname
            //                     currentClient.qr = null
            //                     currentClient.status = {...currentClient.status, statusFromSupabase}
            //                 break
            //             }
            //             currentClient.emit("status", currentClient)
            //         }
            //     })()
            // }catch(e){
            //     console.log(e)
            //     currentClient.status = "-" 
            //     currentClient.emit("status", currentClient)
            // }
        })()
    }
}

export default Client