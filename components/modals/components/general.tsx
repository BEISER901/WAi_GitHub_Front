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
   var doc = document;
   if (doc.body.createTextRange) {
       var range = document.body.createTextRange();
       range.moveToElementText(element);
       range.select();
   } else if (window.getSelection) {
       var selection = window.getSelection();        
       var range = document.createRange();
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

export function General({ setChats, chats, auth, supabase, setLoading, loading, clientActive, setClientActive, clientid }) {
	const [cleanValue, setCleanValue] = useState("")
    const [additionallyHTML, setAdditionallyHTML] = useState()
    useEffect(()=>{
        if(auth.isLoaded && clientid){   
            auth.WAClients.find(client=>client.id == clientid).getChats().then(async chats=>{
                const { data } = await supabase.from("AI_Examples").select("dont_follow_chats").eq("clientid", clientid)
                setChats(chats.map(chat=>{
                     const newChat = chat
                     chat.isChecked = !(data?.[0]?.dont_follow_chats??[]).includes(chat?.serialized)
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
                    // console.log(additionallyHTML.props.children.map(child=>{
                    //     if(typeof(child)==="string"){
                    //         return child
                    //     }else{
                    //         return `${child.props.firstTag}${JSON.stringify(child.props.value)}${child.props.lastTag}`
                    //     }
                    // }).join(""))
                    // return
                    return
                    if(event.nativeEvent.submitter.id == "generate" || event.nativeEvent.submitter.id == "add")return
                    setLoading({text: "Сохранение пожалуйста подождите...", isloading: true})
                    console.log(123)
                    await supabase.from("AI_Examples").upsert({clientid: clientid, additionally: (event.target as any).additionally?.value, dont_follow_chats: chats.filter(chat=>!chat.isChecked).map(chat=>chat?.serialized)})
                    console.log(124)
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
                        <Label className="text-[15px]" htmlFor="generate_arg">Укажите Вашу сферу деятельности для сканирования.</Label>
                        <p className="text-muted-foreground text-[12px]">
                            Это поможет понять чем Вы занимаетесь и правильно сканировать чаты.
                        </p>
                        <div className="w-full flex"><Input id="generate-arg" placeholder="Продажа товаров / IT Колледж / Сдача в аренду ..." /><Button onClick={()=>{
                            fetch(`${process.env.NEXT_PUBLIC_WAI_BACK_URL}/${clientid}/generateAdditionally`, {
                                method: "post",
                                body: JSON.stringify({ arg: document.querySelector("#generate-arg")?.value??"" }),
                                headers: {
                                    "Content-Type": "application/json"
                                }
                            }).then(async res=>{
                                const text = (await res.text())
                                let jsxcomponent = <>{text}</>

                                jsxcomponent = injectJSXToTextChild("//LISTPHONES", "LISTPHONES//", jsxcomponent, (props)=>{
                                    const [arr, setArr] = useState(props.value??[]) 
                                    const [open, setOpen] = useState(false)
                                    const ref = useRef()


                                    useEffect(()=>{
                                        if(ref?.current)document.querySelector("#additionally").onclick = (e) => {
                                            if(e.target!=document.querySelector("#additionally"))return
                                            const el = ref.current 
                                            el?.querySelector("#more")?.classList.remove('hidden')
                                            el?.querySelector("#scroll")?.classList.add('[&>*]:overflow-hidden')
                                            setOpen(false)
                                        }
                                    }, [])

                                    return (
                                        <div onClick={(e)=>{
                                            e?.currentTarget?.querySelector("#more")?.classList.add('hidden')
                                            e?.currentTarget?.querySelector("#scroll")?.classList.remove('[&>*]:overflow-hidden')
                                            setOpen(true)
                                        }} ref={ref} className={`flex flex-col border-solid border-2 border-gray-300 mt-2 mb-2 ${arr.length>1 && !open?"cursor-pointer":""}`} contentEditable={false}>
                                            <div id="scroll" className={`w-full ${!open?"h-[100px]":"h-[300px]"} ${arr.length>1 && !open?"[&>*]:overflow-hidden":""} mb-[30px]`}>                                        
                                                <p className="w-full text-center">Контакты</p>
                                                <div className="flex flex-col w-full gap-2 p-[2px] h-full overflow-y-auto">
                                                    {arr.map(el=>
                                                        <div className="bg-[rgb(240,240,240)] rounded-[5px] pl-[2px] flex flex-col p-2 gap-2">
                                                            <input className="rounded-[5px]" placeholder="Имя (Не обязательно)" value={el.name??""}/>
                                                            <input className="rounded-[5px]" placeholder="Номер телефона" value={el.phone??""}/>
                                                            <div className="h-[100px]" contentEditable={false} key={idx}>
                                                                <div contentEditable data-ph={"О контакте"} className="rounded-[5px] overflow-y-auto w-full p-0 box-border border-black bg-gray-100 h-full rounded-[5px] w-fit p-2 bg-white">
                                                                    {el.about??""}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            {
                                                arr.length>1 && !open?
                                                    <div id="more" className="z-10 bg-text-gradient w-full h-[70px] mt-[-70px] flex justify-center items-center">
                                                        <span className="mt-[40px] text-[17px] text-gray-500">Ещё +{arr.length-1}</span>
                                                    </div>
                                                :<></>
                                            }
                                            <button onClick={()=>{
                                                setArr(arr=>[...arr, {url: "", title: "", price: ""}])
                                            }} className="bg-[rgb(240,240,240)] rounded-[5px] border-gray-300 w-full" id="add" >Добавить еще +</button>
                                        </div>
                                    )
                                })

                                jsxcomponent = injectJSXToTextChild("//LIST", "LIST//", jsxcomponent, (props)=>{
                                    const [arr, setArr] = useState(props.value??[]) 
                                    const [open, setOpen] = useState(false)
                                    const ref = useRef()


                                    useEffect(()=>{
                                        if(ref?.current)document.querySelector("#additionally").onclick = (e) => {
                                            if(e.target!=document.querySelector("#additionally"))return
                                            const el = ref.current 
                                            el?.querySelector("#more")?.classList.remove('hidden')
                                            el?.querySelector("#scroll")?.classList.add('[&>*]:overflow-hidden')
                                            setOpen(false)
                                        }
                                    }, [])

                                    return (
                                        <div onClick={(e)=>{
                                            e?.currentTarget?.querySelector("#more")?.classList.add('hidden')
                                            e?.currentTarget?.querySelector("#scroll")?.classList.remove('[&>*]:overflow-hidden')
                                            setOpen(true)
                                        }} ref={ref} className={`flex flex-col border-solid border-2 border-gray-300 mt-2 mb-2 ${arr.length>1 && !open?"cursor-pointer":""}`} contentEditable={false} suppressContentEditableWarning={true}>
                                            <div id="scroll" className={`w-full ${!open?"h-[100px]":"h-[300px]"} ${arr.length>1 && !open?"[&>*]:overflow-hidden":""} mb-[30px]`}>                                        
                                                <p className="w-full text-center">Добавте в список или отредактируйте его</p>
                                                <div className="flex flex-col w-full gap-2 p-[2px] h-full overflow-y-auto">
                                                    {arr.map((el, idx)=>
                                                        <div key={`item${idx}`} className="bg-[rgb(240,240,240)] rounded-[5px] pl-[2px] flex flex-col p-2 gap-2 flex flex-col">
                                                            <input className="rounded-[5px]" placeholder="Ссылка (Можно оставить пустым)" defaultValue={el.url??""}/>
                                                            <input className="rounded-[5px]" placeholder="Название товара/услуги" defaultValue={el.title??""}/>
                                                            <input className="rounded-[5px]" placeholder="Цена" defaultValue={el.price??""}/>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            {
                                                arr.length>1 && !open?
                                                    <div id="more" className="z-10 bg-text-gradient w-full h-[70px] mt-[-70px] flex justify-center items-center">
                                                        <span className="mt-[40px] text-[17px] text-gray-500">Ещё +{arr.length-1}</span>
                                                    </div>
                                                :<></>
                                            }
                                            <button onClick={()=>{
                                                setArr(arr=>[...arr, {url: "", title: "", price: ""}])
                                            }} className="bg-[rgb(240,240,240)] rounded-[5px] border-gray-300 w-full" id="add" >Добавить еще +</button>
                                        </div>
                                    )
                                })
                                jsxcomponent = injectJSXToTextChild("//INPUT", "INPUT//", jsxcomponent, ({value, idx})=>{
                                    const [text, setText] = useState("")
                                    useEffect(()=>{
                                        setText(value.value)
                                    }, [])
                                    return (
                                        <>                                   
                                            <div className="max-w-full" suppressContentEditableWarning={true} contentEditable={false}><div onFocus={(e)=>{
                                                selectElement(e.target)
                                            }} suppressContentEditableWarning={true} contentEditable className="p-0 min-w-[40px] max-w-full overflow-x-auto box-border border-black bg-gray-100 rounded-[5px] w-fit p-2" onChange={(e)=>{
                                                setText(e.target.value)
                                            }}>{text}</div></div>
                                        </>
                                    )
                                })
                                jsxcomponent = injectJSXToTextChild("//TEXTAREA", "TEXTAREA//", jsxcomponent, ({value, idx})=>{
                                    const [text, setText] = useState("")
                                    useEffect(()=>{
                                        setText(value?.value??"")
                                    }, [])
                                    return (
                                        <>                                   
                                            <div className="h-[100px]" suppressContentEditableWarning={true} contentEditable={false}>
                                            <div onChange={(e)=>{
                                                setText(e.target.value)
                                            }} suppressContentEditableWarning={true} contentEditable data-ph={value?.placeholder??""} className="overflow-y-auto w-full p-0 box-border border-black bg-gray-100 h-full rounded-[5px] w-fit p-2">
                                                    {text}
                                                </div>
                                            </div>
                                        </>
                                    )
                                })
                                setAdditionallyHTML(jsxcomponent)
                            })                        
                        }}>Сканировать чаты</Button></div>
                        <p className="text-[15px]">Подробности для ИИ</p>
                        <p className="text-muted-foreground text-[12px]">
                            Напишите чем занимается Ваш бизнес или о чем-то что Вы считается нужно знать ИИ.
                        </p>
                        <div id="additionally" contentEditable={true} suppressContentEditableWarning={true} data-ph={`Нажмите чтобы указать подробности...`} className="overflow-y-auto text-[15px] border-[0px] max-h-[70vh] p-2 h-full w-full break-normal">
                            {
                                additionallyHTML
                            }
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