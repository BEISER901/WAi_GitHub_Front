'use client'
import { createClient } from '@/utils/supabase/client'
import { Button } from "@/components/ui/button"
import { Suspense, useState, useEffect } from "react"
import { useAuth } from "@/components/hooks/useAuth"
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardFooter,
    CardDescription,
} from "@/components/ui/card"
import Image from "next/image"
import { cn } from "@/lib/utils"
import Loading from "./loading.jsx"

const supabase = createClient();

const Loader = async () => {
    return(
        <Loading />
    )
}

const ClientCard = ({WaClient, onClick}) => {
    const [client, setClient] = useState<any>(null)
    const [loading, setLoading] = useState(false)

    // style //
    const [statusBackgroundColor, setStatusBackgroundColor] = useState("")
    const [statusText, setStatusText] = useState("")
    const [backgroundWebColor, setBackgroundWebColor] = useState("")
    const [backgroundWebOpacity, setBackgroundWebOpacity] = useState("10")
    const [cardBorderColor, setCardBorderColor] = useState("")
    const [cardText, setCardText] = useState("")
    const [cardClasses, setCardCardClasses] = useState("")
    //////////

    const [disabled, setDisable] = useState(false)

    const setClientStyle = async (status, completed_stages) => {
        setBackgroundWebColor("bg-gray-200") // default
        setBackgroundWebOpacity("10") // default
        setCardText("Нажмите чтобы узнать подробности") //default
        setCardCardClasses("") // default
        setDisable(false) // default
        switch(status.clientProgressStatus){
            case "authenticated":
                if(!status?.recentMsgsSynced){
                    setStatusBackgroundColor("bg-yellow-400")
                    setStatusText("Синхронизация...")
                    setCardBorderColor("border-yellow-500")
                    setDisable(true)
                    setCardText("Пожалуйста подождите это может занять некторое время...")
                    break
                }
                if(!completed_stages?.trained){
                    setStatusBackgroundColor("bg-yellow-400")
                    setStatusText("Обработка данных...")
                    setCardBorderColor("border-yellow-500")
                    setCardText("Это может занять несколько минут после Вы можете начать работу с ботом.")
                    setDisable(true)
                    break
                }                
                if(!completed_stages?.actions_from_the_user){
                    setStatusBackgroundColor("bg-yellow-400")
                    setStatusText("Требуются действия")
                    setCardBorderColor("border-yellow-500")
                    setCardText("Нам нужна некторая информация от Вас, чтобы начать работу.")
                    break
                }
                setStatusBackgroundColor("bg-green-400")
                setStatusText("Запущен")
                setCardBorderColor("border-green-500")
            break
            case "ready":
                if(!status?.recentMsgsSynced){
                    setStatusBackgroundColor("bg-yellow-400")
                    setStatusText("Синхронизация...")
                    setCardBorderColor("border-yellow-500")
                    setDisable(true)
                    setCardText("Пожалуйста подождите это может занять некторое время...")
                    break
                }
                if(!completed_stages?.trained){
                    setStatusBackgroundColor("bg-yellow-400")
                    setStatusText("Обработка данных...")
                    setCardBorderColor("border-yellow-500")
                    setCardText("Это может занять несколько минут после Вы можете начать работу с ботом.")
                    setDisable(true)
                    break
                }                
                if(!completed_stages?.actions_from_the_user){
                    setStatusBackgroundColor("bg-yellow-400")
                    setStatusText("Требуются действия")
                    setCardBorderColor("border-yellow-500")
                    setCardText("Нам нужна некторая информация от Вас, чтобы начать работу.")
                    break
                }
                setStatusBackgroundColor("bg-green-400")
                setStatusText("Запущен")
                setCardBorderColor("border-green-500")
            break
            case "qr":
                setStatusBackgroundColor("bg-red-500")
                setStatusText("Требуется повторный вход")
                setCardBorderColor("border-red-500")
                setCardText("Нажмите для входа")
            break
            case "-":
                setStatusBackgroundColor("bg-red-500")
                setStatusText("Не возможно подключиться")
                setCardBorderColor("border-red-500")
                setDisable(true)
            break
        }
    }

    const ClientsInfo = async () => {        
        setLoading(true)
        if(!WaClient)return
        const completed_stages = await WaClient.getClientInfo("completed_stages").then(req=>req?.completed_stages);
        setClient(WaClient)
        if(WaClient?.status.clientProgressStatus == "ready"  || WaClient?.status.clientProgressStatus == "authenticated"  || WaClient?.status.clientProgressStatus === "qr" || WaClient?.status.clientProgressStatus === "requires_action" || WaClient?.status.clientProgressStatus === "-")setLoading(false)
        setClientStyle(WaClient.status, completed_stages)
        console.log(WaClient)
        supabase
          .channel('switch_completed_stages')
          .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'Clients', filter: `id=eq.${WaClient.userid}` }, payload => {
            setClientStyle(WaClient?.status, payload.new.completed_stages)
          })
          .subscribe()

        WaClient.on("status", async client=>{
            const completed_stages = await WaClient.getClientInfo("completed_stages").then(req=>req?.completed_stages);
            if(!client?.status)return
            if(client?.status?.clientProgressStatus === "disconnected") setLoading(true)
            if(client?.status?.clientProgressStatus === "ready" || client?.status?.clientProgressStatus === "authenticated" || client?.status.clientProgressStatus === "qr" || client.status?.clientProgressStatus === "qr" || client.status?.clientProgressStatus === "requires_action" || client.status?.clientProgressStatus === "-")setLoading(false)
            setClient(client)

            // Set style
            setClientStyle(client.status, completed_stages)
        })
    }

    useEffect(()=>{
        ClientsInfo()
    }, [WaClient])
    return(
        <Card disabled={disabled} onClick={()=>onClick(WaClient, disabled)} className={`cursor-pointer ${disabled?"opacity-50":"hover:border-dashed"} overflow-hidden border-solid border-2 border-indigo-600 rounded-[40px] rounded-br-none w-[380px] h-[200px] ${loading?"border-b-gray-400 border-l-gray-400 border-r-gray-300 border-t-gray-300":`${cardBorderColor} ${cardClasses}`}`}>
            {
                loading?
                    <CardHeader className="h-full w-full flex justify-center items-center">
                        <div className="mask-loader bg-liner-animation unanimate h-[200px] w-[200px] z-20 relativ"/>
                    </CardHeader>
                :
                    <>
                        <div className="z-20 relative w-full flex justify-end h-[10px]">
                            <div className={`rounded-lg text-white p-[10px] flex justify-center items-center ${statusBackgroundColor}`}>
                                <p>
                                    {statusText}
                                </p>
                        </div>
                        </div>
                        <CardHeader className="z-20 relative">
                            <CardTitle className="gradient-text text-[16pt]">Клиент {client?.userid}</CardTitle>
                            <CardDescription>
                                {cardText}
                            </CardDescription>
                        </CardHeader>
                        <div className={`bg-web mt-[-100px] unanimate opacity-${backgroundWebOpacity} ${backgroundWebColor} unanimate`}/>
                    </>
            }
        </Card>
    )
}

