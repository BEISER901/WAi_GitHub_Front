import { useState, useEffect } from "react"
export function useHash() {
	const [hash, setHash] = useState<string>("")
    const onHashChanged = () => {
        setHash(typeof(window)!="undefined"?window?.location?.hash??"":"")
    }
    useEffect(()=>{
        window.addEventListener("hashchange", onHashChanged)
        onHashChanged();
        return () => {
            window.removeEventListener("hashchange", onHashChanged);
        };
    }, [])	
    return { hash }
}