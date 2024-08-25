'use client'

import { Suspense, useState, useEffect, memo } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"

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



const Chat = ({checkAll, setCheckAll, chat, setChats, idx}) => {
    const [checked, setChecked] = useState(true)
    useEffect(()=>{
        setChecked(chat.isChecked)
        if(!chat.isChecked && checkAll)setCheckAll(false)
    }, [chat.isChecked])
    return (
        <div key={chat.userId} className="items-top flex space-x-2 cursor-pointer">
          <Checkbox id={chat.userId} checked={checked} onCheckedChange={(checked)=>{
            setCheckAll(false)
            setChecked(checked as boolean)
            setChats(chats=>chats.map((chat, oldIdx)=>(oldIdx==idx?{...chat, isChecked: checked}:chat)))
          }} />
          <label className="cursor-pointer" htmlFor={chat.userId}>
              <div className="grid gap-1.5 leading-none">
                <p
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {chat.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {chat.userId}
                </p>
              </div>
          </label>
        </div>
    )
}

const ChatMemo = memo(Chat)

export function ClientImport ({ auth, supabase }) {
    const [checkAll, setCheckAll] = useState(true)
    const [chats, setChats] = useState<any[]>([])
    const [loading, setLoading] = useState({ text: "Загрузка чатов...", isloading: true })
    useEffect(()=>{
        fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${window.location.hash.split("import")[1].split("_modal")[0]}/chats`).then(async res=>{
            try{
                const resJson = await res.json()
                setChats(resJson.map(chat=>{
                    const newChat = chat
                    chat.isChecked = false
                    return chat
                })) 
                setLoading(loadingInfo=>({...loadingInfo, isloading: false}))
            }catch(e){                
                await auth.SetStatusByClientID(window.location.hash.split("import")[1].split("_modal")[0], "qr")
            }
        })
    }, []) 
    return(   
        loading.isloading?
            <DialogContent className={loading.isloading?"flex flex-col justify-center items-center max-w-[250px] md:max-w-[250px] h-[250px]":"sm:max-w-[425px]"}>
                <img className="w-[200px]" src="/loading.gif" alt=""/>
                <DialogDescription className="w-full text-center">
                    {loading.text}
                </DialogDescription> 
            </DialogContent>
        :
        <DialogContent className="flex flex-col items-center">
            <DialogTitle className="text-[13px] text-center">
                Выберите Ваши чаты на которых ИИ будет обучаться
            </DialogTitle>
            <div className="flex w-full h-[250px]">
                <form onSubmit={async event=>{
                        event.preventDefault()
                        setLoading({text: "Импортирование чатов пожалуйста подождите...", isloading: true})
                        await fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${window.location.hash.split("import")[1].split("_modal")[0]}/init`, {
                            method: 'POST',
                            body: JSON.stringify({filter: chats.filter(chat=>!chat.isChecked).map(chat=>(chat.serialized))}),
                            headers: {
                                "Content-Type": "application/json"
                            }
                        })
                        .then(res=>res.json())
                        .then(async info=>{
                            await auth.SetStatusByClientID(info.id, "ready")
                            setLoading(loadingInfo=>({...loadingInfo, isloading: false}))
                        })                    
                    }} className="flex flex-col h-full">                    
                    <div className="w-full flex">
                        <Checkbox id="check-all" checked={checkAll} onCheckedChange={(checked)=>{
                            setChats(chats=>chats.map(chat=>({...chat, isChecked: checked})))
                            setCheckAll(checked as boolean)
                        }} />
                      <label className="cursor-pointer" htmlFor="check-all">
                          Выбрать все
                      </label>
                    </div>
                    <div className="flex flex-col overflow-y-auto overflow-x-hidden w-[200px] h-full text-[10px]">
                        {
                            chats.length == 0?
                                "Загрузка чатов..."
                            :

                            chats.map((chat, idx)=>{
                                return (
                                    <ChatMemo checkAll={checkAll} setCheckAll={setCheckAll} chat={chat} setChats={setChats} idx={idx}/>
                                )
                            })
                        }
                    </div>
                    <Button className="w-full" type="submit">Сохранить</Button>
                </form>
                <div className="grow p-5 flex flex-col gap-2.5">
                    <Label htmlFor="forAI" className="text-[15px]">Подробности для ИИ</Label>
                    <Textarea id="forAi"/>
                    <p className="text-muted-foreground text-[12px]">
                        Напишите чем занимается Ваш бизнес или о чем-то что Вы считается нужно знать ИИ.
                    </p>
                </div>
            </div>
        </DialogContent>
    )
} 