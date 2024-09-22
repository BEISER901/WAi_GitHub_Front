import { useState, useEffect, useContext } from "react"
import { useCookies } from "react-cookie"
import { AuthContext } from '@/components/auth-provider'

export const useAuth = (supabase) => {
    const context = useContext(AuthContext)

    return (
        {
            ...context
        }
    )
}