export default function Page() {
    const [clients, setClients] = useState<any[]>([])
    const auth = useAuth()
    
    const fetchClients = async () => {
        const { data } = await supabase.from("Clients").select("id, clientid, status, users").eq("clientid", auth.userInfo?.clientid)
        const users = await Promise.all((data?.[0]?.users??[] as any[]).map(async user=>{
            console.log(user)
            return await auth.WAClients.find(client=>client.id == user.clientid).getClientInfo()
        }))
        setClients([data?.[0], ...(users as any[])])
    }

    useEffect(()=>{
        if(auth.isLoaded && auth.userInfo && !!auth.WAClients.length){
            fetchClients() 
        }
    }, [auth.isLoaded, auth.WAClients])

    if(!auth.isLoaded){
        return(
            <div/>
        )
    }

    return (
            auth.isAuth ?
            // <div className="flex justify-center">          
            //     <div className="absolute w-fit min-w-[900px] h-full flex flex-col">
            //         <div className="h-[100px] flex w-full">
            //             <div>
            //                 <div className="ml-auto flex justify-center items-center h-[80px]">
            //                     <Button onClick={()=>auth.SignOut()}>Выйти</Button>
            //                 </div>
            //             </div>
            //             <div className="ml-auto mr-10 mt-5">
            //                 <div className="ml-auto flex justify-center items-center h-[50px]">
            //                     <p>{auth.userInfo.pushname}</p>
            //                     <Image width={50} height={50} className="rounded-full" src="/default_user.jpg" alt=""/>
            //                 </div>
            //             </div>
            //         </div>
            //         <div className="w-full flex flex-col">  
            //             <div className="w-full flex mb-5 justify-start">
            //                 <div className="w-fit h-fit pr-5 border-r-2">   
            //                     <ClientCard onClick={async (WaClient, disabled)=>{
            //                             const client = auth.WAClients[0]
            //                             if(disabled)return;
            //                             const completed_stages = await WaClient.getClientInfo("completed_stages").then(req=>req?.completed_stages);
            //                             switch(true){
            //                                 case WaClient?.status?.clientProgressStatus == "qr":
            //                                     window.location.hash = (()=>{
            //                                         const hashArray = window.location.hash.replace("#", "").split("&").filter(el=>el!='')
            //                                         hashArray.push({"import": `import${client?.id}_modal`, "authenticated": `client${client?.id}_modal`}[client?.status?.clientProgressStatus]??`auth${client?.id}_modal`)
            //                                         return hashArray.join("&")
            //                                     })()
            //                                 break
            //                                 case !completed_stages?.actions_from_the_user:
            //                                     window.location.href = "/init/"+WaClient.id
            //                                 break 
            //                                 default:
            //                                     window.location.hash = (()=>{
            //                                         const hashArray = window.location.hash.replace("#", "").split("&").filter(el=>el!='')
            //                                         hashArray.push(`client${client?.id}_modal`)
            //                                         return hashArray.join("&")
            //                                     })()
            //                                 break
            //                             }
            //                         }} WaClient={auth.WAClients[0]}/>                                 
            //                 </div>
            //                 <div className="h-full p-5 grow">
            //                     <div className="h-full break-words w-[400px] text-gray-700">
            //                         Добро пожаловать в Ваш аккаунт WAi! Вы можете привязать новый аккаунт к текущему чтобы управлять ими отсюда. 
            //                     </div>
            //                 </div>
            //             </div>    
            //             {
            //                 !clients.filter((_,index)=>index!=0).length?
            //                     <div className="w-full flex justify-center text-center p-5">
            //                         <div className="w-[450px] text-gray-700">
            //                             У Вас не привязан не один аккаунт WAi добавьте или создайте его, нажав на кнопку "Добавить новый клиент"
            //                         </div>
            //                     </div>
            //                 :
            //                     <div className="w-full flex justify-center text-center p-5">
            //                         <div className="w-[450px] text-gray-700">
            //                             Переключитесь на другой аккаунт нажав на него:
            //                         </div>
            //                     </div>
            //             }                        
            //             <div className="w-full flex flex-wrap gap-2 justify-center">                            
            //                 {auth.WAClients.slice(1).map((client, idx)=>{
            //                     return(
            //                         <ClientCard onClick={(WaClient, disabled)=>{
            //                             auth.signIn(client)
            //                         }} WaClient={client}/>
            //                     )
            //                 })}
            //                 <Card onClick={()=>{
            //                     window.location.hash = (()=>{
            //                         const hashArray = window.location.hash.replace("#", "").split("&").filter(el=>el!='')
            //                         hashArray.push("auth_modal")
            //                         return hashArray.join("&")
            //                     })()
            //                 }} className={cn("cursor-pointer hover:border-dashed border-solid border-2 border-gray-400 rounded-[60px] w-[380px] h-[200px]", "", { 'opacity-30': false })}>
            //                     <CardTitle className="gradient-text text-[16pt] w-full flex justify-center">
            //                         <svg xmlns="http://www.w3.org/2000/svg" width="100px" height="100px" viewBox="0 0 24 24" fill="none">
            //                             <path d="M15 12H12M12 12H9M12 12V9M12 12V15M17 21H7C4.79086 21 3 19.2091 3 17V7C3 4.79086 4.79086 3 7 3H17C19.2091 3 21 4.79086 21 7V17C21 19.2091 19.2091 21 17 21Z" stroke="gray" stroke-width="2" stroke-linecap="round"/>
            //                         </svg>
            //                     </CardTitle>
            //                     <CardDescription className="text-center">
            //                         Добавить новый клиент.
            //                     </CardDescription>
            //                 </Card>
            //             </div>          
            //         </div>
            //     </div>
            // </div>
            <></>
        :
            <>
                <div className="startAnimationForChilds text-white gap-10 absolute z-10 w-screen h-[60px] flex items-center p-2 pl-10">
                    <div className="mask-brend-icon h-full w-[100px] bg-gray-300" />
                    <div className="h-full border-solid border-[1px] border-gray-400" />
                    <div className="cursor-pointer hover:text-[125%]">
                        О нас
                    </div>    
                    <div className="cursor-pointer hover:text-[125%]">
                        Обратная связь
                    </div>
                    <div className="cursor-pointer hover:text-[125%]">
                        Как пользоваться?
                    </div>
                    <div className="ml-auto h-full w-[200px]">
                        <svg viewBox="0 0 461.001 461.001" className="h-full cursor-pointer rounded-[10px] transform hover:scale-[120%]">
                            <path fill="#F61C0D" d="M365.257,67.393H95.744C42.866,67.393,0,110.259,0,163.137v134.728 c0,52.878,42.866,95.744,95.744,95.744h269.513c52.878,0,95.744-42.866,95.744-95.744V163.137 C461.001,110.259,418.135,67.393,365.257,67.393z M300.506,237.056l-126.06,60.123c-3.359,1.602-7.239-0.847-7.239-4.568V168.607 c0-3.774,3.982-6.22,7.348-4.514l126.06,63.881C304.363,229.873,304.298,235.248,300.506,237.056z"/>
                        </svg>
                    </div>
                </div>
                <div className="absolute overflow-y-auto w-screen h-screen bg-[url(/assets/images/earth_bg_1.webp)] bg-contain flex flex-col-reverse items-center">                    
                    <div className="flex absolute opacity-90 w-full h-full flex flex-col justify-center items-center bg-black">
                        <div className="absolute w-full h-full overflow-y-scroll flex justify-center" onScroll={(e)=>{
                            if(!e.target.scrollTop){
                                e.target.classList.remove("opacity-100")
                                e.target.classList.remove("z-20")
                                e.target.classList.add("opacity-80")
                            }else{
                                e.target.classList.add("z-20")
                                e.target.classList.remove("opacity-80")
                                e.target.classList.add("opacity-100")
                            }
                        }}>                    
                            <div className="startAnimationForChilds relative top-[100%] mt-[-120px] border-solid border-[0.1px] border-gray-800 text-gray-100 w-[80%] h-[1000px] bg-black flex flex-col items-center rounded-t-lg pointer-event-none">
                                <p className="text-white text-[20px] p-5">
                                    Подключяйтесь к WAi и ведите бизнес с удовольствием!
                                </p>
                                <div className="p-[70px] pt-0 text-justify">
                                    Откройте для себя новые горизонты в ведении бизнеса с WAi! Мы предлагаем уникальные инструменты и ресурсы, которые сделают вашу работу более эффективной и приятной. Забудьте о рутине — наш интуитивно понятный интерфейс и инновационные функции помогут вам сосредоточиться на главном. Присоединяйтесь к сообществу успешных предпринимателей, обменивайтесь идеями и находите вдохновение. С WAi ваш бизнес будет процветать, а каждый день станет новым шагом к успеху!
                                </div>
                            </div>
                        </div>
                        <div className="startAnimationForChilds w-[300px]">                    
                            <Button disabled={!auth.isLoaded} onClick={()=>{
                                if(auth.isLoaded)window.location.hash = (()=>{
                                    const hashArray = window.location.hash.replace("#", "").split("&").filter(el=>el!='')
                                    hashArray.push("auth_modal")
                                    return hashArray.join("&")
                                })()
                            }} variant="outline" className="w-full z-10 relative overflow-hidden h-[50px] bg-green-400 text-white flex hover:bg-green-500 hover:text-gray-100">
                                <svg xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="100" height="100" viewBox="0 0 24 24" fill="white">
                                    <path d="M 12.011719 2 C 6.5057187 2 2.0234844 6.478375 2.0214844 11.984375 C 2.0204844 13.744375 2.4814687 15.462563 3.3554688 16.976562 L 2 22 L 7.2324219 20.763672 C 8.6914219 21.559672 10.333859 21.977516 12.005859 21.978516 L 12.009766 21.978516 C 17.514766 21.978516 21.995047 17.499141 21.998047 11.994141 C 22.000047 9.3251406 20.962172 6.8157344 19.076172 4.9277344 C 17.190172 3.0407344 14.683719 2.001 12.011719 2 z M 12.009766 4 C 14.145766 4.001 16.153109 4.8337969 17.662109 6.3417969 C 19.171109 7.8517969 20.000047 9.8581875 19.998047 11.992188 C 19.996047 16.396187 16.413812 19.978516 12.007812 19.978516 C 10.674812 19.977516 9.3544062 19.642812 8.1914062 19.007812 L 7.5175781 18.640625 L 6.7734375 18.816406 L 4.8046875 19.28125 L 5.2851562 17.496094 L 5.5019531 16.695312 L 5.0878906 15.976562 C 4.3898906 14.768562 4.0204844 13.387375 4.0214844 11.984375 C 4.0234844 7.582375 7.6067656 4 12.009766 4 z M 8.4765625 7.375 C 8.3095625 7.375 8.0395469 7.4375 7.8105469 7.6875 C 7.5815469 7.9365 6.9355469 8.5395781 6.9355469 9.7675781 C 6.9355469 10.995578 7.8300781 12.182609 7.9550781 12.349609 C 8.0790781 12.515609 9.68175 15.115234 12.21875 16.115234 C 14.32675 16.946234 14.754891 16.782234 15.212891 16.740234 C 15.670891 16.699234 16.690438 16.137687 16.898438 15.554688 C 17.106437 14.971687 17.106922 14.470187 17.044922 14.367188 C 16.982922 14.263188 16.816406 14.201172 16.566406 14.076172 C 16.317406 13.951172 15.090328 13.348625 14.861328 13.265625 C 14.632328 13.182625 14.464828 13.140625 14.298828 13.390625 C 14.132828 13.640625 13.655766 14.201187 13.509766 14.367188 C 13.363766 14.534188 13.21875 14.556641 12.96875 14.431641 C 12.71875 14.305641 11.914938 14.041406 10.960938 13.191406 C 10.218937 12.530406 9.7182656 11.714844 9.5722656 11.464844 C 9.4272656 11.215844 9.5585938 11.079078 9.6835938 10.955078 C 9.7955938 10.843078 9.9316406 10.663578 10.056641 10.517578 C 10.180641 10.371578 10.223641 10.267562 10.306641 10.101562 C 10.389641 9.9355625 10.347156 9.7890625 10.285156 9.6640625 C 10.223156 9.5390625 9.737625 8.3065 9.515625 7.8125 C 9.328625 7.3975 9.131125 7.3878594 8.953125 7.3808594 C 8.808125 7.3748594 8.6425625 7.375 8.4765625 7.375 z"></path>
                                </svg>
                                {auth.isLoaded?"Подключиться к WAi":"Авторизация..."}
                            </Button>
                            <div className="w-full mt-[-17px] z-0 relative h-[50px] opacity-80 rounded-b-lg neon-animation unanimate text-white flex mask-scattering"/>
                        </div>
                    </div>
                </div>
            </>
    )
}
