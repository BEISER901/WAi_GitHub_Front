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

import {QRCodeCanvas} from 'qrcode.react'


import {
    Twitter,
    Facebook
} from "lucide-react"

import { z } from "zod"

const emailSchema = z
  .string()
  .email({ message: "Please enter a valid email address." })

const elementValue = (event, e) => event.target.elements?.[e].value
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
        const clientid = window.location.hash.split("auth")[1].split("_modal")[0]
        // console.log(auth.userInfo?auth.userInfo.clientid == clientid?false:true:false)
        auth.signInWithQR(
            (
                clientid!=""?
                    clientid
                :
                    cookies?.current_client?.id?
                        cookies?.current_client?.id
                    :
                        "auto"
            ),
            qr=>{
                setClientInfo(info=>({...info, qr: qr??null, loading: false}))
            },
            loading=>{

            },
            auth=>{
                console.log(auth)
            },
            (auth.userInfo?auth.userInfo.clientid == clientid?false:true:false)
        )
        // .then(client=>{
        //     console.log(client)
        //     switch(client?.status?.clientProgressStatus){
        //         case "launch":
        //             if(clientid == "")setCookie("current_client", { id: client.id, status: "-", auth: false })
        //         break
        //         case "qr":
        //             setClientInfo(info=>({...info, qr: client.status?.qr??null, loading: false}))
        //         break
        //     }
        //     client.on("status", async client=>{
        //         switch(client?.status?.clientProgressStatus){
        //             case "launch":
        //                 if(window.location.hash.split("auth")[1].split("_modal")[0] == "")setCookie("current_client", { id: client.id, status: "-", auth: false })
        //             break
        //             case "qr":
        //                 setClientInfo(info=>({...info, qr: client.status.qr??null, loading: false}))
        //             break
        //             case "set_socket_state":
        //                 setIsLoading(true)
        //                 setClientInfo(info=>({...info, qr: client.status?.qr??null, id: client.id??null, loading: true}))
        //             break
        //         }
        //     })
        //     client.on("auth_success", async clientid=>{
        //         if(window.location.hash.split("auth")[1].split("_modal")[0] == "")removeCookie("current_client")
        //         const { data } = await supabase.from("Clients").select().eq("id", client?.userid??"")
        //         if(!data?.[0]){
        //             await supabase
        //             .from("Clients")
        //             .upsert(
        //                 {
        //                     clientid: client.id, 
        //                     id: client.userid, 
        //                     pushname: client.pushname, 
        //                     status: client.status.clientProgressStatus
        //                 }
        //             ) // Add new client
        //         }else{
        //             client.on("removed", ()=>{                        
        //                 setIsLoading(false)
        //                 window.location.href = "/"
        //             })
        //             if(data[0].clientid != client.id)
        //                 client.removeClient()
        //         }
        //     })
        // })
    }, [])

    return (
        <DialogContent className={isLoading || onlyqr?"flex flex-col justify-center items-center max-w-[250px] md:max-w-[250px] h-[250px] outline-none":" sm:max-w-[600px]"}>
            {
                isLoading?
                    <>
                        <img className="w-[200px]" src="/loading.gif" alt=""/>
                        <DialogDescription className="w-full text-center">
                            Аутефикация...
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
                                    Вход и Регистрация
                                </DialogTitle>
                                :<></>
                            }
                        </DialogHeader>
                        <div className="flex w-full pl-0 pr-0 p-10 gap-[50px] pr-[50px]">                            
                            {
                                !onlyqr?
                                    <DialogDescription>                        
                                        <div className="flex m-4 flex-col gap-2">
                                                <Input onChange={e=>{
                                                    e.target.value="+7 " + (e.target.value.replace(/ /g, "").replace("+7", "").replace(/[^\d]/g, "").split("").map((c, i)=>i==3?" "+c:i==6?" "+c:c).join(""))
                                                }} onBlur={e=>{
                                                    e.target.value=e.target.value.replace(/ /g, "")=="+7"?"":e.target.value
                                                }} maxlength="15" id="phone_number" placeholder="+7 000 000 00000" />
                                                <Button variant="outline" className="mt-2" type="submit">Продолжить</Button>
                                        </div>
                                        <div className="relative my-6 mx-10">
                                            <div className="relative flex justify-center text-xs border-r">
                                                <span className="text-white px-2 text-xs text-muted-foreground">
                                                    Войдите или зарегестрируйтесь с помощью номера телефона или сканировав QR код в WhatsApp.
                                                </span>
                                            </div>
                                        </div>
                                    </DialogDescription>
                                :
                                    <></>
                            }
                            <div className="w-full flex items-center justify-center">
                                {clientInfo.loading?
                                    <div className="mask-loader w-full h-full neon-animation"/>
                                :
                                    <div className="flex justify-center items-center neon-animation p-2 rounded-[20px]">                                        
                                        <QRCodeCanvas size={215} value={clientInfo?.qr}/>
                                        <div>
                                            <svg className="ml-[-130px]" xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 64 64"><path fill="#FFF" d="M6.525 43.936a29.596 29.596 0 0 1-3.039-13.075C3.494 14.568 16.755 1.313 33.05 1.313c7.904.004 15.328 3.082 20.91 8.666 5.581 5.586 8.653 13.01 8.65 20.907-.007 16.294-13.266 29.549-29.558 29.549a29.648 29.648 0 0 1-12.508-2.771L1.391 62.687l5.134-18.751z"></path><path fill="#123033" d="M50.801 13.135c-4.739-4.742-11.039-7.354-17.752-7.357-13.837 0-25.094 11.253-25.099 25.085a25.039 25.039 0 0 0 3.349 12.541l-3.56 12.999 13.304-3.488a25.084 25.084 0 0 0 11.996 3.054h.011c13.83 0 25.088-11.256 25.095-25.087.002-6.703-2.607-13.005-7.344-17.747zM33.05 51.733h-.008a20.866 20.866 0 0 1-10.62-2.906l-.762-.452-7.894 2.07 2.108-7.694-.497-.789a20.802 20.802 0 0 1-3.189-11.097c.004-11.496 9.361-20.85 20.87-20.85a20.73 20.73 0 0 1 14.746 6.115 20.733 20.733 0 0 1 6.104 14.752c-.006 11.497-9.363 20.851-20.858 20.851z"></path><path fill="#123033" d="M25.429 19.26a8.65 8.65 0 0 0-1.028.011 2.352 2.352 0 0 0-.95.255c-.221.114-.427.277-.75.582-.305.288-.481.54-.668.782a6.974 6.974 0 0 0-1.443 4.291l.001.003a8.243 8.243 0 0 0 .844 3.607c1.043 2.307 2.763 4.746 5.035 7.008a24.676 24.676 0 0 0 1.657 1.6 24.145 24.145 0 0 0 9.814 5.229s.751.179 1.391.218c.021.001.04.003.061.003a9.207 9.207 0 0 0 1.422-.033 5.086 5.086 0 0 0 2.129-.59c.423-.225.623-.337.978-.561 0 0 .11-.072.319-.23.345-.257.558-.438.845-.736.211-.22.394-.479.534-.772.2-.417.401-1.213.481-1.874.061-.505.042-.781.036-.952-.011-.275-.238-.558-.487-.678l-1.486-.668s-2.222-.967-3.581-1.587a1.278 1.278 0 0 0-.452-.104c-.341-.021-.723.068-.966.324v-.004c-.013-.001-.182.145-2.031 2.385-.102.122-.341.387-.754.362a1.086 1.086 0 0 1-.185-.029 3.402 3.402 0 0 1-.49-.17c-.316-.134-.427-.185-.643-.278l-.013-.006a15.361 15.361 0 0 1-4.013-2.556 15.88 15.88 0 0 1-.927-.885c-1.074-1.041-1.953-2.148-2.607-3.24-.035-.06-.09-.146-.15-.242-.107-.174-.225-.381-.262-.523-.095-.376.157-.678.157-.678s.622-.68.911-1.05c.278-.356.518-.704.671-.952.301-.484.39-.982.238-1.37a216.767 216.767 0 0 0-2.219-5.215c-.156-.339-.598-.589-1.005-.636a6.284 6.284 0 0 0-.414-.041"></path></svg>
                                        </div>
                                    </div>
                                }
                            </div>    
                        </div>
                    </form>
            }
        </DialogContent>
    )
}