"use client"

import { useState, useEffect } from "react"
import { PosProvider, usePos, type Tab } from "@/lib/pos-context"
import { BottomNav } from "@/components/bottom-nav"
import { HomeScreen } from "@/components/screens/home-screen"
import { SalesScreen } from "@/components/screens/sales-screen"
import { InventoryScreen } from "@/components/screens/inventory-screen"
import { TerminalsScreen } from "@/components/screens/terminals-screen"
import { SettingsScreen } from "@/components/screens/settings-screen"
import { ChargeFlow } from "@/components/charge-flow"
import { Nfc, CheckCircle2 } from "lucide-react"
import { playToggle, playSuccess } from "@/lib/sound-utils"

type IslandState = "idle" | "processing" | "success"

function Shell() {
  const [tab, setTab] = useState<Tab>("inicio")
  const [showTerminals, setShowTerminals] = useState(false)
  const [chargeAmount, setChargeAmount] = useState<number | null>(null)
  const [islandState, setIslandState] = useState<IslandState>("idle")
  const [time, setTime] = useState("17:20")
  
  const { cartTotal } = usePos()

  // Trigger cash register sound on success
  useEffect(() => {
    if (islandState === "success") {
      playSuccess()
    }
  }, [islandState])

  // Update system time dynamically in the status bar
  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setTime(
        now.toLocaleTimeString("es-CL", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })
      )
    }
    updateTime()
    const timer = setInterval(updateTime, 30000)
    return () => clearInterval(timer)
  }, [])

  const goCharge = (amount: number) => {
    if (amount > 0) setChargeAmount(amount)
  }

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-zinc-950 p-4 select-none">
      
      {/* iPhone 15 Pro Max Mockup Frame */}
      <div className="relative w-[385px] h-[812px] bg-zinc-900 rounded-[55px] p-3 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] border-[4px] border-zinc-800 ring-1 ring-zinc-700/80 flex flex-col justify-stretch select-none">
        
        {/* Physical Left Buttons (Action, Volume Up/Down) */}
        <div className="absolute top-[135px] -left-[3px] w-[3px] h-[32px] bg-zinc-800 rounded-l-md border-r border-zinc-900" />
        <div className="absolute top-[182px] -left-[3px] w-[3px] h-[58px] bg-zinc-800 rounded-l-md border-r border-zinc-900" />
        <div className="absolute top-[248px] -left-[3px] w-[3px] h-[58px] bg-zinc-800 rounded-l-md border-r border-zinc-900" />
        
        {/* Physical Right Button (Power Button) */}
        <div className="absolute top-[215px] -right-[3px] w-[3px] h-[82px] bg-zinc-800 rounded-r-md border-l border-zinc-900" />

        {/* Outer speaker line */}
        <div className="absolute top-5 left-1/2 -translate-x-1/2 w-24 h-[3.5px] bg-zinc-950 rounded-full z-50 opacity-80" />

        {/* Screen Area with rounded corners and border bezel */}
        <div className="relative flex-1 bg-background rounded-[46px] overflow-hidden flex flex-col border-[8px] border-zinc-950">
          
          {/* iOS Status Bar (positioned around Dynamic Island) */}
          <div className="absolute top-0 inset-x-0 h-11 z-40 flex items-center justify-between px-6.5 text-[11px] font-extrabold text-foreground/80 pointer-events-none select-none">
            <span className="mt-0.5 tracking-tight">{time}</span>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="text-[9px] tracking-tight font-black opacity-85">5G</span>
              {/* Wifi symbol */}
              <svg className="w-3.5 h-3.5 fill-current opacity-85" viewBox="0 0 24 24">
                <path d="M12 21a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm6.5-6.5a1 1 0 0 1-1.4 0 7 7 0 0 0-10.2 0 1 1 0 0 1-1.4-1.4 9 9 0 0 1 13 0 1 1 0 0 1 0 1.4zm3.5-3.5a1 1 0 0 1-1.4 0 12 12 0 0 0-17.2 0 1 1 0 0 1-1.4-1.4 14 14 0 0 1 20 0 1 1 0 0 1 0 1.4z" />
              </svg>
              {/* Battery */}
              <div className="w-5 h-2.5 border border-foreground/60 rounded-xs p-0.5 flex items-center opacity-85">
                <div className="w-full h-full bg-foreground rounded-2xs" />
              </div>
            </div>
          </div>

          {/* Dynamic Island Custom Component */}
          <div 
            className={`absolute top-2.5 left-1/2 -translate-x-1/2 bg-black text-white flex items-center justify-center transition-all duration-300 ease-in-out z-50 shadow-md ${
              islandState === "idle" 
                ? "w-24 h-6.5 rounded-full" 
                : islandState === "processing"
                ? "w-64 h-10.5 rounded-2xl px-3.5 text-[10px] gap-2.5 justify-start border border-primary/25 bg-neutral-950"
                : "w-68 h-11 rounded-2xl px-4 text-[10px] gap-2.5 justify-start border border-emerald-500/25 bg-neutral-950"
            }`}
          >
            {islandState === "idle" && (
              <div className="flex w-full items-center justify-between px-1">
                <div className="size-1.5 bg-zinc-900/60 rounded-full" />
                <div className="size-2 bg-zinc-900 rounded-full opacity-70" />
              </div>
            )}
            {islandState === "processing" && (
              <div className="flex items-center w-full gap-2 animate-fade-in">
                <Nfc className="size-4.5 text-primary animate-pulse" />
                <span className="font-extrabold tracking-tight">Procesando Cobro...</span>
                <span className="ml-auto text-primary text-xs font-black animate-pulse">●</span>
              </div>
            )}
            {islandState === "success" && (
              <div className="flex items-center w-full gap-2 animate-fade-in">
                <CheckCircle2 className="size-4.5 text-[var(--success)] animate-scale-up" />
                <span className="font-extrabold text-[var(--success)] tracking-tight">¡Cobro Aprobado SII!</span>
                <span className="ml-auto text-[var(--success)] text-[9px] font-black tracking-widest px-1.5 py-0.5 rounded-md bg-[var(--success)]/10">SII</span>
              </div>
            )}
          </div>

          {/* Main Content Area (padding-top is added to clear the status bar and Dynamic Island) */}
          <div className="flex-1 overflow-hidden pt-15 pb-2 flex flex-col bg-background">
            {showTerminals ? (
              <TerminalsScreen onBack={() => setShowTerminals(false)} />
            ) : (
              <>
                {tab === "inicio" && (
                  <HomeScreen
                    onNewCharge={() => setTab("ventas")}
                    onInventory={() => setTab("inventario")}
                    onTerminals={() => setShowTerminals(true)}
                  />
                )}
                {tab === "ventas" && (
                  <SalesScreen onCharge={(amount) => goCharge(amount)} />
                )}
                {tab === "inventario" && <InventoryScreen />}
                {tab === "config" && <SettingsScreen onBack={() => setTab("inicio")} />}
              </>
            )}
          </div>

          {/* iOS Bottom Navigation (only visible when not in sub-screens or checkout flow) */}
          {chargeAmount === null && (
            <BottomNav
              active={tab}
              onChange={(t) => {
                playToggle()
                setShowTerminals(false)
                setTab(t)
              }}
            />
          )}

          {/* iOS Bottom Home Indicator Bar */}
          <div className="absolute bottom-1 inset-x-0 h-4 flex items-center justify-center pointer-events-none z-40 select-none">
            <div className="w-32 h-1 bg-foreground/20 rounded-full" />
          </div>

          {/* Checkout Modal Overlay inside the Screen Bezel */}
          {chargeAmount !== null && (
            <div className="absolute inset-0 z-50 bg-background flex flex-col pt-15 pb-2">
              <ChargeFlow
                amount={chargeAmount}
                onClose={() => {
                  setChargeAmount(null)
                  setTab("inicio")
                }}
                onNewCharge={() => {
                  setChargeAmount(null)
                  setTab("ventas")
                }}
                onStateChange={(state) => setIslandState(state)}
              />
            </div>
          )}

        </div>
      </div>

    </div>
  )
}

export function PosApp() {
  return (
    <PosProvider>
      <Shell />
    </PosProvider>
  )
}
