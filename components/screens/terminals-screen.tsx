"use client"

import { useState } from "react"
import {
  ArrowLeft,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Server,
  Monitor,
  MonitorOff,
  MoreVertical,
} from "lucide-react"

type Device = {
  id: string
  name: string
  status: "master" | "active" | "offline"
  detail: string
}

const DEVICES: Device[] = [
  { id: "d1", name: "Caja Central (PC Principal)", status: "master", detail: "IP: 192.168.1.100" },
  { id: "d2", name: "Caja 01 (Este)", status: "active", detail: "IP: 192.168.1.101" },
  { id: "d3", name: "Caja 02", status: "offline", detail: "Última vez: Ayer 18:45" },
]

const STATUS: Record<
  Device["status"],
  { label: string; cls: string; dot: string }
> = {
  master: {
    label: "MASTER",
    cls: "bg-accent text-accent-foreground",
    dot: "bg-[var(--success)]",
  },
  active: {
    label: "Activo",
    cls: "bg-[color-mix(in_oklch,var(--success)_18%,transparent)] text-[var(--success)]",
    dot: "bg-[var(--success)]",
  },
  offline: {
    label: "Desconectado",
    cls: "bg-secondary text-muted-foreground",
    dot: "bg-muted-foreground/50",
  },
}

export function TerminalsScreen({ onBack }: { onBack?: () => void }) {
  const [syncing, setSyncing] = useState(false)
  const [lastSync, setLastSync] = useState("Hace 2 min")

  const handleSync = () => {
    setSyncing(true)
    setTimeout(() => {
      setSyncing(false)
      setLastSync("Hace unos segundos")
    }, 1500)
  }

  return (
    <div className="flex flex-col gap-5 px-4 pb-6 pt-3">
      <header className="flex flex-col gap-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Volver"
            className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-foreground"
          >
            <ArrowLeft className="size-5" />
          </button>
        )}
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Gestión de Terminales
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Supervisa y administra el estado de todas las cajas conectadas.
          </p>
        </div>
      </header>

      {/* Licencia */}
      <section className="rounded-3xl border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Estado de Licencia
          </span>
          <KeyRound className="size-5 text-primary" />
        </div>
        <p className="mt-1 text-lg font-bold text-foreground">
          Plan Activo: Licencia Flotante
        </p>
        <div className="mt-2 flex items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_oklch,var(--success)_18%,transparent)] px-2.5 py-0.5 text-xs font-semibold text-[var(--success)]">
            <ShieldCheck className="size-3.5" /> Sincronizado
          </span>
          <span className="text-muted-foreground">{lastSync}</span>
        </div>
        <button
          type="button"
          onClick={handleSync}
          disabled={syncing}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-primary/40 bg-card px-4 py-3 text-sm font-bold text-primary transition-colors hover:bg-accent/40 disabled:opacity-60"
        >
          <RefreshCw className={`size-4 ${syncing ? "animate-spin" : ""}`} />
          {syncing ? "SINCRONIZANDO…" : "SINCRONIZAR MANUALMENTE"}
        </button>
      </section>

      {/* Dispositivos */}
      <section className="rounded-3xl border border-border bg-card p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold leading-tight text-foreground">
            Dispositivos
            <br />
            Conectados
          </h2>
          <span className="rounded-full bg-secondary px-3 py-1 text-center text-xs font-semibold text-muted-foreground">
            {DEVICES.length}
            <br />
            Total
          </span>
        </div>

        <ul className="mt-4 divide-y divide-border">
          {DEVICES.map((d) => {
            const s = STATUS[d.status]
            const Icon =
              d.status === "master"
                ? Server
                : d.status === "active"
                  ? Monitor
                  : MonitorOff
            return (
              <li key={d.id} className="flex items-center gap-3 py-3">
                <span className="relative flex size-10 items-center justify-center rounded-xl bg-accent/50 text-foreground">
                  <Icon className="size-5" />
                  <span
                    className={`absolute -right-0.5 -top-0.5 size-2.5 rounded-full ring-2 ring-card ${s.dot}`}
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold leading-tight text-foreground">
                    {d.name}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${s.cls}`}
                    >
                      {s.label}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {d.detail}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Opciones de ${d.name}`}
                  className="text-muted-foreground"
                >
                  <MoreVertical className="size-5" />
                </button>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
