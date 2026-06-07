"use client"

import { Boxes, CupSoda, Coffee, Sandwich, Search } from "lucide-react"
import { usePos, formatCLP, type Product } from "@/lib/pos-context"

function stockLabel(stock: number) {
  if (stock <= 15) return { text: "Bajo", cls: "bg-destructive/10 text-destructive" }
  if (stock <= 30) return { text: "Medio", cls: "bg-accent text-accent-foreground" }
  return {
    text: "OK",
    cls: "bg-[color-mix(in_oklch,var(--success)_18%,transparent)] text-[var(--success)]",
  }
}

function iconFor(p: Product) {
  if (p.category === "Bebidas") return p.id === "cafe" ? Coffee : CupSoda
  return Sandwich
}

export function InventoryScreen() {
  const { products } = usePos()
  const totalUnits = products.reduce((s, p) => s + p.stock, 0)

  return (
    <div className="flex flex-col gap-5 px-4 pb-6 pt-3 overflow-y-auto h-full no-scrollbar">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          Inventario Sincronizado
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Control de stock en tiempo real de tu catálogo.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Productos
          </p>
          <p className="mt-1 text-2xl font-extrabold text-foreground">
            {products.length}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Unidades
          </p>
          <p className="mt-1 text-2xl font-extrabold text-primary">{totalUnits}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2.5 text-sm text-muted-foreground">
        <Search className="size-4" />
        <span>Buscar producto…</span>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <Boxes className="size-3.5" />
          Catálogo
        </h2>
        <ul className="flex flex-col gap-2">
          {products.map((p) => {
            const Icon = iconFor(p)
            const s = stockLabel(p.stock)
            return (
              <li
                key={p.id}
                className="flex items-center gap-3 rounded-2xl border border-border bg-card px-3 py-3"
              >
                {p.image ? (
                  <div className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/30 p-1 border border-border/40">
                    <img src={p.image} alt={p.name} className="size-full object-contain rounded-lg" />
                  </div>
                ) : (
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/60 text-primary">
                    <Icon className="size-5" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {p.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {p.category} • {formatCLP(p.price)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-sm font-bold text-foreground">
                    {p.stock} u.
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${s.cls}`}
                  >
                    {s.text}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
