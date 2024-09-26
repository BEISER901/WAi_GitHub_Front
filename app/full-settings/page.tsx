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
	let indexInjectedChild = -1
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
                        if(value)indexInjectedChild = indexInjectedChild + 1
                        return (     
                            value?[<El index={indexInjectedChild} content={(value as any)} key={idx} firstTag={firstTag} lastTag={lastTag}/>, `${el.split(lastTag)[1]}`]:el                                  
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

const TabsContext = createContext<any>({})

const Questionnaire = () => {
	const { WAClient, patternText: [patternText, setPatternText], setSaveHandle } = useContext(TabsContext)
	const [additionallyHTML, setAdditionallyHTML] = useState<any>(<></>)
	const [loading, setLoading] = useState(true)
	
	const TabInit = async () => {	
		const { patternText } = await WAClient.getClientInfo("patternText")
		setPatternText(patternText)
		let jsxcomponent = <>{patternText}</> // JSX component with text 


		// Inject JSX components to text in JSX component

		jsxcomponent = injectJSXToTextChild(
			"<text!>", 
			"<!text>", 
			jsxcomponent, 
			({
				content: { name, array, value }
			}) => {
				// Component
				const [text, setText] = useState("")
				useEffect(()=>{
					setText(value)
				}, [])
				useEffect(()=>{
					if(document.getElementById("additionally"))setPatternText(Array.from(document.getElementById("additionally")?.childNodes??[]).map(childNode=>{
					    return (childNode as any).getAttribute?(childNode as any).getAttribute("data-text"):childNode?.nodeValue
					}).filter(v=>v).join(""))
				}, [text])
				return <><span data-text={`<text!>${JSON.stringify({name, value: text})}<!text>`} suppressContentEditableWarning={true} contentEditable={false}><input onFocus={(e)=>{
					e.target.style.width = "100%"
				}} onBlur={e=>{
					e.target.style.width = ""
				}} value={text} onChange={e=>{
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
						Object.keys(pattern??{}).map((rowKey, rowIndex)=>{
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
					({content, index}) => {
						// Component
						const { patterns: [patterns, setPatterns], pattern } = useContext(Context)
						useEffect(()=>{
							console.log(index)
						}, [])
						return ( 
							<div className="flex flex-col gap-2">
								<Item idx={index} />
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
					return [name, ""]
				}))
				const [patterns, setPatterns] = useState([pattern])

				useEffect(()=>{
					setPatterns(patterns=>{
						const _patterns = getValuesFromText("<listitem!>", "<!listitem>", content).map((itemtext)=>{
							return Object.fromEntries(getValuesFromText("<textrow!>", "<!textrow>", itemtext).map(({value, name})=>{
								return [name, value??""]
							}))
						})
						console.log(_patterns)
						return !(_patterns??[]).length?[pattern]:_patterns
					})
				}, [])

				useEffect(()=>{
					if(document.getElementById("additionally"))setPatternText(Array.from(document.getElementById("additionally")?.childNodes??[]).map(childNode=>{
					    return (childNode as any).getAttribute?(childNode as any).getAttribute("data-text"):(childNode as any)?.nodeValue
					}).filter(v=>v).join(""))
				}, [patterns])

				return(
					<Context.Provider value={{patterns: [patterns, setPatterns], pattern}}>					
						<div className="flex flex-col p-2 gap-2 glass mt-[8px] mb-[8px]"	 suppressContentEditableWarning={true} contentEditable={false} data-text={`<list!>${patterns.map(pattern=>`<listitem!>${Object.entries(pattern).map(([name, value])=>`<textrow!>${JSON.stringify({name, value})}<!textrow>`).join("")}<!listitem>`).join("")}<!list>`} >
							<ListItems content={content}/>
							<button onClick={()=>{
								setPatterns(items=>[pattern, ...items])
							}} className="w-full h-[15px] text-center">
								Добавить еще +
							</button>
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
		console.log(WAClient)
		if(WAClient){
			TabInit()
			console.log(document.getElementById("save"))
		}
	}, [WAClient])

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
							    return (childNode as any)?.getAttribute?(childNode as any)?.getAttribute("data-text"):childNode?.nodeValue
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

	const [saveHandle, setSaveHandle] = useState(null)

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
		setTab(hash.replace("#", ""))
	}, [hash])
	return ( 
		<TabsContext.Provider value={
			{
				typeCompanyText: [typeCompanyText, setTypeCompanyText],
				patternText: [patternText, setPatternText],	
				chatsFilter: [chatsFilter, setChatsFilter],
				filterChecked: [filterChecked, setFilterChecked],
				clientActive: [clientActive, setClientActive],
				WAClient: auth.getClient(auth?.userInfo?.clientid),					
				auth: auth,
				client: client,
				setSaveHandle
			}
		}>					
			<div className="mt-[-8px] h-screen">			
					<Tabs value={tab}>
						<TabsContent value="questionnaire">					
							<Questionnaire/>
						</TabsContent>
					</Tabs>
				<div className="absolute gap-5 flex p-10 right-0 bottom-0 pr-[20] justify-end">
					<Button onClick={async ()=>{
						window.location.href = "/"
					}}>
						Выйти
					</Button>
					<Button id="save" onClick={async ()=>{
						await auth.getClient(auth?.userInfo?.clientid).setClientInfo({patternText})
					}}>
						Сохранить
					</Button>
				</div>
			</div>
		</TabsContext.Provider>
	)
}