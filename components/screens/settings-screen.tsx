"use client"

import { useState } from "react"
import { Landmark, BadgeCheck, ChevronRight, Volume2, ArrowLeft, X, Check } from "lucide-react"
import { usePos, CHILEAN_BANKS, type Bank } from "@/lib/pos-context"
import { playToggle } from "@/lib/sound-utils"

function Toggle({
  on,
  onClick,
  label,
}: {
  on: boolean
  onClick: () => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        on ? "bg-primary" : "bg-muted-foreground/40"
      }`}
    >
      <span
        className={`absolute top-0.5 size-5 rounded-full bg-card transition-all ${
          on ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  )
}

export function SettingsScreen({ onBack }: { onBack?: () => void }) {
  const { loyalty, setLoyalty, selectedBank, setSelectedBank } = usePos()
  const [push, setPush] = useState(true)
  const [nfcSound, setNfcSound] = useState(true)
  const [showBankModal, setShowBankModal] = useState(false)

  return (
    <div className="relative flex flex-col gap-4 px-4 pb-6 pt-2 h-full overflow-y-auto no-scrollbar animate-fade-in">
      
      {/* Back button header */}
      <header className="flex items-center flex-none">
        {onBack && (
          <button
            type="button"
            onClick={() => {
              playToggle()
              onBack()
            }}
            aria-label="Volver"
            className="flex size-8.5 items-center justify-center rounded-full text-foreground hover:bg-accent/40 transition-transform active:scale-95"
          >
            <ArrowLeft className="size-5" />
          </button>
        )}
        <h2 className="ml-2 text-sm font-bold text-muted-foreground uppercase tracking-wide">
          Configuración
        </h2>
      </header>

      {/* Cuenta (with Almacen logo) */}
      <section className="flex items-center gap-3.5 rounded-3xl border border-border bg-card p-3 flex-none">
        <div className="relative flex size-18 shrink-0 items-center justify-center rounded-2xl bg-white border border-border/40 overflow-hidden shadow-xs">
          <img
            src="/assets/logos/AlmacenPupencioMarketLogo.png"
            alt="Almacén Pupencio"
            className="size-full object-cover scale-[1.15]"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement!.insertAdjacentHTML('beforeend', '<span class="text-base font-black text-primary">AP</span>');
            }}
          />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-base font-black text-foreground leading-tight truncate">Almacén Central SpA</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">RUT: 76.123.456-7</p>
        </div>
      </section>

      {/* Banco */}
      <section className="rounded-3xl border border-border bg-card p-4.5 flex-none">
        <div className="flex items-center gap-3">
          <div className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 border border-border/40 overflow-hidden shadow-2xs">
            <img
              src={selectedBank.logo}
              alt={selectedBank.name}
              className="size-full object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement!.insertAdjacentHTML('beforeend', '<div class="text-primary"><Landmark class="size-5" /></div>');
              }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-foreground truncate">{selectedBank.name}</p>
            <p className="text-xs text-muted-foreground truncate mt-0.5">{selectedBank.type}</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_oklch,var(--success)_18%,transparent)] px-2.5 py-1 text-[10px] font-semibold text-[var(--success)] shrink-0">
            <BadgeCheck className="size-3.5" /> Verificada
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            playToggle()
            setShowBankModal(true)
          }}
          className="mt-3 flex w-full items-center justify-between border-t border-border pt-3 text-xs.5 font-bold text-primary active:opacity-85"
        >
          <span>Cambiar Cuenta Bancaria</span>
          <ChevronRight className="size-4" />
        </button>
      </section>

      {/* Configuración */}
      <section className="flex flex-col gap-2 flex-none">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground pl-1">
          Preferencias
        </h3>
        <div className="overflow-hidden rounded-3xl border border-border bg-card">
          <div className="flex items-center gap-3 px-4.5 py-3.5">
            <div className="flex-1">
              <p className="text-xs.5 font-bold text-foreground">
                Notificaciones Push
              </p>
              <p className="text-[10px] text-muted-foreground">
                Alertas de ventas y terminales
              </p>
            </div>
            <Toggle on={push} onClick={() => { playToggle(); setPush(!push) }} label="Notificaciones Push" />
          </div>
          <div className="flex items-center gap-3 border-t border-border px-4.5 py-3.5">
            <div className="flex-1">
              <p className="flex items-center gap-1.5 text-xs.5 font-bold text-foreground">
                <Volume2 className="size-4 text-muted-foreground" />
                Sonido de Confirmación NFC
              </p>
              <p className="text-[10px] text-muted-foreground">Pitido al leer tarjeta</p>
            </div>
            <Toggle
              on={nfcSound}
              onClick={() => { playToggle(); setNfcSound(!nfcSound) }}
              label="Sonido de Confirmación NFC"
            />
          </div>
          <div className="flex items-center gap-3 border-t border-border px-4.5 py-3.5">
            <div className="flex-1">
              <p className="text-xs.5 font-bold text-foreground">
                Acumular Puntos Pupensios
              </p>
              <p className="text-[10px] text-muted-foreground">
                Programa de lealtad activo
              </p>
            </div>
            <Toggle
              on={loyalty}
              onClick={() => { playToggle(); setLoyalty(!loyalty) }}
              label="Acumular Puntos"
            />
          </div>
        </div>
      </section>

      {/* Modal / Sheet Selection Overlay for Banks (inside Phone Frame context) */}
      {showBankModal && (
        <div className="absolute inset-0 z-50 bg-background/95 backdrop-blur-md flex flex-col p-4 animate-fade-in rounded-[38px] border-[2px] border-border/10">
          <header className="flex items-center justify-between pb-3.5 border-b border-border flex-none">
            <h3 className="text-xs.5 font-black text-foreground">Seleccionar Banco</h3>
            <button
              type="button"
              onClick={() => {
                playToggle()
                setShowBankModal(false)
              }}
              className="flex size-7 items-center justify-center rounded-full hover:bg-accent/40 text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </header>
          <div className="flex-1 overflow-y-auto py-3.5 flex flex-col gap-2.5 no-scrollbar">
            {CHILEAN_BANKS.map((bank) => {
              const isSelected = selectedBank.id === bank.id
              return (
                <button
                  key={bank.id}
                  type="button"
                  onClick={() => {
                    playToggle()
                    setSelectedBank(bank)
                    setShowBankModal(false)
                  }}
                  className={`flex items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all active:scale-[0.98] ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:bg-accent/30"
                  }`}
                >
                  <div className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 border border-border/30 overflow-hidden">
                    <img
                      src={bank.logo}
                      alt={bank.name}
                      className="size-full object-contain"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.parentElement!.insertAdjacentHTML('beforeend', '<div class="text-primary"><Landmark class="size-5" /></div>');
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-foreground truncate">{bank.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate mt-0.5">{bank.type}</p>
                  </div>
                  {isSelected && (
                    <Check className="size-4.5 text-primary shrink-0" />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}

    </div>
  )
}
