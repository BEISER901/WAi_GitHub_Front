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

const Chat = ({checkAll, setCheckAll, chat, setChats, idx}) => {
    const [checked, setChecked] = useState(true)
    useEffect(()=>{
        setChecked(chat.isChecked)
        if(!chat.isChecked && checkAll)setCheckAll(false)
    }, [chat.isChecked])
    return (
        <div key={chat.userId} className={`${checked?"order-first ":""}items-top flex space-x-2 cursor-pointer`}>
          <Checkbox id={chat.userId} checked={checked} onCheckedChange={(checked)=>{
            setCheckAll(false)
            setChecked(checked as boolean)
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

const ChatMemo = memo(Chat, (oldProps, newProps)=>{
    return (JSON.stringify(oldProps) == JSON.stringify(newProps) || newProps.checkAll == oldProps.chat.isChecked)
})

export function Client ({ auth, supabase }) {
    const [checkAll, setCheckAll] = useState(true)
    const [chats, setChats] = useState<any[]>([])
    const [loading, setLoading] = useState({ text: "Пожалуйста подождите...", isloading: true })
    const [clientActive, setClientActive] = useState(true)
    useEffect(()=>{
        if(auth.isLoaded){       
            supabase.from("AI_Examples").select("dont_follow_chats").eq("clientid", auth.userInfo.clientid).then(({ data })=>{            
                fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${window.location.hash.split("client")[1].split("_modal")[0]}/chats`).then(async res=>{
                    try{
                        const resJson = await res.json()
                        setChats(resJson.map(chat=>{
                            const newChat = chat
                            chat.isChecked = !(data?.[0]?.dont_follow_chats??[]).includes(chat?.serialized)
                            return chat
                        })) 
                        setLoading(loadingInfo=>({...loadingInfo, isloading: false}))
                    }catch(e){                
                        await auth.SetStatusByClientID(window.location.hash.split("client")[1].split("_modal")[0], "qr")
                    }
                })
            })
        }
        auth.ClientInfoById(window.location.hash.split("client")[1].split("_modal")[0]).then(info=>{
            setClientActive(info.active)
        })
    }, [auth.isLoaded]) 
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
            <div className="absolute flex w-full mt-[-20px] ml-[10px]">
                <Button className="text-[13px] p-[5px] h-[20px]" onClick={()=>{
                    window.location.hash=`import${window.location.hash.split("client")[1].split("_modal")[0]}_modal`
                }}>Импорт</Button>
                {
                    clientActive?
                        <Button className="text-[13px] p-[5px] h-[20px] bg-red-500 hover:bg-opacity-75 hover:bg-red-500" onClick={async ()=>{
                            await auth.ChangeActiveClientByID(window.location.hash.split("client")[1].split("_modal")[0], false)
                            setClientActive(false)
                        }}>Остановить</Button>
                    :
                        <Button className="text-[13px] p-[5px] h-[20px] bg-green-500 hover:bg-opacity-75 hover:bg-green-500" onClick={async ()=>{
                            await auth.ChangeActiveClientByID(window.location.hash.split("client")[1].split("_modal")[0], true)
                            setClientActive(true)
                        }}>Включить</Button>
                }
            </div>
            <DialogTitle className="text-[13px] text-center">
                Настройки
            </DialogTitle>
            <div className="flex w-full h-[250px]">
                <form onSubmit={async event=>{
                        event.preventDefault()
                        setLoading({text: "Сохранение пожалуйста подождите...", isloading: true})
                        await supabase.from("AI_Examples").update({"dont_follow_chats": chats.filter(chat=>!chat.isChecked).map(chat=>chat?.serialized)}).eq("clientid", window.location.hash.split("client")[1].split("_modal")[0])
                        setLoading(loadingInfo=>({...loadingInfo, isloading: false}))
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
                    
                </div>
            </div>
        </DialogContent>
    )
} 