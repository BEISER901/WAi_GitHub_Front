import { useCookies } from "react-cookie"
export const authVariables = ['user_id', 'auth_token']
export const AuthUtil = () => {
    const [cookies, setCookie, removeCookie] = useCookies(authVariables)
    return (
        {
            logout: ()=>{
                authVariables.map((v)=>{removeCookie(v)})
            },    
            signIn: (...args)=>{
                args.map((arg, i)=>{if(authVariables[i])setCookie(authVariables[i], arg)})
            },
            getAuthInfo: (authVariable)=>{
                return authVariable?cookies[authVariable]:cookies
            }
        }
    )
}