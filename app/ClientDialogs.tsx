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

import { QR } from "@/components/modals/QR"
import { ClientImport } from "@/components/modals/ClientImport"


export function ClientDialogs () {
    const supabase = createClient();
    const auth = useAuth(supabase)
    const { hash } = useHash()
    return(   
            <Suspense>
                <Dialog open={ hash.replace("#", "").split("&").some(hashEl=>hashEl.includes("_modal")) } onOpenChange={isOpen=>{window.location.hash=""}}>
                        {hash.replace("#", "").split("&").some(hashEl=>hashEl.includes("qr"))?<QR />:<div/>}
                        {hash.replace("#", "").split("&").some(hashEl=>hashEl.includes("clientimport"))?<ClientImport />:<div/>}
{hash.replace("#", "").split("&").some(hashEl=>hashEl.includes("client"))?<Client />:<div/>}
                </Dialog>
            </Suspense>
    )
} 