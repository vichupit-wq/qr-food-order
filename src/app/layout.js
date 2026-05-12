import './globals.css'
import RegisterSW from '@/components/RegisterSW'

export const metadata = {
  title: 'Tap2Eat - Scan & Order',
  description: 'Digital menu and QR ordering system for street food',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Tap2Eat',
  },
}

export const viewport = {
  themeColor: '#FF5A5F',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <RegisterSW />
        <main className="container">
          {children}
        </main>
      </body>
    </html>
  )
}
