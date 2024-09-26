'use client'

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"

import {
    Power
} from "lucide-react"

import {
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"

import {
    General
} from "./components/general"
import {
    Import
} from "./components/import"
import {
    OffOnClient
} from "./components/offonclient"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import { useHash } from "@/components/hooks/useHash"

const hashclientid = () => window.location.hash.split("client")?.[1]?.split("_modal")?.[0]

export function Client ({ auth, supabase }) {
    const { hash } = useHash()
    const [chats, setChats] = useState<any[]>([])
    const [loading, setLoading] = useState({ text: "Загрузка клиента...", isloading: true })
    const [clientActive, setClientActive] = useState(true)
    const [filterChecked, setFilterChecked] = useState(false)

    useEffect(()=>{
        if(auth.isLoaded && auth.getClient(hashclientid())){
            auth.getClient(hashclientid()).getClientInfo("active").then(({active})=>{
                setClientActive(active)
            })
        }
    }, [auth.isLoaded, auth.WAClients]) 

    const Title = () =>
        <DialogTitle className="text-[13px] text-center">
            <Tabs value={hash.replace("#", "").split("&").filter(el=>el!='')[1]??"general"} onValueChange={(value:string)=>{
                window.location.hash = (()=>{
                    const hashArray = window.location.hash.replace("#", "").split("&").filter(el=>el!='')
                    if(hashArray[1]){
                        hashArray[1] = value
                    }else{
                        hashArray.push(value)
                    }
                    return hashArray.join("&")
                })()
            }} className="w-[400px]">
                <TabsList>
                    <TabsTrigger value="general">Общее</TabsTrigger>
                    <TabsTrigger value="" onClick={()=>{
                        window.location.href="full-settings#questionnaire"
                    }}>ИИ Анкета</TabsTrigger>
                    <TabsTrigger value="offonclient">Вкл./Выкл. клиент</TabsTrigger>
                </TabsList>
            </Tabs>
        </DialogTitle>

    const Overlay = () => 
        <div className="absolute flex w-full mt-[-20px] ml-[10px]">
            <div className="tooltip">                  
                {
                    clientActive?
                        <Button className="text-[13px] p-[5px] h-[30px] w-[30px] bg-green-500 hover:bg-opacity-75 hover:bg-green-500" onClick={async ()=>{
                            await auth.ChangeActiveClientByID(window.location.hash.split("client")[1].split("_modal")[0], false)
                            setClientActive(false)
                        }}><Power/></Button>
                    :
                        <Button className="text-[13px] p-[5px] h-[30px] w-[30px] bg-red-500 hover:bg-opacity-75 hover:bg-red-500" onClick={async ()=>{
                            await auth.ChangeActiveClientByID(window.location.hash.split("client")[1].split("_modal")[0], true)
                            setClientActive(true)
                        }}><Power/></Button>
                }
                <span className="tooltiptext">{clientActive?"Выключить":"Включить"}</span>
            </div>
        </div>

    return(   
        <DialogContent className={loading.isloading?"overflow-hidden outline-none flex flex-col justify-center items-center max-w-[250px] md:max-w-[250px] h-[250px]":"flex flex-col items-center max-w-full lg:w-fit max-h-[100vh]"}>
            {
                !loading.isloading?
                    <>
                        <Overlay/>
                        <Title/>
                    </>
                : <></>
            }
            {
                {
                    general: <General {...{filterChecked, setFilterChecked, setChats, chats, auth, supabase, setLoading, loading, clientActive, setClientActive, clientid: hash.split("client")?.[1]?.split("_modal")?.[0] }}/>,
                    import: <Import {...{ setChats, chats, auth, supabase, setLoading, loading, clientid: hash.split("client")?.[1]?.split("_modal")?.[0] }}/>,
                    offonclient: <OffOnClient {...{ clientActive, setClientActive, auth, clientid: hash.split("client")?.[1]?.split("_modal")?.[0], setLoading, loading }}/>
                }[hash.replace("#", "").split("&").filter(el=>el!='')[1]??"general"]
            }
        </DialogContent>
    )
} 