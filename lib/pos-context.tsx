"use client"

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react"

export type Product = {
  id: string
  name: string
  price: number
  category: string
  stock: number
  image?: string
}

export type Movement = {
  id: string
  title: string
  time: string
  method: string
  amount: number
  siiBoleta?: boolean
}

export type Bank = {
  id: string
  name: string
  type: string
  logo: string
}

export type Tab = "inicio" | "ventas" | "inventario" | "config"
export type Screen = Tab | "terminales" | "encuesta"

export const CHILEAN_BANKS: Bank[] = [
  { id: "bancoestado", name: "Banco Estado", type: "Cuenta RUT", logo: "/assets/logos/bancos/bancoestado.png" },
  { id: "falabella", name: "Banco Falabella", type: "Cuenta Corriente", logo: "/assets/logos/bancos/falabella.jpeg" },
  { id: "bci", name: "Banco BCI", type: "Cuenta Corriente", logo: "/assets/logos/bancos/bci.png" },
  { id: "itau", name: "Banco Itaú", type: "Cuenta Corriente", logo: "/assets/logos/bancos/itau.svg" },
  { id: "ripley", name: "Banco Ripley", type: "Cuenta Vista", logo: "/assets/logos/bancos/ripley.jpeg" },
  { id: "mach", name: "MACH", type: "Cuenta Vista", logo: "/assets/logos/bancos/mach.png" },
]

type PosState = {
  salesToday: number
  txCount: number
  loyalty: boolean
  setLoyalty: (v: boolean) => void
  products: Product[]
  cart: Record<string, number>
  setQty: (id: string, qty: number) => void
  clearCart: () => void
  cartTotal: number
  cartItems: { product: Product; qty: number }[]
  movements: Movement[]
  completeSale: (amount: number, method: string, siiBoleta?: boolean) => void
  selectedBank: Bank
  setSelectedBank: (bank: Bank) => void
}

const PosContext = createContext<PosState | null>(null)

const INITIAL_PRODUCTS: Product[] = [
  { id: "bebida", name: "Bebida Individual", price: 1200, category: "Bebidas", stock: 48, image: "/assets/productos/pupenciobebida.png" },
  { id: "cafe", name: "Café Mediano", price: 2500, category: "Bebidas", stock: 31, image: "/assets/productos/pupenciocafe.png" },
  { id: "snack", name: "Snack Pack", price: 1800, category: "Snacks", stock: 22, image: "/assets/productos/pupenciosnak.png" },
  { id: "sandwich", name: "Sándwich Mixto", price: 3200, category: "Comida", stock: 14, image: "/assets/productos/pupenciosandwich.png" },
  { id: "agua", name: "Agua Mineral", price: 900, category: "Bebidas", stock: 60, image: "/assets/productos/pupencioaguamineral.png" },
  { id: "galleta", name: "Galletas Avena", price: 1500, category: "Snacks", stock: 27, image: "/assets/productos/lapupenciogalleta.png" },
]

const INITIAL_MOVEMENTS: Movement[] = [
  { id: "m1", title: "Venta Mostrador", time: "14:23", method: "NFC Débito", amount: 12500, siiBoleta: true },
  { id: "m2", title: "Venta Mostrador", time: "13:45", method: "Tarjeta Crédito", amount: 45000, siiBoleta: true },
  { id: "m3", title: "Venta Mostrador", time: "12:10", method: "NFC Débito", amount: 8900, siiBoleta: true },
  { id: "m4", title: "Venta Mostrador", time: "11:32", method: "Efectivo", amount: 5500, siiBoleta: true },
]

export function PosProvider({ children }: { children: ReactNode }) {
  const [salesToday, setSalesToday] = useState(184500)
  const [txCount, setTxCount] = useState(24)
  const [loyalty, setLoyalty] = useState(true)
  const [products] = useState(INITIAL_PRODUCTS)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [movements, setMovements] = useState<Movement[]>(INITIAL_MOVEMENTS)
  const [selectedBank, setSelectedBank] = useState<Bank>(CHILEAN_BANKS[0])

  const setQty = (id: string, qty: number) =>
    setCart((c) => ({ ...c, [id]: Math.max(0, qty) }))

  const clearCart = () => setCart({})

  const cartItems = useMemo(
    () =>
      products
        .map((product) => ({ product, qty: cart[product.id] ?? 0 }))
        .filter((i) => i.qty > 0),
    [products, cart],
  )

  const cartTotal = useMemo(
    () => cartItems.reduce((sum, i) => sum + i.product.price * i.qty, 0),
    [cartItems],
  )

  const completeSale = (amount: number, method: string, siiBoleta = true) => {
    setSalesToday((s) => s + amount)
    setTxCount((t) => t + 1)
    const now = new Date()
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes(),
    ).padStart(2, "0")}`
    setMovements((m) => [
      { id: `m${Date.now()}`, title: "Venta Mostrador", time, method, amount, siiBoleta },
      ...m,
    ])
    clearCart()
  }

  const value: PosState = {
    salesToday,
    txCount,
    loyalty,
    setLoyalty,
    products,
    cart,
    setQty,
    clearCart,
    cartTotal,
    cartItems,
    movements,
    completeSale,
    selectedBank,
    setSelectedBank,
  }

  return <PosContext.Provider value={value}>{children}</PosContext.Provider>
}

export function usePos() {
  const ctx = useContext(PosContext)
  if (!ctx) throw new Error("usePos must be used within PosProvider")
  return ctx
}

export function formatCLP(n: number) {
  return "$" + n.toLocaleString("es-CL")
}
