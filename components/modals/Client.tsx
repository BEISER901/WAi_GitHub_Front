'use client'

import { Suspense, useState, useEffect } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

import { createClient } from '@/utils/supabase/client'

import { QR } from '@/components/modals/QR'
import { ClientImport } from '@/components/modals/ClientImport'


const waitQRUpdate = async (clientId, updateFunc) => {
    while(true){
        try{updateFunc(await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${clientId}/waitQR`).then(res=>res.json()))}catch(e){break}
    }
}

export function Client (
    { 
        supabase,
        auth 
    }
) {
    const [loading, setLoading] = useState(true)
    const [clientInfo, setClientInfo] = useState<any>({})
    useEffect(()=>{
        return () => {
            if(window.location.hash?.split("client")[1]?.split("_modal")[0]!=undefined)fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${window.location.hash?.split("client")[1]?.split("_modal")[0]=="new"?"auto":window.location.hash?.split("client")[1]?.split("_modal")[0]}`).then(res=>res.json()).then(async (res: any)=>{
                if(res?.qr) {
                    const isHas = await (async ()=>{
                        const { data } = await supabase.from("Clients").select("userid").eq("userid", auth.userSession.user.id)
                        return data.userid?true:false
                    })()
                    if(!isHas && res.id!=undefined)await supabase.from("Clients").insert({ clientid: res.id, userid: auth.userSession.user.id, status: "qr" })
                    setClientInfo({id: res?.id, qr: res?.qr, status: 'qr'})
                    fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${res.id}/waitReady`).then((res: any)=>{
                        supabase.from("Clients").update({status: "import"}).eq("userid", auth.userSession.user.id)
                        setClientInfo({id: res?.id, status: 'import'})
                    })
                    waitQRUpdate(res.id, (res:any)=>{
                        setClientInfo({id: res?.id, qr: res?.qr, status: 'qr'})
                    })
                }else {
                    const {data} = await supabase.from("Clients").select("status").eq("clientid", res?.id)
                    setClientInfo({id: res?.id, status: data[0].status})
                }
                setLoading(false)
            })
        }
    }, []) 
    return(   
        loading?
            <DialogContent className="flex flex-col items-center max-w-fit md:max-w-fit">
                Подключение к клиенту...
            </DialogContent>
        :clientInfo.status == "qr"?
            <QR clientinfo={clientInfo} supabase={supabase} auth={auth}/>
        :clientInfo.status == "import"?
            <ClientImport clientinfo={clientInfo} supabase={supabase} auth={auth}/>
        : <div/>
    )
} 