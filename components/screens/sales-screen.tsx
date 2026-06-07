"use client"

import { useState } from "react"
import { Bell, Star, Minus, Plus, Nfc, Coffee, CupSoda, Sandwich, Delete, Keyboard } from "lucide-react"
import { usePos, formatCLP, type Product } from "@/lib/pos-context"
import { playClick, playToggle, playBubble, playWarning } from "@/lib/sound-utils"

function ProductCard({ product }: { product: Product }) {
  const { cart, setQty } = usePos()
  const qty = cart[product.id] ?? 0
  const Icon = product.category === "Bebidas" ? (product.id === "cafe" ? Coffee : CupSoda) : Sandwich

  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-2.5 transition-all hover:shadow-sm">
      {product.image ? (
        <div className="relative flex size-11 items-center justify-center rounded-xl bg-accent/30 p-1 border border-border/40">
          <img
            src={product.image}
            alt={product.name}
            className="size-full object-contain rounded-lg"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement!.insertAdjacentHTML('beforeend', '<div class="text-primary"><Icon class="size-6" /></div>');
            }}
          />
        </div>
      ) : (
        <span className="flex size-11 items-center justify-center rounded-xl bg-accent/60 text-primary">
          <Icon className="size-5" />
        </span>
      )}
      <div>
        <p className="text-xs font-bold leading-tight text-foreground truncate">
          {product.name}
        </p>
        <p className="text-xs.5 font-extrabold text-primary mt-0.5">{formatCLP(product.price)}</p>
      </div>
      <div className="mt-auto flex items-center justify-between rounded-xl bg-secondary px-1.5 py-0.5">
        <button
          type="button"
          aria-label={`Quitar ${product.name}`}
          onClick={() => {
            playBubble()
            setQty(product.id, qty - 1)
          }}
          className="flex size-6 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
          disabled={qty === 0}
        >
          <Minus className="size-3" />
        </button>
        <span className="min-w-5 text-center text-xs font-bold text-foreground">
          {qty}
        </span>
        <button
          type="button"
          aria-label={`Agregar ${product.name}`}
          onClick={() => {
            playBubble()
            setQty(product.id, qty + 1)
          }}
          className="flex size-6 items-center justify-center rounded-lg text-primary transition-colors hover:bg-accent"
        >
          <Plus className="size-3" />
        </button>
      </div>
    </div>
  )
}

