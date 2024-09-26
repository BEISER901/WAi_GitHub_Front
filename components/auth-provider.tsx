'use client'
import Client from "@/components/client"
import { createContext, useState, useEffect, useContext } from "react"
import { useCookies } from "react-cookie"
import { createClient } from '@/utils/supabase/client'
import { AuthUtil } from '@/utils/auth/auth-util'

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
    const { logout, signIn, getAuthInfo } = AuthUtil()

    const Init = async () => {
        const currentUserInfo = (await supabase.from("Clients").select().eq("id", getAuthInfo("user_id")))?.data?.[0]??null
        if(!currentUserInfo){
            setIsLoaded(true)
            return
        }
        setUserInfo(currentUserInfo)
        var usersLinked = [currentUserInfo, ...(currentUserInfo?.users??[])]
        setIsLoaded(true)
        setWAClients((await Promise.all(usersLinked.map(async user=>{
            if(!user)return
            const client = new Client(user.clientid, supabase, user.id);
            await client.initialize()
            client.once("removed", (client)=>{
                setWAClients(clients=>clients.filter((_client:any)=>_client.id != client.id));
            })
            await (new Promise((resolve)=>client.once("status", client=>client.status?resolve(null):null)))
            return client
        }))) as any)
    }
    
    useEffect(()=>{
        Init();
    }, [])

    const signInWithQR = async (clientid, link=false) => {
        if(authClient){
            const client = (authClient as any)
            client.fetchStatus()
            return client
        }
        var client:any = null
        if(WAClients.some((client:any)=>client.id==clientid)){
            client = WAClients.find(client=>clientid==clientid)
            await client.fetchStatus()
        }else{
            client = new Client(clientid, supabase);
            await client.initialize()
        }
        client.on("status", async (client)=>{
            switch(client?.status?.clientProgressStatus){
                case "ready":
                    const { data } = await supabase.from("Clients").select().eq("id", client?.userid??"")
                    console.log(link)
                    if(!link){                        
                        console.log(1)
                        if(!data?.[0]){                            
                            await supabase
                            .from("Clients")
                            .upsert(
                                {
                                    clientid: client.id, 
                                    id: client.userid, 
                                    pushname: client.pushname, 
                                    status: client.status.clientProgressStatus
                                }
                            ) // Add new client
                        }else{
                            if(data[0].clientid != client.id)
                                await client.removeClient()
                        }
                        signIn(client.userid, null /*without token*/) // save auth
                        client.emit("auth_success", getAuthInfo("*"))
                    }else{
                        console.log(2)
                        if(!data?.[0]){
                            await supabase
                            .from("Clients")
                            .upsert(
                                {
                                    clientid: client.id, 
                                    id: client.userid, 
                                    pushname: client.pushname, 
                                    status: client.status.clientProgressStatus
                                }
                            ) // Add new client
                        }else{
                            if(data[0].clientid != client.id)
                                await client.removeClient()
                        }

                        // linking accounts
                        
                        const currentClient:any = WAClients.find((client:any)=>getAuthInfo("user_id") == client.userid)
                        const linkClient = client
                        
                        const currentClientUsers = (await currentClient?.getClientInfo("users"))?.users??[]
                        const linkClientInfo = await linkClient.getClientInfo()
                        console.log(currentClientUsers)

                        await currentClient.setClientInfo({users: [...currentClientUsers, linkClientInfo]})

                        const currentClientInfo = await currentClient.getClientInfo()
                        const linkClientUsers = (await linkClient.getClientInfo("users")).users??[]

                        await linkClient.setClientInfo({users: [...linkClientUsers, currentClientInfo]})
                        client.emit("auth_success", getAuthInfo("*"))
                    }
                    setAuthClient(null)
                break
            }
        })
        setAuthClient(client)
        return client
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
