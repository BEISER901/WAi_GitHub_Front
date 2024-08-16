import { useState, useEffect } from "react"
import { useOnceCall } from "@/components/hooks/useOnceCall"

export const useAuth = (supabase) => {
    const [isAuth, setIsAuth] = useState(false)
    const [userMetadata, setUserMetadata] = useState<any>(null)
    const [userSession, setUserSession] = useState<any>(null)
    const [isLoaded, setIsLoaded] = useState(false)

    const Auth = async () => {
        const metadata = await supabase?.auth.getUser()
        const session = await supabase?.auth.getSession()
        setUserSession(session.data.session)
        setUserMetadata(metadata.data.user)
        setIsLoaded(true)
    }

    useEffect(()=>{
        Auth();
    }, [])

    const SignOut = async () => {
        const { error } = await supabase.auth.signOut()
        setIsAuth(false)
        return { error }
    }
    const SignUpWithEmail = async (email, password) => {
        const { data, error } = await supabase.auth.signUp({
            email: email,
            password: password,
            options: {
                emailRedirectTo: 'https://example.com/welcome',
            },
          })
        return {data, error}
    }
    const SignInWithEmail = async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password,
          })
        if(!error)setIsAuth(true)
        return {data, error}
    }
    const SignInWithGoogle = async () => {
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
          })
        if(!error)setIsAuth(true)

        return {data, error}
    }
    const SignInWithFacebook = async () => {
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'facebook',
          })
        if(!error)setIsAuth(true)
        return {data, error}
    }
    const SignInWithTwitter = async () => {
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'twitter',
          })
        if(!error)setIsAuth(true)
        return {data, error}
    }
    const UpdatePassword = async (password) => {
        const { data, error } = await supabase.auth.updateUser({ password: password })
        return {data, error}
    }
    const ForgotYourPassword = async (email, redirectUrl) => {
        const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: redirectUrl, 
        })
        return {data, error}
    }

    return (
        {
            SignOut,
            SignUpWithEmail,
            SignInWithEmail,
            SignInWithGoogle,
            SignInWithFacebook,
            SignInWithTwitter,
            UpdatePassword,
            ForgotYourPassword,
            Auth,
            isAuth,
            userMetadata,
            userSession,
            isLoaded
        }
    )
}