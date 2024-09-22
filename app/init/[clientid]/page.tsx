'use client'
import { useEffect, useState, useContext, createContext } from "react"
import { createClient } from '@/utils/supabase/client'
import { useAuth } from "@/components/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import { useHash } from "@/components/hooks/useHash"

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

// Tabs contents

const TabsContext = createContext()

const Tab1 = () => {
	return(
		<div className="flex flex-col justify-center items-center jus w-full h-full bg-neon absolute">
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
			<div className="flex flex-col justify-center items-center w-full h-full bg-neon absolute">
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
	const { WAClient, typeCompanyText: [typeCompany] } = useContext(TabsContext)
	const [additionallyHTML, setAdditionallyHTML] = useState("")
	const [loading, setLoading] = useState(true)
	
	const TabInit = async () => {	
		console.log(typeCompany)	
		const pattern = await WAClient.generatePattern("Сдача квартир в аренду")
		console.log(pattern)	
		
		let jsxcomponent = <>{pattern}</> // JSX component with text 

		// Inject JSX components to text in JSX component

		jsxcomponent = injectJSXToTextChild(
			"<text!>", 
			"<!text>", 
			jsxcomponent, 
			({
				value: { name, array }
			}) => {
				// Component
				return <><span suppressContentEditableWarning={true} contentEditable={false}><input onFocus={(e)=>{
					e.target.style.width = "100%"
				}} onBlur={e=>{
					e.target.style.width = ""
				}} onChange={e=>{
					startWithUpKey(e)
				}} className={`max-w-full mt-[8px] mb-[8px] glass bg-transparent rounded-full font-semibold text-[15px] p-2`} type="text" placeholder={name}/></span><br/></>
			}
		)
		jsxcomponent = injectJSXToTextChild(
			"<listitem!>", 
			"<!listitem>", 
			jsxcomponent, 
			({value}) => {
				// Component

				const [arr, setArr] = useState([])

				const item = injectJSXToTextChild(
									"<textrow!>", 
									"<!textrow>", 
									<>{value}</>, 
									({ value: {name} })=>{
										return <input onChange={e=>{
													startWithUpKey(e)
												}} className="bg-transparent" type="text" placeholder={name}/>
									}
								)
				return ( 
					<div suppressContentEditableWarning={true} contentEditable={false} className="flex flex-col p-2 gap-2 glass mt-[8px] mb-[8px]">
						<div className="flex flex-col gap-2">
							{...arr}
							{item}
						</div>
					</div>
				)
			}
		)

		//

		setAdditionallyHTML(jsxcomponent)		
		setLoading(false)
	}

	useEffect(()=>{
		if(WAClient){
			TabInit()
		}
	}, [WAClient, typeCompany])
	return(
		loading?
		<div className="flex flex-col justify-center items-center w-full h-full bg-neon absolute">
			<div className="w-[200px] h-[200px] mask-loader bg-[#6d07d8]" />
		</div>
		:
		<div className="flex flex-col justify-center items-center w-full h-full bg-neon absolute">
			<div className="w-full h-fit text-center flex flex-col relative items-center gap-5">
				<div className="text-[20px]">Теперь давайте заполним анкету.</div>
				<div className="text-[16px] text-center">Мы составили анкету специально для Вашего бизнеса введите недостающие данные в поля для заполнения, если Вы считаете что анкета не подходит Вы можете перепичать текст или сгенерировать новую анкету:</div>
				<div className="w-full">					
					<div id="additionally"  contentEditable={true} suppressContentEditableWarning={true} className="overflow-y-auto outline-none text-start text-[15px] border-[0px] max-h-[70vh] p-2 h-[500px] w-full break-normal p-5">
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
	const {typeCompanyText: [typeCompany, setTypeCompany]} = useContext(TabsContext)
	return(
		<div className="flex flex-col justify-center items-center w-full h-full bg-neon absolute">
			<div className="w-[600px] h-[300px] text-center flex flex-col relative items-center gap-5">
				<div className="text-[20px]">Выберите на какие контакты будет отвечать ИИ</div>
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

	// Buttons states
	const [backButtonDisabled, setBackButtonDisabled] = useState(false)
	const [nextButtonDisabled, setNextButtonDisabled] = useState(false)

	const setStage = (stage) => {
		window.location.hash = "stage-" + (stage<1?1:stage)
	}
	const getStage = () => {
		return hash.replace("#", "")==""?1:Number(hash.replace("#stage-", ""))
	}

	// useEffect(()=>{
	// 	if(!!auth.WAClients.length){
	// 		console.log(auth.WAClients.find(client=>client.id == clientid))
	// 	}
	// }, [auth.isLoaded, auth.WAClients])
	useEffect(()=>{
		setTab(hash.replace("#", "")==""?"stage-1":hash.replace("#", ""))
	}, [hash])
	return ( 
		<div className="mt-[-8px]">			
			<Tabs value={tab}>
				<TabsContext.Provider value={
					{
						typeCompanyText: [typeCompanyText, setTypeCompanyText],
						patternText: [patternText, setPatternText],	
						WAClient: auth.WAClients.find(client=>client.id == clientid),					
						backButton: {disabled: [backButtonDisabled, setBackButtonDisabled]},
						nextButton: {disabled: [nextButtonDisabled, setNextButtonDisabled]}
					}
				}>					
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
				</TabsContext.Provider>
			</Tabs>
			<div className="absolute gap-5 flex w-full bottom-0 p-10 pr-[150px] justify-end">
				<Button disabled={backButtonDisabled} onClick={()=>{
					if(getStage() == 1){
						window.location.href = "/"
					}
					setStage(getStage()-1)
				}}>
					Назад
				</Button>
				<Button disabled={nextButtonDisabled} onClick={()=>setStage(getStage()+1)}>
					Далее
				</Button>
			</div>
		</div>
	)
}