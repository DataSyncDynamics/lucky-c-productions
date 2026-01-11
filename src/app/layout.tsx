import type { Metadata } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Lucky-C Productions | Sound. Story. Experience.',
    template: '%s | Lucky-C Productions',
  },
  description:
    'Music production, cinematic audio, and immersive digital experiences for artists, filmmakers, and brands.',
  keywords: [
    'music production',
    'beat production',
    'mixing',
    'mastering',
    'audio restoration',
    'film scoring',
    'sound design',
  ],
  authors: [{ name: 'Lucky-C Productions' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Lucky-C Productions',
    title: 'Lucky-C Productions | Sound. Story. Experience.',
    description:
      'Music production, cinematic audio, and immersive digital experiences for artists, filmmakers, and brands.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lucky-C Productions | Sound. Story. Experience.',
    description:
      'Music production, cinematic audio, and immersive digital experiences for artists, filmmakers, and brands.',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen bg-background font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
