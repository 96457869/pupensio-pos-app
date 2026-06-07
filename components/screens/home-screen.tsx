"use client"

import { useState, useEffect } from "react"
import {
  Bell,
  TrendingUp,
  Nfc,
  Boxes,
  Router,
  CheckCircle2,
} from "lucide-react"
import { usePos, formatCLP } from "@/lib/pos-context"
import { playToggle } from "@/lib/sound-utils"

export function HomeScreen({
  onNewCharge,
  onInventory,
  onTerminals,
}: {
  onNewCharge: () => void
  onInventory: () => void
  onTerminals: () => void
}) {
  const { salesToday, txCount, movements } = usePos()
  const [tickerIndex, setTickerIndex] = useState(0)

  // Configure ticker items
  const latestMovement = movements[0]
  const tickerItems = [
    { label: "Ventas de Hoy", value: formatCLP(salesToday) },
    { label: "Transacciones", value: `${txCount} boletas SII` },
    { 
      label: "Último Cobro", 
      value: latestMovement ? `${formatCLP(latestMovement.amount)} (${latestMovement.method})` : "Esperando ventas..." 
    },
    { 
      label: "Puntos Pupensios del Día", 
      value: `+${Math.floor(salesToday / 100).toLocaleString("es-CL")} pts` 
    }
  ]

  // Vertical news ticker auto-rotator
  useEffect(() => {
    if (tickerItems.length === 0) return
    const interval = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % tickerItems.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [tickerItems.length])

  return (
    <div className="flex flex-col gap-3 px-4 pb-4 pt-2 overflow-y-auto h-full no-scrollbar justify-between">
      
      {/* Header compact */}
      <header className="flex items-center justify-between flex-none">
        <div className="flex items-center gap-2">
          <img
            src="/assets/logos/pupenciopostLOGO.png"
            alt="Pupensios Post Logo"
            className="h-13 w-auto object-contain drop-shadow-xs transition-transform duration-200 hover:scale-[1.02]"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement!.insertAdjacentHTML('beforeend', '<span class="text-lg font-bold tracking-tight text-primary">Pupensios Post</span>');
            }}
          />
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Notificaciones"
            onClick={playToggle}
            className="flex size-8.5 items-center justify-center rounded-full text-foreground hover:bg-accent/40 transition-transform active:scale-95"
          >
            <Bell className="size-4.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              playToggle()
              onTerminals()
            }}
            aria-label="Perfil"
            className="flex size-8.5 items-center justify-center rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-transform active:scale-95"
          >
            <div className="text-[11px] font-bold">AC</div>
          </button>
        </div>
      </header>

      {/* Brand Hero Card (More compact) */}
      <div className="relative overflow-hidden rounded-2.5xl border border-border/70 bg-card p-3 shadow-xs flex flex-col items-center justify-center text-center gap-1 animate-fade-in flex-none">
        <div className="absolute top-0 right-0 size-20 bg-primary/5 rounded-full blur-xl -mr-6 -mt-6" />
        <img
          src="/assets/logos/pupenciopostLOGO.png"
          alt="Pupensios Post Branding"
          className="h-20 w-auto object-contain drop-shadow-sm transition-transform duration-200 hover:scale-[1.03]"
        />
        <div className="flex flex-col mt-0.5">
          <h2 className="text-[11px] font-bold tracking-tight text-foreground">Sistema de Ventas & Boletas SII</h2>
          <p className="text-[9px] text-muted-foreground">Control y cobros unificados para tu negocio</p>
        </div>
      </div>

      {/* Status Bar (compact and wrapped prevention) */}
      <div className="flex items-center justify-between rounded-2xl border border-border bg-card px-3.5 py-2 text-[10px] font-bold text-muted-foreground flex-none">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-[var(--success)] animate-pulse" />
          <span>Sincronizado con SII</span>
        </div>
        <span className="text-foreground/80">Terminal: Caja 01</span>
      </div>

      {/* Ventas de hoy (No Zap icon, more compact) */}
      <section className="relative overflow-hidden rounded-2.5xl border border-border bg-card p-3.5 shadow-sm min-h-[78px] flex-none">
        <div className="relative h-11 overflow-hidden">
          {tickerItems.map((item, idx) => {
            let positionClass = "translate-y-full opacity-0 pointer-events-none"
            if (idx === tickerIndex) {
              positionClass = "translate-y-0 opacity-100 pointer-events-auto"
            } else if (idx === (tickerIndex - 1 + tickerItems.length) % tickerItems.length) {
              positionClass = "-translate-y-full opacity-0 pointer-events-none"
            }
            return (
              <div
                key={idx}
                className={`absolute inset-0 flex flex-col justify-center transition-all duration-700 ease-in-out ${positionClass}`}
              >
                <div className="flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-widest text-muted-foreground">
                  <TrendingUp className="size-3 text-primary" />
                  {item.label}
                </div>
                <span className="text-2.5xl font-black tracking-tight text-foreground truncate mt-0.5">
                  {item.value}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      {/* Nuevo cobro (Medium size) */}
      <button
        type="button"
        onClick={() => {
          playToggle()
          onNewCharge()
        }}
        className="flex flex-col items-center justify-center gap-1 rounded-2.5xl bg-primary px-4 py-3.5 text-lg font-black text-primary-foreground shadow-lg shadow-primary/25 transition-all active:scale-[0.97] hover:brightness-105 flex-none"
      >
        <div className="flex items-center gap-2">
          <Nfc className="size-6" />
          <span>COBRAR</span>
        </div>
        <span className="text-[10px] font-normal opacity-85">Monto manual o catálogo de productos</span>
      </button>

      {/* Acciones (Compact padding) */}
      <div className="grid grid-cols-2 gap-2.5 flex-none">
        <button
          type="button"
          onClick={() => {
            playToggle()
            onInventory()
          }}
          className="flex flex-col items-center gap-1.5 rounded-2xl border border-border bg-card px-2 py-2.5 text-center transition-colors hover:bg-accent/40"
        >
          <Boxes className="size-4.5 text-primary" />
          <span className="text-[11px] font-bold leading-tight text-foreground">
            Ver Inventario Sincronizado
          </span>
        </button>
        <button
          type="button"
          onClick={() => {
            playToggle()
            onTerminals()
          }}
          className="flex flex-col items-center gap-1.5 rounded-2xl border border-border bg-card px-2 py-2.5 text-center transition-colors hover:bg-accent/40"
        >
          <Router className="size-4.5 text-primary" />
          <span className="text-[11px] font-bold leading-tight text-foreground">
            Control de Terminales
          </span>
        </button>
      </div>

      {/* Últimos movimientos (Slice to 2 items for perfect vertical fit) */}
      <section className="flex flex-col gap-1.5 flex-none">
        <h2 className="text-[9px] font-extrabold uppercase tracking-widest text-muted-foreground">
          Últimos Movimientos
        </h2>
        <ul className="flex flex-col gap-1.5">
          {movements.slice(0, 2).map((m) => (
            <li
              key={m.id}
              className="flex items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2 text-xs"
            >
              <span className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklch,var(--success)_18%,transparent)]">
                <CheckCircle2 className="size-4 text-[var(--success)]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-foreground">
                  {m.title}
                </p>
                <p className="truncate text-[10px] text-muted-foreground">
                  {m.time} • {m.method}
                </p>
              </div>
              <span className="font-extrabold text-foreground">
                +{formatCLP(m.amount)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
