'use client'
import {memo} from "react"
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

export default memo(function Loading({title}) {
  return (
    <Suspense>      
      <Dialog open={true}>    
        <DialogContent ref={ref=>{
          if(ref?.querySelector("button"))ref.querySelector("button").remove()
        }} className={"flex flex-col justify-center items-center max-w-[150px] md:max-w-[150px] h-[150px] ring-0 focus:ring-0 outline-none"}>
          <DialogDescription className="w-full text-center">
            <img className="w-[400px]" src="/loading.gif" alt=""/>
            {
              title
            }
          </DialogDescription>
        </DialogContent>
      </Dialog>
    </Suspense>
  )
})