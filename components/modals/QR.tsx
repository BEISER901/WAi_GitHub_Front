'use client'

import { Suspense, useState, useEffect } from "react"

import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import { createClient } from '@/utils/supabase/client'
import {QRCodeSVG} from 'qrcode.react'

export function QR ({ clientinfo, auth, supabase }) {
/*    const [clientInfo, setClientInfo] = useState<any>({})*/
/*    const [mount, setMount] = useState(false)*/
/*    useEffect(()=>{
        return () => { 
            if(window.location.hash.replace("#", "").split("&").some(hashEl=>hashEl.includes("qr")))fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${clientid}`).then(res=>res.json()).then(async res=>{
                if(res.qr && res.id){
                    setClientInfo(res)
                    await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${res.id}/waitReady`).then(res=>res.json()).then(async res=>{
                        await supabase.from("Clients").update({ status: "import" }).eq("clientid", res.id)
                    })
                }
            })
        }
    }, [])*/
    return(   
        <DialogContent className="flex flex-col items-center max-w-fit md:max-w-fit">
            <DialogTitle className="text-[15px] text-center">
                { clientinfo.id? `Клиент ${clientinfo.id}`: 'Пожалуйста подождите...' }
            </DialogTitle>
            {
                clientinfo?.qr?
                    <QRCodeSVG  value={clientinfo.qr}/>
                :
                    "Генерация..."
            }
            <DialogDescription className="text-center text-[10px]">
                Отсканируйте QR-код камерой в WhatssApp.
            </DialogDescription>
        </DialogContent>
    )
} 