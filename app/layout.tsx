import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Pupensio POST — Punto de Venta',
  description: 'POS móvil con cobros NFC, inventario y gestión de terminales para tu negocio.',
  icons: {
    icon: [
      {
        url: '/favicon.svg',
        type: 'image/svg+xml',
      },
      {
        url: '/assets/logos/executablelogoapp.png',
        type: 'image/png',
      },
    ],
    apple: '/assets/logos/executablelogoapp.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className="bg-background">
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
