import { useEffect } from "react"
import {
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import {
    Power
} from "lucide-react"

export function OffOnClient({ clientActive, setClientActive, auth, clientid, setLoading, loading }){
    useEffect(()=>{
    	console.log(123)
        if(clientid && auth.isLoaded){
        	setLoading(loadingInfo=>({...loadingInfo, isloading: false}))
        }
    }, [clientid, auth.isLoaded]) 
	return(
		loading.isloading?
            <>
                <img className="w-[200px]" src="/loading.gif" alt=""/>
                <DialogDescription className="w-full text-center">
                    {loading.text}
                </DialogDescription> 
            </>
        :
			<div className="flex flex-col w-full text-center items-center gap-5">
			    {
	                clientActive?
	                    <Button className="text-[50px] p-[5px] h-[125px] w-[125px] bg-green-500 hover:bg-opacity-75 hover:bg-green-500" onClick={async ()=>{
	                        await auth.ChangeActiveClientByID(window.location.hash.split("client")[1].split("_modal")[0], false)
	                        setClientActive(false)
	                    }}><Power size={64} /></Button>
	                :
	                    <Button className="text-[50px] p-[5px] h-[125px] w-[125px] bg-red-500 hover:bg-opacity-75 hover:bg-red-500" onClick={async ()=>{
	                        await auth.ChangeActiveClientByID(window.location.hash.split("client")[1].split("_modal")[0], true)
	                        setClientActive(true)
	                    }}><Power size={64} /></Button>
	            }
	            {`Сейчас клиент ${clientActive?'"включен"':'"выключен"'} чтобы ${clientActive?'"отключить"':'"включить"'} его нажмите на кнопку выше. В ${clientActive?'"включенном"':'"выключенном"'} состоянии ИИ ${clientActive?'':'не'} будет отвечать на отправленные ему сообщения.`}
			</div>
	)
}