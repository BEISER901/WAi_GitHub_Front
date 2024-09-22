import './globals.css'
import { ClientDialogs } from './ClientDialogs'
import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import { AuthProvider } from "@/components/auth-provider"

const diatype = localFont({
    src: '../public/ABCDiatype-Regular.woff2',
    display: 'swap',
});

export const metadata: Metadata = {
    title: 'WAi',
    description: 'Удобный помощник для вашего бизнеса.',
}


export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
{/*            <head>
                <meta name="referrer" content="no-referrer"/>
                <meta name="google-site-verification" content="BSokl7S1MAa_wRxWV7EQNYcNqG7U5FYPjpMLVpPq0zM" />
                <meta name="yandex-verification" content="3864daabfaaf778b" />р
                <link rel="icon" href="http://localhost:3000//favicon.ico" type="image/x-icon"/>
                <script src="https://yandex.ru/ads/system/context.js" async></script>
            </head>*/}
            <body className={diatype.className}>
                <ThemeProvider
                    attribute="class"
                    defaultTheme="light"
                    disableTransitionOnChange
                >
                    <AuthProvider>                        
                        <ClientDialogs/>
                        <Toaster />
                        {children}
                    </AuthProvider>
                </ThemeProvider>
            </body>
        </html>
    )
}
