import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Konferensiya RTU',
  description: 'Renessans Ta\'lim Universiteti - Konferensiyalar markazi',
  generator: 'Renessans Ta\'lim Universiteti',
  icons: {
    icon: '/image-removebg-preview.png',
    shortcut: '/image-removebg-preview.png',
    apple: '/image-removebg-preview.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
