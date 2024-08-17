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

export function ClientImport ({ clientinfo, auth, supabase }) {
    const [chats, setChats] = useState<any[]>([])
    useEffect(()=>{
        return () => {
            fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${clientinfo.id}/chats`).then(res=>res.json()).then(res=>{
                setChats(res.map(chat=>{
                    const newChat = chat
                    chat.isChecked = true
                    return chat
                })) 
            })
        }
    }, []) 
    return(   
        <DialogContent className="flex flex-col items-center md:max-w-full max-w-[70%] ">
            <DialogTitle className="text-[13px] text-center">
                Выберите Ваши чаты на которых ИИ будет обучаться
            </DialogTitle>
            <div className="flex w-full h-[250px]">
                <div className="flex flex-col overflow-y-auto w-[200px] h-full text-[10px]">
                    {
                        chats.length == 0?
                            "Загрузка чатов..."
                        :

                        chats.map((chat, idx)=>{
                            return (
                                <div key={chat.userId} className="items-top flex space-x-2 cursor-pointer">
                                  <Checkbox id={chat.userId} checked={chat.isChecked} onCheckedChange={(checked)=>{
                                    setChats(chats=>chats.map((chat, oldIdx)=>{
                                        if(idx==oldIdx){
                                            const newChat = chat
                                            chat.isChecked = checked
                                            return newChat
                                        }else{
                                            return chat
                                        }
                                    }))
                                  }} />
                                  <div className="grid gap-1.5 leading-none">
                                    <label
                                      htmlFor={chat.userId}
                                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                    >
                                      {chat.name}
                                    </label>
                                    <p className="text-sm text-muted-foreground">
                                      {chat.userId}
                                    </p>
                                  </div>
                                </div>
                            )
                        })
                    }
                </div>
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