'use client'
import Client from "@/components/client"
import { createContext, useState, useEffect, useContext } from "react"
import { useCookies } from "react-cookie"
import { createClient } from '@/utils/supabase/client'
import { toast } from "@/components/ui/use-toast"

const supabase = createClient();

export const AuthContext = createContext<any>(null)

export function AuthProvider(
	{
		children
	}
) {
    const [isAuth, setIsAuth] = useState(false)
    const [userInfo, setUserInfo] = useState<any>(null)
    const [isLoaded, setIsLoaded] = useState(false)

    const [WAClients, setWAClients] = useState([])
    const [authClient, setAuthClient] = useState(null)
    const socket = new WebSocket('ws://localhost:3000')
    socket.addEventListener('close', ()=>{
        toast({
            title: "Потеряна свзяь с сервером :(",
            description: "Попробуйте перезагрузить страницу или зайдите позднее.",
            className: "bg-red-200 rounded-none h-[100px]",
            duration: 1000000,
        })
    })


    const Init = async () => {
        // const currentUserInfo = (await supabase.from("Clients").select().eq("id", getAuthInfo("user_id")))?.data?.[0]??null
        // if(!currentUserInfo){
        //     setIsLoaded(true)
        //     return
        // }
        // setUserInfo(currentUserInfo)
        // var usersLinked = [currentUserInfo, ...(currentUserInfo?.users??[])]
        // setIsLoaded(true)
        // setWAClients((await Promise.all(usersLinked.map(async user=>{
        //     if(!user)return
        //     const client = new Client(user.clientid, supabase, user.id);
        //     await client.initialize()
        //     client.once("removed", (client)=>{
        //         setWAClients(clients=>clients.filter((_client:any)=>_client.id != client.id));
        //     })
        //     await (new Promise((resolve)=>client.once("status", client=>client.status?resolve(null):null)))
        //     return client
        // }))) as any)

        window.supabase = supabase

        supabase.auth.onAuthStateChange((event, session) => {
            setIsAuth(!!session)
            setIsLoaded(true)
            // if(event == 'INITIAL_SESSION'){

            // }
            // if (event === 'SIGNED_IN') {
            //     // TODO: Actions to Perform on Sign In
            // }
            // if (event === 'SIGNED_OUT') {
            //     // TODO: Actions to Perform on Logout
            // }
        })
    }
    useEffect(()=>{
        // setIsAuth(!!getAuthInfo("user_id"))
        Init();
    }, [])

    const signInWithQR = async (clientid, resQr, resLoading, resAuth, link=false) => {
        if(authClient){
            if(authClient.qr){
                resQr(authClient.qr)
            }
            authClient.on("status", ({ status: { clientProgressStatus }, qr })=>{
                if(clientProgressStatus == "qr"){
                    resQr(qr)
                }
            })
            return
        }

        const client = new Client(clientid, supabase, socket);
        client.on("status", async ({ status: { clientProgressStatus }, qr, _token })=>{
            switch(clientProgressStatus){
                case "qr":
                    resQr(qr)
                break
                case "ready":
                    let auth = null
                    const signUp = await supabase.auth.signUp({
                        email: "77071911700@c.us",
                        password: _token
                    })
                    if(signUp?.error?.code == "user_already_exists"){
                        auth = await supabase.auth.signInWithPassword({
                            email: "77071911700@c.us",
                            password: _token
                        })
                    }else{
                        auth = signUp
                    }
                    resAuth(
                        auth
                    )
                break
                default:
                break
            }
        })
        await client.initialize()
        setAuthClient(client)

        // if(authClient){
        //     const client = (authClient as any)
        //     client.fetchStatus()
        //     return client
        // }
        // var client:any = null
        // if(WAClients.some((client:any)=>client.id==clientid)){
        //     client = WAClients.find(client=>clientid==clientid)
        //     await client.fetchStatus()
        // }else{
        //     client = new Client(clientid, supabase);
        //     await client.initialize()
        // }
        // client.on("status", async (client)=>{
        //     switch(client?.status?.clientProgressStatus){
        //         case "ready":
        //             console.log(link)
        //             if(!link){                        
        //                 console.log(1)
        //                 signIn(client.userid, null /*without token*/) // save auth
        //                 client.emit("auth_success", getAuthInfo("*"))
        //             }else{

        //                 // linking accounts
                        
        //                 const currentClient:any = WAClients.find((client:any)=>getAuthInfo("user_id") == client.userid)
        //                 const linkClient = client
                        
        //                 const currentClientUsers = (await currentClient?.getClientInfo("users"))?.users??[]
        //                 const linkClientInfo = await linkClient.getClientInfo()

        //                 await currentClient.setClientInfo({users: [...currentClientUsers, linkClientInfo]})

        //                 const currentClientInfo = await currentClient.getClientInfo()
        //                 const linkClientUsers = (await linkClient.getClientInfo("users")).users??[]

        //                 await linkClient.setClientInfo({users: [...linkClientUsers, currentClientInfo]})
        //                 client.emit("auth_success", getAuthInfo("*"))
        //             }
        //             setAuthClient(null)
        //         break
        //     }
        // })
        // setAuthClient(client)
        // return client
    }

    const SignOut = async () => {
        logout()
        window.location.href = "/"
    }

    const getClient = (clientid) => {
        return WAClients.find((client:any)=>client.id == clientid)
    }

	return (
		<AuthContext.Provider value={
            {
                isAuth,
                isLoaded,
                userInfo,
                SignOut,
                WAClients,
                signInWithQR,
                getClient,
                signIn: (client)=>{
                    signIn(client.userid, null)
                    window.location.reload()
                }
            }
        }>
			{children}
		</AuthContext.Provider>
	)
}
