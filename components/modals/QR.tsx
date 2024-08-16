'use client'

import { Suspense, useState, useEffect } from "react"
import { useCookies } from "react-cookie"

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

export function QR () {
    const [clientInfo, setClientInfo] = useState<any>({})
    const [mount, setMount] = useState(false)
    const [cookie, setCookie] = useCookies(["clients"])
    useEffect(()=>{
        return () => { 
            if(window.location.hash.replace("#", "").split("&").some(hashEl=>hashEl.includes("qr")))fetch("http://localhost:3001/auto").then(res=>res.json()).then(async res=>{
                if(res.qr && res.id){
                    setClientInfo(res)
                    await fetch(`http://localhost:3001/${res.id}/waitReady`).then(res=>res.json()).then(res=>{
                        setCookie("clients", res.id)
                        window.location.hash=`clientimport${res.id}_modal`
                    })
                }
            })
        }
    }, [])
    return(   
        <DialogContent className="flex flex-col items-center max-w-fit md:max-w-fit">
            <DialogTitle className="text-[15px] text-center">
                QR Клиента
            </DialogTitle>
            {
                clientInfo?.qr?
                    <QRCodeSVG  value={clientInfo.qr}/>
                :
                    "Генерация..."
            }
            <DialogDescription className="text-center text-[10px]">
                Отсканируйте QR-код камерой в WhatssApp.
            </DialogDescription>
        </DialogContent>
    )
} 