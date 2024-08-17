import { useState, useEffect } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/use-toast"
import { Separator } from "@/components/ui/separator"

import { useRouter } from "next/navigation"

import {
    Twitter,
    Facebook
} from "lucide-react"

import { z } from "zod"

const emailSchema = z
  .string()
  .email({ message: "Please enter a valid email address." })

const elementValue = (event, e) => event.target.elements?.[e].value
export const Auth = ({ auth, reg=false, resetPassword=false}) =>{
    const router = useRouter()
    const origin =
        typeof window !== 'undefined' && window.location.origin
            ? window.location.origin
            : '';


    const [registration, setRegistration] = useState(false)
    const [passwordRecovery, setPasswordRecovery] = useState(false)
    const [forgotYourPassword, setForgotYourPassword] = useState(false) 

    return (
        <DialogContent className="sm:max-w-[425px]">
        {
            resetPassword?
            <form onSubmit={event=>{
                event.preventDefault()
                if(elementValue(event, 'password') === elementValue(event, 'password_confirmation')){
                    auth.UpdatePassword(elementValue(event, 'password')).then(data=>{
                        toast({
                            title: "Пароль успешно изменен ✅",
                            description: "Подтвердите регистрацию с помощью письма отправленного на почту.",
                            duration: 3000,
                        })
                      router.push("/")
                    })
                }else{
                    toast({
                        title: "Ошибка авторизации.",
                        description: "Пароли должны совпадать.",
                        duration: 3000,
                    })
                }
            }}>
                <DialogHeader>
                    <DialogTitle>
                        Обновить пароль
                    </DialogTitle>
                    <DialogDescription>
                        <Input id="password" type="password" className="mt-4" placeholder="Ввведите новый пароль"/>
                        <Input id="password_confirmation" type="password" className="mt-4" placeholder="Повторите пароль"/>
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="mt-6">
                    <Button type="submit">Применить</Button>
                </DialogFooter>
            </form>
            :forgotYourPassword?
            <form onSubmit={event=>{
                event.preventDefault()
                try{
                    emailSchema.parse(elementValue(event, 'email'))
                }catch(e){
                    console.log("Invalid email")
                    return false
                }
                if(event.target[0].value?.length != 0){
                    toast({
                        title: "Ссылка отправленна на указанную почту ✅",
                        description: "Ссылка для востановления пароля отправлена на вашу почту.",
                        duration: 3000,
                    })
                    auth.ForgotYourPassword(event.target[0].value, origin)
                    router.push("/")
                }else{
                    toast({
                        title: "Не удалось отправить ссылку.",
                        description: "Поле не может оставаться пустым.",
                        duration: 3000,
                    })
                }
            }}>
                <DialogHeader>
                    <DialogTitle>
                        Востановление пароля
                    </DialogTitle>
                    <DialogDescription>
                        <Input className="mt-4" placeholder="Email"/>
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="mt-6">
                    <Button type="submit">Отправить ссылку</Button>
                </DialogFooter>
            </form>
            :reg?
            <form onSubmit={event=>{
                event.preventDefault()
                try{
                    emailSchema.parse(elementValue(event, 'email'))
                }catch(e){
                    console.log("Invalid email")
                    return false
                }
                if(elementValue(event, 'password') === elementValue(event, 'password_confirmation')){
                    auth.SignUpWithEmail(elementValue(event, 'email'), elementValue(event, 'password')).then(data=>{
                        if(data.error){
                            toast({
                                title: "Ошибка регистрации.",
                                description: {
                                    "Email rate limit exceeded": "Превышен лимит скорости отправки электронной почты.",
                                    "User already registered": "Пользователь уже зарегестрирован."
                                }[data.error.message],
                                duration: 3000,
                            })
                            return false
                        }
                        toast({
                            title: "Письмо отправленно ✅",
                            description: "Подтвердите регистрацию с помощью письма отправленного на почту.",
                            duration: 3000,
                        })
                    })
                }else{
                    setPasswordRecovery(true)
                    toast({
                        title: "Ошибка регистрации.",
                        description: "Пароли должны совпадать.",
                        duration: 3000,
                    })
                }
            }}>
                <DialogHeader>
                    <DialogTitle>
                        Регистрация
                    </DialogTitle>
                    <DialogDescription>
                        <div className="flex flex-col mt-10 mb-4 px-4 gap-2  items-center justify-between w-full ">
                            <Button disabled type="button" variant="outline" className="w-full " onClick={async ()=>{
                                await auth.SignInWithGoogle()
                            }}>
                                <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/><path d="M1 1h22v22H1z" fill="none"/></svg>
                                <div className="ml-[5px]  color-black ">Войти через Google</div>
                            </Button>
                            {/* <Button type="button" className="m-[5px]" onClick={async ()=>{
                                await auth.SignInWithFacebook()
                                }}>
                                Facebook
                                <Facebook/>
                                </Button> */}
                            <Button disabled variant="outline" type="button" className=" w-full" onClick={async ()=>{
                                await auth.SignInWithTwitter()
                            }}>
                                {/* <Twitter className="mr-2"/> */}
                                <svg xmlns="http://www.w3.org/2000/svg" height="24" width="20" viewBox="0 0 240 205">
                                    <path fill="#1d9bf0" d="M221.95 51.29c.15 2.17.15 4.34.15 6.53 0 66.73-50.8 143.69-143.69 143.69v-.04c-27.44.04-54.31-7.82-77.41-22.64 3.99.48 8 .72 12.02.73 22.74.02 44.83-7.61 62.72-21.66-21.61-.41-40.56-14.5-47.18-35.07 7.57 1.46 15.37 1.16 22.8-.87-23.56-4.76-40.51-25.46-40.51-49.5v-.64c7.02 3.91 14.88 6.08 22.92 6.32C11.58 63.31 4.74 33.79 18.14 10.71c25.64 31.55 63.47 50.73 104.08 52.76-4.07-17.54 1.49-35.92 14.61-48.25 20.34-19.12 52.33-18.14 71.45 2.19 11.31-2.23 22.15-6.38 32.07-12.26-3.77 11.69-11.66 21.62-22.2 27.93 10.01-1.18 19.79-3.86 29-7.95-6.78 10.16-15.32 19.01-25.2 26.16z"/>

                                </svg>
                                <div className="ml-[5px]  color-black ">Войти c Twitter</div>
                            </Button>
                        </div>

                        <div className="relative my-6 mx-10">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t" />
                            </div>
                            <div className="relative flex justify-center text-xs ">
                                <span className="bg-background px-2 text-xs text-muted-foreground">
                                    или зарегистрироваться через почту
                                </span>
                            </div>
                        </div>                    
                        <div className="flex m-4 flex-col gap-2">
                            <Input id="email" className="mt-4" placeholder="Email"/>
                            <div className="flex  gap-2">
                                <Input id="password" type="password" placeholder="Пароль"/>
                                <Input id="password_confirmation" type="password" placeholder="Повторите пароль"/>
                            </div>
                            <Button className="mt-2" type="submit">Продолжить</Button>
                            <p className="mt-2 select-none">Уже есть аккаунт? <span className="text-[#0a94d9] cursor-pointer" onClick={()=>window.location.href="#auth_modal"}>Войти</span></p>
                        </div>
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="mt-6">
                </DialogFooter>
            </form>
            :
            <form onSubmit={event=>{
                event.preventDefault()
                try{
                    emailSchema.parse(elementValue(event, 'email'))
                }catch(e){
                    console.log("Invalid email")
                    return false
                }
                auth.SignInWithEmail(elementValue(event, 'email'), elementValue(event, 'password')).then(data=>{
                    if(data.error){
                        setPasswordRecovery(true)
                        toast({
                            title: "Ошибка авторизации.",
                            description: {
                                "Email rate limit exceeded": "Превышен лимит скорости отправки электронной почты.",
                                "User already registered": "Пользователь уже зарегестрирован.",
                                "Invalid login credentials": "Неверный логин или пароль."
                            }[data.error.message],
                            duration: 3000,
                        })
                        return false
                    }
                        window.location.hash = "clientnew_modal"
                    location.reload()
                })
            }}>
                <DialogHeader>
                    <DialogTitle>
                        Вход
                    </DialogTitle>
                    <DialogDescription >

                        <div className="flex flex-col mt-10 mb-4 px-4 gap-2  items-center justify-between w-full ">
                            <Button disabled type="button" variant="outline" className="w-full " onClick={async ()=>{
                                await auth.SignInWithGoogle()
                            }}>
                                <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/><path d="M1 1h22v22H1z" fill="none"/></svg>
                                <div className="ml-[5px] color-black ">Войти через Google</div>
                            </Button>
{/*                                <Button variant="outline" type="button" className="w-full gap-x-[5px]" onClick={async ()=>{
                                await auth.SignInWithFacebook()
                                }}>
                                <svg xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" height="28" width="28" viewBox="0 0 48 48">
                                    <linearGradient id="Ld6sqrtcxMyckEl6xeDdMa_uLWV5A9vXIPu_gr1" x1="9.993" x2="40.615" y1="9.993" y2="40.615" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2aff"></stop><stop offset="1" stop-color="#0#07df</stop></linearGradient><path fill="url(#Ld6sqrtcxMyckEl6xeDdMa_uLWV5A9vXIPu_gr1)" d="M24,4C12.954,4,4,12.954,4,24s8.954,20,20,20s20-8.954,20-20S35.046,4,24,4z"></path><path fill="#fffrgba(255, 255, 255, 1.)"M26.707,29.301h5.176l0.813-5.258h-5.989v-2.874c0-2.184,0.714-4.121,2.757-4.121h3.283V12.46 c-0.577-0.078-1.797-0.248-4.102-0.248c-4.814,0-7.636,2.542-7.636,8.334v3.498H16.06v5.258h4.948v14.452 C21.988,43.9,22.981,44,24,44c0.921,0,1.82-0.084,2.707-0.204V29.301z"></path>
                                </svg>
                                Войти с Facebook
                            </Button>*/}
                            <Button disabled variant="outline" type="button" className="w-full" onClick={async ()=>{
                                await auth.SignInWithTwitter()
                            }}>
                                {/* <Twitter className="mr-2"/> */}
                                <svg xmlns="http://www.w3.org/2000/svg" height="24" width="20" viewBox="0 0 240 205">
                                    <path fill="#1d9bf0" d="M221.95 51.29c.15 2.17.15 4.34.15 6.53 0 66.73-50.8 143.69-143.69 143.69v-.04c-27.44.04-54.31-7.82-77.41-22.64 3.99.48 8 .72 12.02.73 22.74.02 44.83-7.61 62.72-21.66-21.61-.41-40.56-14.5-47.18-35.07 7.57 1.46 15.37 1.16 22.8-.87-23.56-4.76-40.51-25.46-40.51-49.5v-.64c7.02 3.91 14.88 6.08 22.92 6.32C11.58 63.31 4.74 33.79 18.14 10.71c25.64 31.55 63.47 50.73 104.08 52.76-4.07-17.54 1.49-35.92 14.61-48.25 20.34-19.12 52.33-18.14 71.45 2.19 11.31-2.23 22.15-6.38 32.07-12.26-3.77 11.69-11.66 21.62-22.2 27.93 10.01-1.18 19.79-3.86 29-7.95-6.78 10.16-15.32 19.01-25.2 26.16z"/>
                                    
                                </svg>
                                <div className="ml-[5px] color-black ">Войти c Twitter</div>
                            </Button>
                        </div>

                        <div className="relative my-6 mx-10">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t" />
                            </div>
                            <div className="relative flex justify-center text-xs ">
                                <span className="bg-background px-2 text-xs text-muted-foreground">
                                    или через почту
                                </span>
                            </div>
                        </div>
                        <div className="flex m-4 flex-col gap-2">
                            <Input id="email" placeholder="Email"/>
                            <Input id="password" type="password" placeholder="Пароль"/>
                            <Button variant="outline" className="mt-2" type="submit">Продолжить</Button>
                            <p className="mt-2 ">Еще нет аккаунта? <span className="text-[#0a94d9] cursor-pointer" onClick={()=>{window.location.href="#reg_modal"}}>Создать</span></p>
                            {passwordRecovery && <p className="hover:text-blue-500 ml-auto mt-2 cursor-pointer" onClick={()=>setForgotYourPassword(!reg)}>Забыли пароль?</p>}
                        </div>
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="mt-6">
                </DialogFooter>
            </form>
        }
        </DialogContent>
    )
}