import EventEmitter from 'events'

async function* onUpdateStatusChange(id, abortController) {
    while(true){          
        yield await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${id}/waitForStatusChange`, {
            signal: abortController.signal
        }).then(res=>res.json())
    }
}

class Client extends EventEmitter {
    constructor(clientid, supabase, userid=null){
        super()
        this.id = clientid
        this.status = null
        this.userid = userid
        this.pushname = null
        this.qr = null
        this._abortController = null
        this.supabase = supabase
    }
    _reset(){
        this.id = null
        this.status = null
        this.userid = null
        this.pushname = null
        this.qr = null
        this._abortController = null  
    }
    async fetchStatus(){
        const status = await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${this.id}/status`).then(res=>res.json())
        this.qr = status.qr
        this.status = status
        this.emit("status", this);
    }
    async removeClient(){
        const callback = await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${this.id}`, {
            method: "delete"
        }).then(res=>res.json())
        this.emit("removed", this)
        _reset()
    }
    async getClientInfo(selector){
        return (await this.supabase.from("Clients").select(selector).eq("id", this.userid))?.data[0]
    }
    async setClientInfo(update){
        return (await this.supabase.from("Clients").update(update).eq("id", this.userid))
    }
    async getChats(){
        if(this.status == "authenticated"){
            const chats = await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${this.id}/chats`).then(res=>res.json())
            return chats
        }else{
            return false
        }
    }
    async generatePattern(arg){
        if(this.id){
            return await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${this.id}/generateAdditionally`, {
                method: "post",
                body: JSON.stringify({ arg }),
                headers: {
                    "Content-Type": "application/json"
                }
            }).then(res=>res.text())
        }
    }
    async initialize(){
        (async ()=> {
            try{
                const client = await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${this.id??"auto"}`).then(res=>res.json())
                const status = await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${client.id}/status`).then(res=>res.json())
                const statusFromSupabase = (await this.supabase.from("Clients").select().eq("clientid", client.id))?.data?.[0]?.status??null
                this.qr = status.qr
                this.status = {...status, statusFromSupabase}
                this.id = client.id
                switch(this.status.clientProgressStatus){
                    case "authenticated":
                        const clientinfo = await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${this.id??"auto"}/info`).then(res=>res.json())
                        this.userid = clientinfo.wid._serialized
                        this.pushname = clientinfo.pushname
                        this.qr = null
                        this.status = {...this.status, statusFromSupabase}
                    break
                }
                this.emit("status", this);
                (async ()=>{
                    const controller = new AbortController()
                    this._abortController=controller
                    const updateGenerator = onUpdateStatusChange(client?.id, this._abortController)
                    while(true){
                        const status = (await updateGenerator.next()).value
                        this.qr = status.qr
                        this.status = status
                        // if(update.error){
                        //     this.status = "-"
                        //     this.emit("error", this)
                        // }
                        switch(this.status.clientProgressStatus){
                            case "ready":
                                const statusFromSupabase = (await this.supabase.from("Clients").select().eq("clientid", this.id))?.data?.[0]?.status??null
                                const clientinfo = await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${this.id??"auto"}/info`)
                                    .then(res=>res.json())
                                this.userid = clientinfo.wid._serialized
                                this.pushname = clientinfo.pushname
                                this.qr = null
                                this.status = {...this.status, statusFromSupabase}
                            break
                        }
                        this.emit("status", this)
                    }
                })()
            }catch(e){
                console.log(e)
                this.status = "-" 
                this.emit("status", this)
            }
        })()
    }
}

export default Client