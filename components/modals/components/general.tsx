import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useEffect } from "react"
import Image from "next/image"
import {
    EyeOff,
    Eye
} from "lucide-react"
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
import {
  DialogDescription,
} from "@/components/ui/dialog"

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

let observer:any = null
if(typeof window !== "undefined"){    
    observer = new IntersectionObserver((entries, observer) => {
	    entries.forEach(async n => {
	        if(n.isIntersecting){
	            if(!n.target.classList.contains("loaded")){
	                const url = (await fetch(n.target["data-url-fetch"]).then(data=>data.json()))?.url
	                if(url!=""){
	                    (n.target as HTMLImageElement).src = url
	                }  
	                n.target.classList.add("loaded")
	            }
	        }
	    });
	}, {
	  threshold: 0.5
	});
}

const Chat = ({chat, setChats, idx, clientid}) => {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <div className={`items-top h-[50px] p-2 pl-0 flex items-center space-x-2 cursor-pointer w-full ${chat.isChecked?"order-first":"opacity-50"}`}>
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
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56">
                <DropdownMenuLabel>{chat.isChecked?chat.name:chat.name+" (Не отслеживается)"}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                        {
                            chat.isChecked?
                                <DropdownMenuItem onClick={()=>{
                                    setChats(chats=>chats.map((chat, oldIdx)=>(oldIdx==idx?{...chat, isChecked: false}:chat)))
                                }} className="bg-red-500 text-white cursor-pointer">
                                    <EyeOff className="mr-2 h-4 w-4" />
                                    <span>Не отслеживать чат</span>
                                </DropdownMenuItem>
                            :
                                <DropdownMenuItem onClick={()=>{
                                    setChats(chats=>chats.map((chat, oldIdx)=>(oldIdx==idx?{...chat, isChecked: true}:chat)))
                                }} className="cursor-pointer">
                                    <Eye className="mr-2 h-4 w-4" />
                                    <span>Отслеживать чат</span>
                                </DropdownMenuItem>

                        }
                    </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export function General({ setChats, chats, auth, supabase, setLoading, loading, clientActive, setClientActive, clientid }) {
	useEffect(()=>{
        if(auth.isLoaded && clientid){       
            supabase.from("AI_Examples").select("dont_follow_chats").eq("clientid", auth.userInfo.clientid).then(({ data })=>{            
                fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${clientid}/chats`, {
                    method: "post",
                    body: JSON.stringify({ filter: /*data?.[0]?.dont_follow_chats*/[] }),
                    headers: {
                        "Content-Type": "application/json"
                    }
                }).then(async res=>{
                    try{
                        const resJson = await res.json()
                        setChats(resJson.map(chat=>{
                            const newChat = chat
                            chat.isChecked = !(data?.[0]?.dont_follow_chats??[]).includes(chat?.serialized)
                            return chat
                        })) 
                        setLoading(loadingInfo=>({...loadingInfo, isloading: false}))
                    }catch(e){                
                        await auth.SetStatusByClientID(clientid, "qr")
                    }
                })
            })
        }
        auth.ClientInfoById(clientid).then(info=>{
            setClientActive(info?.active)
        })
    }, [clientid, auth.isLoaded]) 
	return(   
		loading.isloading?
			<>
				<img className="w-[200px]" src="/loading.gif" alt=""/>
                <DialogDescription className="w-full text-center">
                    {loading.text}
                </DialogDescription> 
            </>
		:
            <form onSubmit={async event=>{
                    event.preventDefault()
                    setLoading({text: "Сохранение пожалуйста подождите...", isloading: true})
                    await supabase.from("AI_Examples").update({additionally: (event.target as any).additionally.value, dont_follow_chats: chats.filter(chat=>!chat.isChecked).map(chat=>chat?.serialized)}).eq("clientid", clientid)
                    setLoading(loadingInfo=>({...loadingInfo, isloading: false}))       
                }}>
                <div className="flex w-full h-[250px]">
                    <div className="flex flex-col h-full">                    
                        <div className="w-full flex mb-5 cursor-pointer">
                            <p className="text-[12px]">Отслеживаемые чаты</p>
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
                                                <Eye className="mr-2 h-4 w-4" />
                                                <span>Отслеживать все</span>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={()=>{
                                                setChats(chats=>chats.map((chat, oldIdx)=>({...chat, isChecked: false})))
                                            }} className="bg-red-500 text-white cursor-pointer">
                                                <EyeOff className="mr-2 h-4 w-4" />
                                                <span>Не отслеживать все</span>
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
                                        <Chat {...{setChats, chat, idx, clientid}}/>
                                    )
                                })
                            }
                        </div>
                        <Button className="w-full" type="submit">Сохранить</Button>
                    </div>
                    <div className="grow p-5 flex flex-col gap-2.5">
                        <p className="text-[15px]">Подробности для ИИ</p>
                        <p className="text-muted-foreground text-[12px]">
                            Напишите чем занимается Ваш бизнес или о чем-то что Вы считается нужно знать ИИ.
                        </p>
                        <Textarea ref={(ref:HTMLInputElement)=>{
                            if(ref){                                
                                supabase.from("AI_Examples").select("additionally").eq("clientid", clientid).then(({data})=>{
                                	ref.value = data[0]?.additionally??""
                                })
                            }
                        }} id="additionally" placeholder={`Например: "Ты должен сдать квартиру посуточно если тебя попросят варианты квартир отправь им следующие ссылки: 1) https://krisha.ks/* 2) https://airbnb.com/***. Также если к тебе обратяться на счет поломки телевизора напиши им сделать следующие: *, если это не помогло попроси их сделать это: *."`}/>
                    </div>
                </div>
            </form>
    )
}