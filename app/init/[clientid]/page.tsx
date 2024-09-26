'use client'
import { useEffect, useState, useContext, createContext, useRef, memo } from "react"
import { createClient } from '@/utils/supabase/client'
import { useAuth } from "@/components/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import { useHash } from "@/components/hooks/useHash"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import Image from "next/image"
import {
    EyeOff,
    Eye,
    Power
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


const supabase = createClient()

// Private Utils

const startWithUpKey = (e) => {
	const splited = e.target.value.split("")
	if(splited[0])splited[0]=splited[0].toUpperCase()
	e.target.value = splited.join("")
}

const injectJSXToTextChild = (firstTag, lastTag, injectToEl, El) => {
    return <> 
        {
            ...Array.from((typeof(injectToEl.props.children) == "string"? [injectToEl.props.children]: injectToEl.props.children)).flatMap(child=>{
                if(typeof(child)=="string"){
                    const arr = child.split(firstTag).flatMap((el, idx)=>{
                    	const json = (()=>{try{return JSON.parse(el.split(lastTag)[0])}catch(e){}})()
                        const value =	el.includes(lastTag)?
                        					json??el.split(lastTag)[0]
                        				:
                        					null
                        return (     
                            value?[<El content={(value as any)} key={idx} firstTag={firstTag} lastTag={lastTag}/>, `${el.split(lastTag)[1]}`]:el                                  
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
const getValuesFromText = (firstTag, lastTag, text) => {
    const arr = text.split(firstTag).flatMap((el, idx)=>{
    	const json = (()=>{try{return JSON.parse(el.split(lastTag)[0])}catch(e){}})()
        const value =	el.includes(lastTag)?
        					json??el.split(lastTag)[0]
        				:
        					null
        return (     
            value                                  
        )
    })
    return arr.filter(v=>v)
}

// Private Components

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

const Chat = ({chat, setChats, idx, clientid}) => {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <div className={`items-top h-[50px] p-2 pl-0 flex items-center w-full space-x-2 cursor-pointer w-full unanimate ${chat.isChecked?"":"opacity-50"}`}>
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
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 w-full"
                        >
                            {chat.name}
                        </p>
                        <p className="text-sm text-muted-foreground w-full">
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

// Tabs contents

const TabsContext = createContext<any>(null)

const Tab1 = () => {
	return(
		<div className="flex flex-col justify-center items-center jus w-full h-screen bg-neon absolute">
			<div className="w-[600px] h-[300px] text-center flex flex-col relative items-center gap-5">
				<div className="text-[25px]">Добро пожаловать в WAi!</div>
				<div className="text-[20px]">Спасибо что выбрали нас, я Вам помогу настроить ИИ под Ваш бизнес по этапно. Давайте начнем!</div>
			</div>
		</div>
	)
}

const Tab2 = () => {
	const {typeCompanyText: [typeCompany, setTypeCompany]} = useContext(TabsContext)
	return(
		<div className="flex flex-col justify-center items-center w-full h-screen bg-neon absolute">
			<div className="w-[600px] h-[300px] text-center flex flex-col relative items-center gap-5">
				<div className="text-[20px]">Отлично!</div>
				<div className="text-[16px]">Теперь опрееделим тип Вашей деятельности или Вашего бизнеса, опишите вкратце тип деятельность в поле снизу, Вы сможете выбрать из уже доступных вариантов которые Вам будут высвечиваться или введите свой вариант:</div>
				<input className="w-full h-[50px] glass bg-transparent rounded-full p-5 font-semibold text-[20px]" value={typeCompany} onChange={(e)=>{
					startWithUpKey(e)
					setTypeCompany(e.target.value)
				}} type="text" placeholder="Продажа товаров на каспи" />	
			</div>
		</div>
	)
}

const Tab3 = () => {
	const { WAClient, patternText: [patternText, setPatternText], typeCompanyText: [typeCompany]} = useContext(TabsContext)
	const [additionallyHTML, setAdditionallyHTML] = useState<any>(<></>)
	const [loading, setLoading] = useState(true)
	
	const TabInit = async () => {	
		console.log(typeCompany)	
		const pattern = await WAClient.generatePattern(typeCompany)
		console.log(pattern)	
		
		let jsxcomponent = <>{pattern}</> // JSX component with text 

		// Inject JSX components to text in JSX component

		jsxcomponent = injectJSXToTextChild(
			"<text!>", 
			"<!text>", 
			jsxcomponent, 
			({
				content: { name, array }
			}) => {
				// Component
				const [text, setText] = useState("")
				useEffect(()=>{
					console.log(123)
					if(document.getElementById("additionally"))setPatternText(Array.from(document.getElementById("additionally")?.childNodes??[]).map(childNode=>{
					    return (childNode as any)?.getAttribute?(childNode as any)?.getAttribute("data-text"):childNode.nodeValue
					}).filter(v=>v).join(""))
				}, [text])
				return <><span data-text={`<text!>${JSON.stringify({name, value: text})}<!text>`} suppressContentEditableWarning={true} contentEditable={false}><input onFocus={(e)=>{
					e.target.style.width = "100%"
				}} onBlur={e=>{
					e.target.style.width = ""
				}} onChange={e=>{
					startWithUpKey(e)
					setText(e.target.value)
				}} className={`max-w-full mt-[8px] mb-[8px] glass bg-transparent rounded-full font-semibold text-[15px] p-2`} 
				type="text" 
				placeholder={name}/></span><br/></>
			}
		)
		const Context = createContext<any>(null)
		const Inputs = ({ onChange, patternIndex }) => {
			const { patterns: [patterns, setPatterns] } = useContext(Context)

			const pattern = patterns[patternIndex]
			return(
				<>
					{
						Object.keys(pattern).map((rowKey, rowIndex)=>{
							return(
								<input 
									value={patterns[patternIndex][rowKey]}
									onChange={e=>{
										setPatterns(patterns=>patterns.map((pattern, index)=>index==patternIndex?{...pattern, [rowKey]: e.target.value}:pattern))
										onChange(e, rowKey)
									}} 
									className="bg-transparent" 
									type="text" 
									placeholder={rowKey}
								/>
							)
						})
					}
				</>
			)
		}
		const Item = ({idx})=>{
			const { patterns: [patterns, setPatterns], pattern } = useContext(Context)
			return(
				<>
					<div className="flex flex-col unanimate">
						<Inputs onChange={(event, name)=>{
							
						}} patternIndex={idx} />
						{
							patterns.length > 1?
								<button onClick={()=>{
									setPatterns(items=>items.filter((item, index)=>index!=idx))
								}} className="w-full h-[20px] text-center bg-[rgb(0,0,0,0.2)]">
									Удалить
								</button>
							:<></>
						}
					</div>
				</>
			)
		}
		const ListItems = memo(({content}:any) => {
			return	injectJSXToTextChild(
					"<listitem!>", 
					"<!listitem>", 
					<>{content}</>, 
					({content}:any) => {
						// Component
						const { patterns: [patterns, setPatterns], pattern } = useContext(Context)
						return ( 
							<div className="flex flex-col p-2 gap-2 glass mt-[8px] mb-[8px]">
								<div className="flex flex-col gap-2">
									{patterns.map((pattern, idx)=>{
										return(
											<Item idx={idx} />
										)
									})}
									<button onClick={()=>{
										setPatterns(items=>[pattern, ...items])
									}} className="w-full h-[15px] text-center">
										Добавить еще +
									</button>
								</div>
							</div>
						)
					}
				)
		})
		jsxcomponent = 
		injectJSXToTextChild(
			"<list!>", 
			"<!list>", 
			jsxcomponent, 
			({content}) => {				
				const pattern = Object.fromEntries(getValuesFromText("<textrow!>", "<!textrow>", getValuesFromText("<listitem!>", "<!listitem>", content)[0]).map(({value, name})=>{
					return [name, value??""]
				}))
				const [patterns, setPatterns] = useState([pattern])

				useEffect(()=>{
					console.log(123)
					if(document.getElementById("additionally"))setPatternText(Array.from(document.getElementById("additionally")?.childNodes??[]).map(childNode=>{
					    return (childNode as any)?.getAttribute?(childNode as any)?.getAttribute("data-text"):childNode.nodeValue
					}).filter(v=>v).join(""))
				}, [patterns])

				return(
					<Context.Provider value={{patterns: [patterns, setPatterns], pattern}}>						
						<div suppressContentEditableWarning={true} contentEditable={false} data-text={`<list!>${patterns.map(pattern=>`<listitem!>${Object.entries(pattern).map(([name, value])=>`<textrow!>${JSON.stringify({name, value})}<!textrow>`).join("")}<!listitem>`).join("")}<!list>`} >
							<ListItems content={content}/>
						</div>
					</Context.Provider>
				)
			}

		)

		//

		setAdditionallyHTML(
			jsxcomponent
		)		
		setLoading(false)
	}

	useEffect(()=>{
		if(WAClient){
			TabInit()
		}
	}, [WAClient, typeCompany])

	return(
		loading?
		<div className="flex flex-col justify-center items-center w-full h-screen bg-neon absolute">
			<div className="w-[200px] h-[200px] mask-loader bg-[#6d07d8]" />
		</div>
		:
		<div className="flex flex-col justify-center items-center w-full h-full bg-neon absolute">
			<div className="w-full h-fit text-center flex flex-col relative items-center gap-5">
				<div className="text-[20px]">Теперь давайте заполним анкету.</div>
				<div className="text-[16px] text-center">Мы составили анкету специально для Вашего бизнеса введите недостающие данные в поля для заполнения, если Вы считаете что анкета не подходит Вы можете перепичать текст или сгенерировать новую анкету:</div>
				<div className="w-full">	
{/*					<TextWidgetsContainer 
						container={({children})=>{
							return(
								<div 
									id="additionally"  
									contentEditable={true} 
									suppressContentEditableWarning={true} 
									className="overflow-y-auto outline-none text-start text-[15px] border-[0px] max-h-[70vh] p-2 h-[500px] w-full break-normal p-5"
								>
				                    {children}
				                </div>
							)
						}}
						content={additionallyHTML}
					>
						<CustomWidgetComponent 
							firstTag="<text!>"
							lastTag="<!text>"
							elementFunction={
								({
									content: { name, array }
								}) => {
									// Component
									const [text, setText] = useState("")
									return <><span data-text={`<text!>${JSON.stringify({name, value: text})}<!text>`} value={text} suppressContentEditableWarning={true} contentEditable={false}><input onFocus={(e)=>{
										e.target.style.width = "100%"
									}} onBlur={e=>{
										e.target.style.width = ""
									}} onChange={e=>{
										startWithUpKey(e)
										setText(e.target.value)
									}} className={`max-w-full mt-[8px] mb-[8px] glass bg-transparent rounded-full font-semibold text-[15px] p-2`} 
									type="text" 
									placeholder={name}/></span><br/></>
								}
							}
						/>
						<CustomWidgetComponent 
							firstTag="<list!>"
							lastTag="<!list>"
							elementFunction={
								({content, children}) => {	
									const Context = createContext()			
									const pattern = Object.fromEntries(getValuesFromText("<textrow!>", "<!textrow>", getValuesFromText("<listitem!>", "<!listitem>", content)[0]).map(({value, name})=>{
										return [name, value??""]
									}))
									const [patterns, setPatterns] = useState([pattern])

									console.log(children)

									return(
										<Context.Provider value={{patterns: [patterns, setPatterns], pattern}}>						
											<div suppressContentEditableWarning={true} contentEditable={false} data-text={`<list!>${patterns.map(pattern=>`<listitem!>${Object.entries(pattern).map(([name, value])=>`<textrow!>${JSON.stringify({name, value})}<!textrow>`)}<!listitem>`)}<!list>`} >
												{children}
											</div>
										</Context.Provider>
									)
								}
							}
						>
							<CustomWidgetComponent 
								firstTag="<listitem!>"
								lastTag="<!listitem>"
								elementFunction={
									({content, children}) => {
										// Component
										const Item = ({idx})=>{
											const { patterns: [patterns, setPatterns], pattern } = useContext(Context)
											return(
												<>
													<div className="flex flex-col unanimate">
														<Inputs patterns={patterns} setPatterns={setPatterns} onChange={(event, name)=>{
															
														}} patternIndex={idx} />
														{
															patterns.length > 1?
																<button onClick={()=>{
																	setPatterns(items=>items.filter((item, index)=>index!=idx))
																}} className="w-full h-[20px] text-center bg-[rgb(0,0,0,0.2)]">
																	Удалить
																</button>
															:<></>
														}
													</div>
												</>
											)
										}
										const { patterns: [patterns, setPatterns], pattern } = useContext(Context)
										return ( 
											<div className="flex flex-col p-2 gap-2 glass mt-[8px] mb-[8px]">
												<div className="flex flex-col gap-2">
													{patterns.map((pattern, idx)=>{
														return(
															<Item idx={idx} pattern={pattern} />
														)
													})}
													<button onClick={()=>{
														setPatterns(items=>[pattern, ...items])
													}} className="w-full h-[15px] text-center">
														Добавить еще +
													</button>
												</div>
											</div>
										)
									}
								}
							>
							</CustomWidgetComponent>
						</CustomWidgetComponent>
					</TextWidgetsContainer>		*/}							
					<div 
						id="additionally"  
						contentEditable={true} 
						suppressContentEditableWarning={true} 
						className="overflow-y-auto outline-none text-start text-[15px] border-[0px] max-h-[70vh] p-2 h-[500px] w-full break-normal p-5"
						onInput={()=>{
							if(document.getElementById("additionally"))setPatternText(Array.from(document.getElementById("additionally")?.childNodes??[]).map(childNode=>{
							    return (childNode as any)?.getAttribute?(childNode as any)?.getAttribute("data-text"):childNode.nodeValue
							}).filter(v=>v).join(""))
						}}
					>
	                    {
	                        additionallyHTML
	                    }
	                </div>
				</div>
			{
/*				<input className="w-full h-[50px] glass bg-transparent rounded-full p-5 font-semibold text-[20px]" vlaue={text} onChange={(e)=>{
					const splited = e.target.value.split("")
					if(splited[0])splited[0]=splited[0].toUpperCase()
					e.target.value = splited.join("")
				}} type="text" placeholder="Продажа товаров на каспи" />	*/}
			</div>
		</div>
	)
}

const Tab4 = () => {
	const {
		chatsFilter: [chats, setChats], 
		filterChecked: [filterChecked, setFilterChecked], 
		client
	} = useContext(TabsContext)
	const InitChats = async () => {
		const { data } = await supabase.from("AI_Examples").select("dont_follow_chats").eq("clientid", client.id)
        setChats((await client.getChats()).map(chat=>{
             const newChat = chat
             chat.isChecked = !(data?.[0]?.dont_follow_chats??[]).includes(chat?.serialized)
             return chat
        }))
	}

	useEffect(()=>{
		if(client){
			InitChats()
		}
	}, [client])

	return(
		<div className="flex flex-col justify-center items-center w-full h-screen bg-neon">
			<div className="w-[600px] h-[500px] mb-[50px] text-center flex flex-col relative items-center gap-5">
				<div className="text-[20px]">Выберите на какие контакты будет отвечать ИИ</div>
				<div className="flex gap-5 justify-center items-center">
			    	<Switch id="switcher" onCheckedChange={(checked)=>{
			    		setFilterChecked(checked)
			    	}}/>
			    	<Label className="text-[17px]" htmlFor="switcher">Разрешать отправку сообщения новым контактам</Label>
				</div>
				<p className="w-full border-solid border-b-[1px] border-[rgb(0,0,0,0.3)] p-2">Ваши контакты</p>
				<div className="grow glass w-full rounded-[20px]">
					<div>
						{/*header*/}
				        <div className="w-full flex mb-5 cursor-pointer">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button className="ml-auto leading-3 rounded-[10px]">
                                    	Выбрать
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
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
					</div>
					<div>
						{/*main*/}
						<div className="flex flex-col overflow-y-auto overflow-x-hidden w-full h-full text-[10px] pl-[30px]">
                            {
                                chats.length == 0?
                                    "Загрузка чатов..."
                                :
                                chats.map((chat, idx)=>{
                                    return (
                                        <Chat key={idx} {...{setChats, chat, idx, clientid: client.id}}/>
                                    )
                                })
                            }
                        </div>
					</div>
				</div>
			</div>
		</div>
	)
}

const Tab5 = () => {
	const {
		clientActive: [clientActive, setClientActive],
		client
	} = useContext(TabsContext)

	useEffect(()=>{
		if(client){
			client.getClientInfo("active").then(({active})=>{
				setClientActive(active??false)
			})
		}
	}, [client])

	return(
		<div className="flex flex-col justify-center items-center w-full h-screen bg-neon">
			<div className="w-[600px] h-[300px] text-center flex flex-col relative items-center gap-5">
				<div className="text-[20px]">Супер!</div>
				<div className="text-[16px]">
					Мы все заполнили теперь давайте запустим клиент. БУДЬТЕ ОСТОРЖНЫ! После запуска ИИ начнет отвечать всем людям, кроме тех кого Вы отключили на предыдущем пункте, пока что Вы можете пропустить этот этап и не запускать ИИ. Вы всегда сможете сделать это позже!
				</div>
				<div className="flex flex-col w-full text-center items-center gap-5">
				    {
		                clientActive?
		                    <Button className="text-[50px] p-[5px] h-[125px] w-[125px] bg-green-500 hover:bg-opacity-75 hover:bg-green-500" onClick={async ()=>{
		                        await client.setClientInfo({ active: false })
		                        setClientActive(false)
		                    }}><Power size={64} /></Button>
		                :
		                    <Button className="text-[50px] p-[5px] h-[125px] w-[125px] bg-red-500 hover:bg-opacity-75 hover:bg-red-500" onClick={async ()=>{
		                        await client.setClientInfo({ active: true })
		                        setClientActive(true)
		                    }}><Power size={64} /></Button>
		            }
		            {`Сейчас клиент ${clientActive?'"включен"':'"выключен"'} чтобы ${clientActive?'"отключить"':'"включить"'} его нажмите на кнопку выше. В ${clientActive?'"включенном"':'"выключенном"'} состоянии ИИ ${clientActive?'':'не'} будет отвечать на отправленные ему сообщения.`}
				</div>
			</div>
		</div>
	)
}

const Tab6 = () => {
	const {
		nextButton: {disabled: [diabledNext, setDisabledNext]},
		backButton: {disabled: [disabledBack, setDisabledBack]},
		client,
		/*From all tabs:*/
		typeCompanyText: [typeCompanyText, setTypeCompanyText],
		patternText: [patternText, setPatternText],	
		chatsFilter: [chatsFilter, setChatsFilter],
		filterChecked: [filterChecked, setFilterChecked],
		clientActive: [clientActive, setClientActive],
	} = useContext(TabsContext)
	const SendEdits = async () => {
		await client.setClientInfo({
			active: clientActive,
			ignoreContacts: {
				ignoreNewUser: filterChecked,
				ignoreList: (chatsFilter??[]).filter(chat=>!chat.isChecked).map(chat=>chat?.serialized)
			},
			patternText,
			typeCompanyText,
		})
		const completed_stages = (await client.getClientInfo("completed_stages")).completed_stages
		await client.setClientInfo({completed_stages: {...completed_stages, actions_from_the_user: true}})
		window.location.href = "/"
	}

	useEffect(()=>{
		setDisabledNext(true)
		setDisabledBack(true)
		SendEdits()
	}, [client])

	return(
		<div className="flex flex-col justify-center items-center w-full h-screen bg-neon">
			<div className="flex flex-col justify-center items-center w-full h-screen bg-neon absolute">
				<div className="w-[200px] h-[200px] mask-loader bg-[#6d07d8]" />
				Сохраняем Ваши изменения, пожалуйста подождите...
			</div>
		</div>
	)
}

export default function Page(
	{
		params: {
			clientid
		}
	}
) {
	const auth = useAuth()
	const [client, setClient] = useState(null)
	const { hash } = useHash()
	const [tab, setTab] = useState("")

	// Tabs values
	const [typeCompanyText, setTypeCompanyText] = useState("")
	const [patternText, setPatternText] = useState("")
	const [chatsFilter, setChatsFilter] = useState([])
	const [filterChecked, setFilterChecked] = useState(false)
	const [clientActive, setClientActive] = useState(false)

	// Buttons states
	const [backButtonDisabled, setBackButtonDisabled] = useState(false)
	const [nextButtonDisabled, setNextButtonDisabled] = useState(false)

	const onBackClick = useRef(null)
	const onNextClick = useRef(null)

	const setStage = (stage) => {
		window.location.hash = "stage-" + (stage<1?1:stage)
	}
	const getStage = () => {
		return hash.replace("#", "")==""?1:Number(hash.replace("#stage-", ""))
	}

	useEffect(()=>{
	 	if(!!auth.WAClients.length){
	 		setClient(auth.getClient(clientid))
	 	}
	}, [auth.WAClients])
	useEffect(()=>{
		setTab(hash.replace("#", "")==""?"stage-1":hash.replace("#", ""))
	}, [hash])
	return ( 
		<TabsContext.Provider value={
			{
				typeCompanyText: [typeCompanyText, setTypeCompanyText],
				patternText: [patternText, setPatternText],	
				chatsFilter: [chatsFilter, setChatsFilter],
				filterChecked: [filterChecked, setFilterChecked],
				clientActive: [clientActive, setClientActive],
				WAClient: auth.WAClients.find(client=>client.id == clientid),					
				auth: auth,
				client: client,
				backButton: {disabled: [backButtonDisabled, setBackButtonDisabled], onBackClickRef: onBackClick},
				nextButton: {disabled: [nextButtonDisabled, setNextButtonDisabled], onNextClickRef: onNextClick}
			}
		}>					
			<div className="mt-[-8px] h-screen">			
					<Tabs value={tab}>
						<TabsContent value="stage-1">					
							<Tab1/>
						</TabsContent>
						<TabsContent value="stage-2">
							<Tab2/>
						</TabsContent>				
						<TabsContent value="stage-3">
							<Tab3/>
						</TabsContent>					
						<TabsContent value="stage-4">
							<Tab4/>
						</TabsContent>						
						<TabsContent value="stage-5">
							<Tab5/>
						</TabsContent>						
						<TabsContent value="stage-6">
							<Tab6/>
						</TabsContent>
					</Tabs>
				<div className="absolute gap-5 flex p-10 right-0 bottom-0 pr-[20] justify-end">
					<Button disabled={backButtonDisabled} onClick={async ()=>{
						onBackClick.current=null
						if(getStage() == 1){
							window.location.href = "/"
						}
						setStage(getStage()-1)
					}}>
						Назад
					</Button>
					<Button disabled={nextButtonDisabled} onClick={async ()=>{
						onNextClick.current=null
						setStage(getStage()+1)
					}}>
						Далее
					</Button>
				</div>
			</div>
		</TabsContext.Provider>
	)
}