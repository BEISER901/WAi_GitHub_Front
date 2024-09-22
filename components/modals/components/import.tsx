'use client'

import { Suspense, useState, useEffect, memo } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"

import Image from "next/image"

import {
    BoxSelect,
    Square
} from "lucide-react"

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

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { createClient } from '@/utils/supabase/client'

let observer:any = null
if(typeof window !== "undefined"){    
    observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(async n => {
            if(n.isIntersecting){
                if(!n.target.classList.contains("loaded")){
                    const url = (await fetch(n.target["data-url-fetch"]).then(data=>data.json()))?.url
                    if(url && url!=""){
                        (n.target as HTMLImageElement).src = url
                    }  
                    n.target.classList.add("loaded")
                }
            }
        });
    }, {
      threshold: 0.5
    })
}

const Chat = ({chat, setChats, idx, clientid}) => {
    return (
        <div onClick={()=>{
            setChats(chats=>chats.map((chat, oldIdx)=>(oldIdx==idx?{...chat, isChecked: !chat.isChecked}:chat)))
        }} className={`items-top h-[50px] p-2 pl-0 flex items-center space-x-2 cursor-pointer w-full unanimate ${chat.isChecked?"":"opacity-50"}`}>
            <div className="h-[40px] w-[40px] relative">
                <Image className="rounded-full" ref={ref=>{
                    if(ref){
                        ref["data-url-fetch"] = `${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${clientid}/pic/${chat.serialized}`
                        observer.observe(ref)
                    }
                }} fill src="/default_user.jpg" alt=""/>
            </div>
            <div className="grid gap-1.5 leading-none grow">
                <p
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 w-[129px]"
                >
                    {chat.name}
                </p>
                <p className="text-sm text-muted-foreground w-[129px]">
                    {chat.userId}
                </p>
          </div>
        </div>
    )
}

export function Import ({ setChats, chats, auth, supabase, setLoading, loading, clientid }) {
    const [checkAll, setCheckAll] = useState(true)
    
    useEffect(()=>{
        if(clientid && auth.isLoaded)fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${clientid}/chats`).then(async res=>{
            try{
                const resJson = await res.json()
                setChats(resJson.map(chat=>{
                    const newChat = chat
                    chat.isChecked = false
                    return chat
                })) 
                setLoading(loadingInfo=>({...loadingInfo, isloading: false}))
            }catch(e){                
                await auth.SetStatusByClientID(clientid, "qr")
            }
        })
    }, [clientid, auth.isLoaded]) 
    return( 
        loading.isloading?
            <>
                <img className="w-[200px]" src="/loading.gif" alt=""/>
                <DialogDescription className="overflow-hidden w-full text-center">
                    {loading.text}
                </DialogDescription> 
            </>
        :  
            <form onSubmit={async event=>{
                    event.preventDefault()
                    setLoading({text: "Обновление подробностей...", isloading: true})
                    await supabase.from("AI_Examples").update({additionally: (event.target as any).additionally}).eq("clientid", clientid)
                    setLoading({text: "Отправка данных...", isloading: true})
                    await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${clientid}/init`, {
                        method: 'POST',
                        body: JSON.stringify({filter: chats.filter(chat=>!chat.isChecked).map(chat=>(chat.serialized))}),
                        headers: {
                            "Content-Type": "application/json"
                        }
                    })
                    .then(res=>res.json())
                    .then(async info=>{
                        await auth.SetStatusByClientID(info.id, "authenticated")
                        setLoading(loadingInfo=>({...loadingInfo, isloading: false}))
                    })            
                }}>
                <div className="flex w-full h-[250px]">
                    <div className="flex flex-col h-full"> 
                        <div className="w-full flex mb-5 cursor-pointer">
                            <p className="text-[12px]">Все чаты</p>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button className="text-[10px] p-[5px] h-[20px] ml-auto w-[70px] leading-3 rounded-[10px]">Выбрать</Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-56">
                                    <DropdownMenuLabel>Действия с чатами</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                        <DropdownMenuGroup>
                                            <DropdownMenuItem onClick={()=>{
                                                setChats(chats=>chats.map((chat, oldIdx)=>({...chat, isChecked: true})))
                                            }} className="cursor-pointer">
                                                <Square className="mr-2 h-4 w-4" />
                                                <span>Выделить все</span>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={()=>{
                                                setChats(chats=>chats.map((chat, oldIdx)=>({...chat, isChecked: false})))
                                            }} className="cursor-pointer">
                                                <Square className="mr-2 h-4 w-4" />
                                                <span>Отменить выделение</span>
                                            </DropdownMenuItem>
                                        </DropdownMenuGroup>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>                       
                        <div className="flex flex-col overflow-y-auto overflow-x-hidden w-[200px] h-full text-[10px]">
                            {
                                chats.length == 0?
                                    "Загрузка чатов..."
                                :

                                chats.map((chat, idx)=>{
                                    return (
                                        <Chat key={idx} chat={chat} setChats={setChats} idx={idx} clientid={clientid}/>
                                    )
                                })
                            }
                        </div>
                        <Button className="w-full" type="submit">Сохранить</Button>
                    </div>
                </div>
            </form>
    )
} 