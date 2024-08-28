import { useState, useEffect } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/use-toast"
import { Separator } from "@/components/ui/separator"

import { useRouter } from "next/navigation"

import { useCookies } from "react-cookie"

import {QRCodeSVG} from 'qrcode.react'

import {
    Twitter,
    Facebook
} from "lucide-react"

import { z } from "zod"

const emailSchema = z
  .string()
  .email({ message: "Please enter a valid email address." })

const elementValue = (event, e) => event.target.elements?.[e].value
const onUpdateStatusChange = async (id, onChange) => {
    let isBreak = false
    while(true){
        if(isBreak)break
        try{await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${id}/waitForStatusChange`).then(res=>res.json()).then(res=>{
            if(onChange(res)){
                isBreak = true
            }
        })}catch(e){
            isBreak = true
        }
    }
}

export const ClientAuth = ({ auth, supabase }) =>{
    const [cookies, setCookie, removeCookie] = useCookies(['current_client'])
    const [clientInfo, setClientInfo] = useState<any>({ qr: null, id: null, loading: true })
    
    const [onlyqr, setOnlyqr] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    const router = useRouter()
    const origin =
        typeof window !== 'undefined' && window.location.origin
            ? window.location.origin
            : ''; 

    useEffect(()=>{
        setOnlyqr(window.location.hash.split("auth")[1].split("_modal")[0] != "")
/*        setIsLoading(window.location.hash.split("auth")[1].split("_modal")[0] != "")*/
        if(window.location.hash.split("auth")[1].split("_modal")[0] != "")setClientInfo(clientInfo=>({...clientInfo, id: window.location.hash.split("auth")[1].split("_modal")[0] }))
        fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${window.location.hash.split("auth")[1].split("_modal")[0]!=""? window.location.hash.split("auth")[1].split("_modal")[0]: cookies?.current_client?.id?cookies?.current_client?.id:"auto"}`).then(async res=>res.json()).then(res=>{
            console.log(res)
            if(window.location.hash.split("auth")[1].split("_modal")[0] == "")setCookie("current_client", { id: res?.id, status: "-", auth: false })
            switch(res.status){
                case "loading":
                    setIsLoading(true)
                    setClientInfo(info=>({...info, qr: res.qr??null, id: res.id??null, loading: true}))
                    if(window.location.hash.split("auth")[1].split("_modal")[0] == "")setCookie("current_client", { id: res?.id, status: "loading", auth: true })
                break
                case "qr":
                    setClientInfo(info=>({...info, qr: res.qr??null, loading: false}))
                    if(window.location.hash.split("auth")[1].split("_modal")[0] == "")setCookie("current_client", { id: res?.id, status: "qr", auth: false })
                break
                case "ready":
                    if(window.location.hash.split("auth")[1].split("_modal")[0] != ""){
                        auth.SetStatusByClientID(res.id, "ready").then(()=>{                            
                            setIsLoading(false)
                            setClientInfo(info=>({...info, loading: false}))
                        })
                        return
                    }
                    fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${res.id}/info`).then(res=>res.json()).then(async info=>{
                        if(window.location.hash.split("auth")[1].split("_modal")[0] == "")removeCookie("current_client")
                        if(auth.userInfo){
                            await auth.CreateAccountWithID(res.id, info.wid.user, info.pushname)
                            await auth.AccountLink({clientid: res.id, id: info.wid.user, pushname: info.pushname})
                        }else{
                            await auth.SignUpWithID(res.id, info.wid.user, info.pushname)
                        }
                        setIsLoading(false)
                        setClientInfo(info=>({...info, loading: false}))
/*                            window.location.hash = `import${res.id}_modal`*/
                    })
                break
            }
            onUpdateStatusChange(res?.id, (res)=>{
                switch(res.status){
                    case "loading":
                        setIsLoading(true)
                        setClientInfo(info=>({...info, qr: res.qr??null, id: res.id??null, loading: true}))
                        if(window.location.hash.split("auth")[1].split("_modal")[0] == "")setCookie("current_client", { id: res?.id, status: "loading", auth: true })
                    break
                    case "qr":
                        setClientInfo(info=>({...info, qr: res.qr??null, loading: false}))
                        if(window.location.hash.split("auth")[1].split("_modal")[0] == "")setCookie("current_client", { id: res?.id, status: "qr", auth: false })
                    break
                    case "ready":
                        fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${res.id}/info`).then(res=>res.json()).then(async info=>{
                            if(window.location.hash.split("auth")[1].split("_modal")[0] == "")removeCookie("current_client")
                            if(window.location.hash.split("auth")[1].split("_modal")[0] != ""){
                                await auth.SetStatusByClientID(res.id, "ready")
                                setIsLoading(false)
                                setClientInfo(info=>({...info, loading: false}))
                                return
                            }
                            if(auth.userInfo){
                                await auth.CreateAccountWithID(res.id, info.wid.user, info.pushname)
                                await auth.AccountLink({clientid: res.id, id: info.wid.user, pushname: info.pushname})
                            }else{
                                await auth.SignUpWithID(res.id, info.wid.user, info.pushname)
                            }
                            setIsLoading(false)
                            setClientInfo(info=>({...info, loading: false}))
/*                            window.location.hash = `import${res.id}_modal`*/
                        })
                    break
                }
            })
        })
    }, [])

    return (
        <DialogContent className={isLoading || onlyqr?"flex flex-col justify-center items-center max-w-[250px] md:max-w-[250px] h-[250px]":"sm:max-w-[425px]"}>
            {
                isLoading?
                    <>
                        <img className="w-[200px]" src="/loading.gif" alt=""/>
                        <DialogDescription className="w-full text-center">
                            Пожалуйста подождите...
                        </DialogDescription> 
                    </>
                :
                    <form onSubmit={async event=>{
                        event.preventDefault()

                        if(elementValue(event, 'phone_number').length == 15){
                            await auth.SignInWithID(elementValue(event, 'phone_number').replace(/ /g, "").replace(/[^\d]/g, ""))
                        }
                    }}>
                        <DialogHeader>
                            {
                                !onlyqr?
                                <DialogTitle>
                                    Вход по номеру телефона
                                </DialogTitle>
                                :<></>
                            }
                            {
                                !onlyqr?
                                    <DialogDescription >                        
                                        <div className="flex m-4 flex-col gap-2">
                                                <Input onChange={e=>{
                                                    e.target.value="+7 " + (e.target.value.replace(/ /g, "").replace("+7", "").replace(/[^\d]/g, "").split("").map((c, i)=>i==3?" "+c:i==6?" "+c:c).join(""))
                                                }} onBlur={e=>{
                                                    e.target.value=e.target.value.replace(/ /g, "")=="+7"?"":e.target.value
                                                }} maxlength="15" id="phone_number" placeholder="+7 000 000 00000" />
                                                <Button variant="outline" className="mt-2" type="submit">Продолжить</Button>
                                        </div>
                                        <div className="relative my-6 mx-10">
                                            <div className="absolute inset-0 flex items-center">
                                                <span className="w-full border-t" />
                                            </div>
                                            <div className="relative flex justify-center text-xs ">
                                                <span className="bg-background px-2 text-xs text-muted-foreground">
                                                    или зарегестрируйтесь по QR коду
                                                </span>
                                            </div>
                                        </div>
                                    </DialogDescription>
                                :
                                    <></>
                            }
                            <div className="w-full flex items-center justify-center">
                                {clientInfo.loading?
                                    <img className="mt-[-50px] w-[200px]" src="/loading.gif" alt=""/>
                                :
                                    <QRCodeSVG size={170} value={clientInfo?.qr}/>
                                }
                            </div>    
                        </DialogHeader>
                    </form>
            }
        </DialogContent>
    )
}