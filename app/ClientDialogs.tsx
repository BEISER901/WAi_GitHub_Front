'use client'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import { Suspense } from "react"
import { useHash } from "@/components/hooks/useHash"
import { useAuth } from "@/components/hooks/useAuth"
import { createClient } from '@/utils/supabase/client'

import { ClientImport } from "@/components/modals/ClientImport"
import { ClientAuth } from "@/components/modals/ClientAuth"
import { Client } from "@/components/modals/Client"


export function ClientDialogs () {
    const supabase = createClient();
    const auth = useAuth(supabase)
    const { hash } = useHash()
    return(   
        <Suspense>
            <Dialog open={ hash.replace("#", "").split("&").some(hashEl=>hashEl.includes("_modal")) } onOpenChange={isOpen=>{window.location.hash=""}}>
                    {hash.replace("#", "").split("&").some(hashEl=>hashEl.includes("import"))?<ClientImport auth={auth} supabase={supabase}/>:<div/>}
                    {hash.replace("#", "").split("&").some(hashEl=>hashEl.includes("client"))?<Client auth={auth} supabase={supabase}/>:<div/>}
                    {hash.replace("#", "").split("&").some(hashEl=>hashEl.includes("auth"))?<ClientAuth auth={auth} supabase={supabase}/>:<div/>}
            </Dialog>
        </Suspense>
    )
} 