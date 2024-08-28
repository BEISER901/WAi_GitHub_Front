import { useState, useEffect } from "react"
import { useCookies } from "react-cookie"

export const useAuth = (supabase) => {
    const [cookies, setCookie, removeCookie] = useCookies(['auth_info'])
    const [isAuth, setIsAuth] = useState(false)
    const [userInfo, setUserInfo] = useState<any>(null)
    const [isLoaded, setIsLoaded] = useState(false)

    const Auth = async () => {
        setUserInfo((await supabase.from("Clients").select().eq("clientid", cookies?.auth_info?.clientid))?.data?.[0]??null)
        setIsLoaded(true)
    }

    useEffect(()=>{
        Auth();
    }, [])

    const SignOut = async () => {
        removeCookie("auth_info")
        window.location.href = "/"
    }

    const ClientInfoById = async (clientid) => {
        return (await supabase.from("Clients").select().eq("clientid", clientid))?.data?.[0]
    }

    const SetStatusByClientID = async (clientid, status) => {
        await supabase.from("Clients").update({ status }).eq("clientid", clientid)
        setCookie("auth_info", { ...cookies.auth_info, status })
        window.location.href = "/"
    }

    const AccountLink = async ({id, clientid, pushname}) => {
        if(userInfo){            
            await (async ()=>{
                const users = (await supabase.from("Clients").select("users").eq("id", userInfo.id))?.data[0]?.users??[]
                await supabase.from("Clients").update({users: [...users, {id, clientid, pushname}]}).eq("id", userInfo.id)
            })();
            await (async ()=>{
                const users = (await supabase.from("Clients").select("users").eq("id", id))?.data[0]?.users??[]
                await supabase.from("Clients").update({users: [...users, {id: userInfo.id, clientid: userInfo.clientid, pushname: userInfo.pushname}]}).eq("id", id)
            })();
            window.location.href = "/"
        }
    }

    const SignInWithID = async (id) => {
        const { data } = await supabase.from("Clients").select().eq("id", id)
        setCookie("auth_info", { clientid: data[0].clientid, status: "import", auth: true })
        window.location.href = "/"
    }

    const SignUpWithID = async (clientid, id, pushname) => {
        await supabase.from("Clients").upsert({clientid, id, pushname, status: "import"})
        setCookie("auth_info", { clientid: clientid, status: "import", auth: true })
        window.location.href = "/"
    }

    const CreateAccountWithID = async (clientid, id, pushname) => {
        await supabase.from("Clients").upsert({clientid, id, pushname, status: "import"}).select()
    }

    const ChangeActiveClientByID = async (clientid, change) => {
        await supabase.from("Clients").update({active: change}).eq("clientid", clientid)
    }

    return (
        {
            isAuth,
            SignUpWithID,
            AccountLink,
            CreateAccountWithID,
            isLoaded,
            userInfo,
            SignInWithID,
            SignOut,
            SetStatusByClientID,
            ChangeActiveClientByID,
            ClientInfoById
        }
    )
}