export function SalesScreen({ onCharge }: { onCharge: (amount: number) => void }) {
  const { products, cartTotal, loyalty, setLoyalty } = usePos()
  const [mode, setMode] = useState<"manual" | "catalog">("manual")
  const [manualAmount, setManualAmount] = useState("")

  const handleNumClick = (val: string) => {
    if (manualAmount.length >= 7) {
      playWarning()
      return // Max 9.999.999 CLP
    }
    if (manualAmount === "" && (val === "0" || val === "00")) return
    playClick()
    setManualAmount((prev) => prev + val)
  }

  const handleDelete = () => {
    playClick()
    setManualAmount((prev) => prev.slice(0, -1))
  }

  const handleClear = () => {
    playClick()
    setManualAmount("")
  }

  const numericAmount = manualAmount ? parseInt(manualAmount, 10) : 0
  const activeAmount = mode === "manual" ? numericAmount : cartTotal

  const handlePagar = () => {
    if (activeAmount > 0) {
      playToggle()
      onCharge(activeAmount)
    } else {
      playWarning()
    }
  }

  return (
    <div className="flex flex-col h-full overflow-hidden animate-fade-in bg-background">
      
      {/* Sticky Header and Mode Selectors (More compact) */}
      <div className="flex flex-col gap-2 px-4 pt-2.5 pb-2 flex-none border-b border-border/30 bg-background/90 backdrop-blur-md">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src="/assets/logos/pupenciopostLOGO.png"
              alt="Pupensios Post Logo"
              className="h-12 w-auto object-contain drop-shadow-xs transition-transform duration-200 hover:scale-[1.02]"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement!.insertAdjacentHTML('beforeend', '<span class="text-base font-black tracking-tight text-primary">Pupensios Post</span>');
              }}
            />
          </div>
          <button
            type="button"
            aria-label="Notificaciones"
            onClick={playToggle}
            className="flex size-8 items-center justify-center rounded-full text-foreground hover:bg-accent/40 transition-transform active:scale-95"
          >
            <Bell className="size-4.5" />
          </button>
        </header>

        {/* Tab Selector (Compact padding) */}
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-secondary p-1 flex-none">
          <button
            type="button"
            onClick={() => {
              playToggle()
              setMode("manual")
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-bold transition-all ${
              mode === "manual" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Keyboard className="size-3.5" />
            Monto Manual
          </button>
          <button
            type="button"
            onClick={() => {
              playToggle()
              setMode("catalog")
            }}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-bold transition-all ${
              mode === "catalog" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Star className="size-3.5" />
            Catálogo Rápido
          </button>
        </div>

        {/* Loyalty toggle (Compact layout) */}
        <button
          type="button"
          onClick={() => {
            playToggle()
            setLoyalty(!loyalty)
          }}
          className="flex items-center gap-2.5 rounded-2xl border border-border/80 bg-card py-1.5 px-3 text-left transition-colors hover:bg-muted/10 flex-none"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Star className="size-3.5 fill-current" />
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-black text-foreground truncate leading-tight">
              Puntos Pupensios
            </p>
            <p className="text-[9px] text-muted-foreground truncate leading-none mt-0.5">Acumular +1 punto c/ $100</p>
          </div>
          <span
            className={`relative h-4 w-7 rounded-full transition-colors ${
              loyalty ? "bg-primary" : "bg-muted-foreground/30"
            }`}
          >
            <span
              className={`absolute top-0.5 size-3 rounded-full bg-card transition-all ${
                loyalty ? "left-[14px]" : "left-0.5"
              }`}
            />
          </span>
        </button>
      </div>

      {/* Main Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto px-4 py-2.5">
        {mode === "manual" ? (
          /* Monto Manual Keypad */
          <div className="flex flex-col gap-2.5 animate-fade-in pb-2">
            {/* Visualización del Monto (More compact) */}
            <div className="flex flex-col items-center justify-center rounded-2.5xl border border-border bg-card py-3 shadow-xs">
              <span className="text-[9px] font-extrabold uppercase tracking-widest text-muted-foreground">
                Ingresar Monto
              </span>
              <div className="mt-0.5 flex items-baseline gap-1">
                <span className="text-2.5xl font-black tracking-tight text-foreground">
                  {formatCLP(numericAmount)}
                </span>
                <span className="text-[10px] font-bold text-muted-foreground">CLP</span>
              </div>
            </div>

            {/* Teclado Numérico (h-10 instead of h-12.5) */}
            <div className="grid grid-cols-3 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleNumClick(String(num))}
                  className="flex h-10 items-center justify-center rounded-xl border border-border bg-card text-base font-bold text-foreground transition-all active:bg-secondary active:scale-[0.96]"
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                onClick={handleClear}
                className="flex h-10 items-center justify-center rounded-xl border border-border bg-secondary text-xs.5 font-bold text-muted-foreground transition-all active:scale-[0.96]"
              >
                C
              </button>
              <button
                type="button"
                onClick={() => handleNumClick("0")}
                className="flex h-10 items-center justify-center rounded-xl border border-border bg-card text-base font-bold text-foreground transition-all active:bg-secondary active:scale-[0.96]"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleDelete}
                aria-label="Borrar último"
                className="flex h-10 items-center justify-center rounded-xl border border-border bg-secondary text-foreground transition-all active:scale-[0.96]"
              >
                <Delete className="size-4" />
              </button>
            </div>

            {/* Billetes Comunes Chilenos (Quick Presets) */}
            <div className="flex flex-col gap-1.5 mt-2 animate-fade-in flex-none">
              <span className="text-[9px] font-extrabold uppercase tracking-widest text-muted-foreground text-center">
                Billetes Chilenos Comunes
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {[1000, 2000, 5000, 10000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      playClick()
                      setManualAmount((prev) => {
                        const current = prev ? parseInt(prev, 10) : 0
                        const nextVal = current + preset
                        return nextVal > 9999999 ? "9999999" : String(nextVal)
                      })
                    }}
                    className="flex flex-col items-center justify-center rounded-xl border border-primary/20 bg-primary/5 py-1.5 transition-all active:scale-[0.95] hover:bg-primary/10"
                  >
                    <span className="text-[11px] font-black text-primary">+{preset / 1000}k</span>
                    <span className="text-[9px] font-bold text-muted-foreground mt-0.5">{formatCLP(preset)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Catálogo Rápido */
          <section className="flex flex-col gap-3 animate-fade-in pb-2">
            <div className="grid grid-cols-2 gap-2">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Bottom Total + Cobrar Button (More compact padding) */}
      <div className="border-t border-border bg-card px-4 py-2.5 pb-3.5 flex-none shadow-[0_-4px_16px_rgba(0,0,0,0.03)]">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Total a Cobrar:
          </span>
          <span className="text-lg font-extrabold text-foreground">
            {formatCLP(activeAmount)} <span className="text-[10px] font-bold">CLP</span>
          </span>
        </div>
        <button
          type="button"
          onClick={handlePagar}
          disabled={activeAmount === 0}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all active:scale-[0.98] disabled:opacity-50 disabled:shadow-none"
        >
          <Nfc className="size-4" />
          PAGAR ({formatCLP(activeAmount)})
        </button>
      </div>
    </div>
  )
}
