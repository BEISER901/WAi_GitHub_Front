import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useEffect, useState, useRef } from "react"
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
import ContentEditable from 'react-contenteditable'
import ReactDOMServer from 'react-dom/server'
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

function setCaretPosition(ctrl,pos)
{
 if (ctrl.setSelectionRange)
 {
  ctrl.focus();
  ctrl.setSelectionRange(pos,pos);
 }
 else if (ctrl.createTextRange)
 {
  var range = ctrl.createTextRange();
  range.collapse(true);
  range.moveEnd('character', pos);
  range.moveStart('character', pos);
  range.select();
 }
}

function selectElement(element){
   var doc = (document as any);
   if ((doc?.body as any)?.createTextRange) {
       var range = (doc.body as any)?.createTextRange();
       range.moveToElementText(element);
       range.select();
   } else if (window.getSelection) {
       var selection = (window.getSelection() as any);        
       var range = doc.createRange();
       range.selectNodeContents(element);
       selection.removeAllRanges();
       selection.addRange(range);
   }
}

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
	});
}

const injectJSXToTextChild = (firstTag, lastTag, injectToEl, El) => {
    return <> 
        {
            ...Array.from((typeof(injectToEl.props.children) == "string"? [injectToEl.props.children]: injectToEl.props.children)).flatMap(child=>{
                if(typeof(child)=="string"){
                    const arr = child.split(firstTag).flatMap((el, idx)=>{
                        const value = el.includes(lastTag)?eval(`(${el.split(lastTag)[0]})`):null
                        return (     
                            value?[<El value={value} key={idx} firstTag={firstTag} lastTag={lastTag}/>, `${el.split(lastTag)[1]}`]:el                                  
                        )
                    })
                    return arr
                }else{
                    return child
                }
            })
        }
    </>
}

const Chat = ({chat, setChats, idx, clientid}) => {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <div className={`items-top h-[50px] p-2 pl-0 flex items-center space-x-2 cursor-pointer w-full unanimate ${chat.isChecked?"order-first":"opacity-50"}`}>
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

export function General({ setFilterChecked, filterChecked, setChats, chats, auth, supabase, setLoading, loading, clientActive, setClientActive, clientid }) {
	const [cleanValue, setCleanValue] = useState("")
    useEffect(()=>{
        const client = auth.getClient(clientid)
        if(auth.isLoaded && client){   
            client.getChats().then(async chats=>{
                const { ignoreContacts } = await client.getClientInfo("ignoreContacts")
                setChats(chats.map(chat=>{
                     const newChat = chat
                     chat.isChecked = !(ignoreContacts?.ignoreList).includes(chat?.serialized)?!(ignoreContacts?.ignoreList).includes(chat?.serialized):filterChecked
                     return chat
                })) 
                setLoading(loadingInfo=>({...loadingInfo, isloading: false}))
            })
        }
    }, [clientid, auth.isLoaded, auth.WAClients]) 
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
                    const client = auth.getClient(clientid)
                    setLoading({text: "Сохранение пожалуйста подождите...", isloading: true})
                    await client.setClientInfo({ignoreContacts: {ignoreList: chats.filter(chat=>!chat.isChecked).map(chat=>chat?.serialized), ignoreNewUser: false}})
                    setLoading(loadingInfo=>({...loadingInfo, isloading: false}))       
                }}>
                <div className="flex w-full h-full">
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
                        <div className="flex flex-col overflow-y-auto overflow-x-hidden w-[200px] h-[50vh] text-[10px]">
                            {
                                chats.length == 0?
                                    "Загрузка чатов..."
                                :
                                chats.map((chat, idx)=>{
                                    return (
                                        <Chat key={idx} {...{setChats, chat, idx, clientid}}/>
                                    )
                                })
                            }
                        </div>
                        <Button className="w-full" type="submit">Сохранить</Button>
                    </div>
                    <div className="grow p-5 flex flex-col gap-2.5 h-full overflow-y-auto">
                        <Label className="text-[15px]" htmlFor="generate_arg">Настройки.</Label>
                        <div className="flex gap-5 justify-center items-center">
                            <div className="flex flex-col">
                                <div className="flex">                       
                                    <Switch id="switcher" checked={filterChecked} onCheckedChange={(checked)=>{
                                        setFilterChecked(checked)
                                    }}/>
                                    <Label className="text-[17px]" htmlFor="switcher">Разрешать отправку сообщения новым контактам</Label>
                                </div>
                                <Label htmlFor="switcher" className="text-muted-foreground text-[12px]">
                                    Включив эту функцию все новые пользователи которых нет в списке Ваших контактов, будут автоматически добавлены в список пользователей которым ИИ будет отвечать.
                                </Label>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
    )
}

//                         <div suppressContentEditableWarning={true} id="additionally" contenteditable="true" data-ph={`Нажмите чтобы указать подробности...`} className="h-[100px] overflow-y-auto text-[12px] border-solid" ref={(ref:HTMLInputElement)=>{
//                             if(ref){                                
//                                 supabase.from("AI_Examples").select("additionally").eq("clientid", clientid).then(({data})=>{
//                                     ref.innerHTML = `${data[0]?.additionally??""}`
//                                 })
//                             }
//                         }} onInput={e=>{
// /*                            console.log(e.target.focusOffset)
//                             console.log(e.target.innerHTML.split("//dropdown//").join(""))*/
//                             const el = e.target; // Get the contentEditable div
//                             const selection = window.getSelection(); // Create a selection object
//                             const range = document.createRange(); // Create a range object
//                             e.target.innerHTML = `${e.target.innerHTML.split("//dropdown//")}`                            

//                             selection.removeAllRanges(); // Remove any existing selection
//                             range.selectNodeContents(el); // Select the content within the div
//                             range.collapse(false); // Set the cursor at the end of the selected content
//                             selection.addRange(range); // Apply the range to the selection
//                             el.focus(); // Focus on the contentEditable div to show the cursor
//                         }} >
                            
//                         </div>