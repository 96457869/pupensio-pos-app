"use client"

import { useEffect, useState } from "react"
import {
  X,
  Nfc,
  CheckCircle2,
  Store,
  MapPin,
  Star,
  PlusCircle,
  Receipt,
  QrCode,
  Coins,
  ArrowRight,
  Sparkles,
  Camera,
  Heart
} from "lucide-react"
import { usePos, formatCLP } from "@/lib/pos-context"
import { SurveyScreen } from "@/components/screens/survey-screen"

type Step = "method_select" | "paying_nfc" | "paying_qr" | "paying_cash" | "success" | "survey"
type Method = "NFC" | "QR" | "Efectivo"

export function ChargeFlow({
  amount,
  onClose,
  onNewCharge,
  onStateChange,
}: {
  amount: number
  onClose: () => void
  onNewCharge: () => void
  onStateChange?: (state: "idle" | "processing" | "success") => void
}) {
  const [step, setStep] = useState<Step>("method_select")
  const [method, setMethod] = useState<Method>("NFC")
  const [siiBoleta, setSiiBoleta] = useState(true)
  
  // Cash details
  const [cashReceived, setCashReceived] = useState("")
  
  // Loyalty RUT modal
  const [rutModalOpen, setRutModalOpen] = useState(false)
  const [rutInput, setRutInput] = useState("")
  const [assignedRut, setAssignedRut] = useState<string | null>(null)
  
  // SII receipt view
  const [boletaOpen, setBoletaOpen] = useState(false)

  const { loyalty, completeSale } = usePos()
  const points = Math.round(amount / 100)

  // Notify state changes
  useEffect(() => {
    if (!onStateChange) return
    if (step === "paying_nfc" || step === "paying_qr" || step === "paying_cash") {
      onStateChange("processing")
    } else if (step === "success") {
      onStateChange("success")
    } else {
      onStateChange("idle")
    }
  }, [step, onStateChange])

  // Web Audio API beep sound
  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioCtx.createOscillator()
      const gainNode = audioCtx.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioCtx.destination)

      oscillator.type = "sine"
      oscillator.frequency.value = 1000 // 1kHz beep
      gainNode.gain.setValueAtTime(0, audioCtx.currentTime)
      gainNode.gain.linearRampToValueAtTime(0.25, audioCtx.currentTime + 0.03)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.25)

      oscillator.start(audioCtx.currentTime)
      oscillator.stop(audioCtx.currentTime + 0.25)
    } catch (err) {
      console.warn("AudioContext block:", err)
    }
  }

  // NFC scanning effect
  useEffect(() => {
    if (step === "paying_nfc") {
      const t = setTimeout(() => {
        playBeep()
        completeSale(amount, "Venta Presencial NFC", siiBoleta)
        setStep("success")
      }, 2500)
      return () => clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  const handleStartPayment = () => {
    if (method === "NFC") {
      setStep("paying_nfc")
    } else if (method === "QR") {
      setStep("paying_qr")
    } else {
      setStep("paying_cash")
    }
  }

  const handleConfirmQr = () => {
    completeSale(amount, "Transferencia QR", siiBoleta)
    setStep("success")
  }

  const handleConfirmCash = () => {
    completeSale(amount, "Efectivo", siiBoleta)
    setStep("success")
  }

  const handleAssignRut = () => {
    if (rutInput.trim()) {
      // Format RUT simply
      setAssignedRut(rutInput)
      setRutModalOpen(false)
    }
  }

  const now = new Date()
  const dateStr = now.toLocaleDateString("es-CL").replace(/\//g, "-")
  const timeStr = now.toLocaleTimeString("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })

  // Calculate change for cash mode
  const cashNum = cashReceived ? parseInt(cashReceived, 10) : 0
  const changeAmount = cashNum - amount

  if (step === "survey") {
    return <SurveyScreen onBack={onClose} />
  }

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-background text-foreground animate-fade-in">
      
      {/* 1. SELECCION DE METODO DE PAGO */}
      {step === "method_select" && (
        <div className="flex flex-1 flex-col px-4 pb-6 pt-3 overflow-y-auto">
          <header className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground">Método de Cobro</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="flex size-9 items-center justify-center rounded-full bg-secondary text-foreground hover:bg-muted"
            >
              <X className="size-5" />
            </button>
          </header>

          <div className="mt-4 text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Total a Cobrar</span>
            <p className="text-4xl font-extrabold text-primary tracking-tight mt-1">{formatCLP(amount)} CLP</p>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            {/* Opción NFC */}
            <button
              type="button"
              onClick={() => setMethod("NFC")}
              className={`flex items-center gap-4 rounded-3xl border p-5 text-left transition-all ${
                method === "NFC"
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border bg-card hover:bg-muted/15"
              }`}
            >
              <span className={`flex size-12 items-center justify-center rounded-2xl ${method === "NFC" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                <Nfc className="size-6" />
              </span>
              <div className="flex-1">
                <p className="text-base font-bold text-foreground">NFC (Cobro con Tarjeta)</p>
                <p className="text-xs text-muted-foreground">Acerca tarjetas o billeteras móviles</p>
              </div>
            </button>

            {/* Opción QR */}
            <button
              type="button"
              onClick={() => setMethod("QR")}
              className={`flex items-center gap-4 rounded-3xl border p-5 text-left transition-all ${
                method === "QR"
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border bg-card hover:bg-muted/15"
              }`}
            >
              <span className={`flex size-12 items-center justify-center rounded-2xl ${method === "QR" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                <QrCode className="size-6" />
              </span>
              <div className="flex-1">
                <p className="text-base font-bold text-foreground">Código QR (Transferencias)</p>
                <p className="text-xs text-muted-foreground">Genera QR para transferir de inmediato</p>
              </div>
            </button>

            {/* Opción Efectivo */}
            <button
              type="button"
              onClick={() => setMethod("Efectivo")}
              className={`flex items-center gap-4 rounded-3xl border p-5 text-left transition-all ${
                method === "Efectivo"
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border bg-card hover:bg-muted/15"
              }`}
            >
              <span className={`flex size-12 items-center justify-center rounded-2xl ${method === "Efectivo" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                <Coins className="size-6" />
              </span>
              <div className="flex-1">
                <p className="text-base font-bold text-foreground">Efectivo</p>
                <p className="text-xs text-muted-foreground">Registro de dinero físico y cálculo de vuelto</p>
              </div>
            </button>
          </div>

          {/* Switch SII Integrado (CRITICO) */}
          <div className="mt-8 rounded-3xl border border-border bg-card p-4.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                  <Receipt className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-foreground">Emitir Boleta Electrónica SII</p>
                  <p className="text-[10px] text-muted-foreground">Integración nativa con SII Chile</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSiiBoleta(!siiBoleta)}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  siiBoleta ? "bg-primary" : "bg-muted-foreground/30"
                }`}
              >
                <span
                  className={`absolute top-0.5 size-5 rounded-full bg-card transition-all ${
                    siiBoleta ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </button>
            </div>
            {siiBoleta && (
              <div className="mt-2.5 rounded-xl bg-orange-50 px-3 py-1.5 text-[10px] font-semibold text-orange-700">
                ✓ Se generará y enviará la boleta tributaria al SII al completar el pago.
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleStartPayment}
            className="mt-auto flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4.5 text-base font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-transform active:scale-[0.98]"
          >
            <span>PROCEDER AL PAGO</span>
            <ArrowRight className="size-5" />
          </button>
        </div>
      )}

      {/* 2. PROCESANDO PAGO NFC */}
      {step === "paying_nfc" && (
        <div className="flex flex-1 flex-col px-6 pb-10 pt-6 justify-between animate-fade-in">
          <header className="flex items-center">
            <button
              type="button"
              onClick={() => setStep("method_select")}
              className="flex size-9 items-center justify-center rounded-full bg-secondary text-foreground"
            >
              <X className="size-5" />
            </button>
          </header>

          <div className="flex flex-col items-center justify-center text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-primary">Cobro en Proceso</p>
            <p className="mt-1.5 text-4xl font-extrabold tracking-tight text-foreground">{formatCLP(amount)} CLP</p>

            {/* Ripple Animation */}
            <div className="relative my-16 flex size-44 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full border-2 border-primary/45" />
              <span className="absolute inset-4 animate-pulse rounded-full border border-primary/30" />
              <span className="flex size-24 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl shadow-primary/35">
                <Nfc className="size-10 animate-bounce" />
              </span>
            </div>

            <p className="text-balance text-lg font-bold text-foreground">
              Acerque la tarjeta o el celular del cliente
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Mantenga el dispositivo estable
            </p>
          </div>

          <div className="text-center text-xs text-muted-foreground">
            {siiBoleta ? "Emitiendo Boleta SII vinculada..." : "Registro interno de venta"}
          </div>
        </div>
      )}

      {/* 3. PROCESANDO PAGO QR */}
      {step === "paying_qr" && (
        <div className="flex flex-1 flex-col px-4 pb-6 pt-3 justify-between overflow-y-auto animate-fade-in">
          <header className="flex items-center justify-between">
            <h2 className="text-base font-bold">Cobro por Código QR</h2>
            <button
              type="button"
              onClick={() => setStep("method_select")}
              className="flex size-9 items-center justify-center rounded-full bg-secondary text-foreground"
            >
              <X className="size-5" />
            </button>
          </header>

          <div className="flex flex-col items-center text-center my-4">
            <p className="text-2xl font-extrabold text-foreground">{formatCLP(amount)} CLP</p>
            <p className="text-xs text-muted-foreground mt-1">Muestre este código al cliente para pagar</p>

            {/* Simulated QR Code Container */}
            <div className="mt-5 rounded-3xl border-2 border-primary/20 bg-white p-4.5 shadow-sm">
              <div className="relative flex size-44 items-center justify-center bg-zinc-100 rounded-xl overflow-hidden">
                <QrCode className="size-36 text-zinc-950" />
                <div className="absolute inset-0 border border-primary/10 rounded-xl" />
              </div>
            </div>

            <div className="mt-5 w-full rounded-2xl border border-border bg-card p-4 text-left text-xs space-y-2">
              <p className="font-bold text-foreground">Datos de Transferencia:</p>
              <p className="text-muted-foreground"><span className="font-semibold text-foreground">Banco:</span> Banco Estado</p>
              <p className="text-muted-foreground"><span className="font-semibold text-foreground">Cuenta:</span> Cuenta RUT</p>
              <p className="text-muted-foreground"><span className="font-semibold text-foreground">RUT:</span> 76.123.456-7</p>
              <p className="text-muted-foreground"><span className="font-semibold text-foreground">Correo:</span> pagos@almacencentral.cl</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleConfirmQr}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-base font-bold text-primary-foreground shadow-lg active:scale-[0.98]"
          >
            <span>APROBAR TRANSFERENCIA</span>
          </button>
        </div>
      )}

      {/* 4. REGISTRO DE EFECTIVO */}
      {step === "paying_cash" && (
        <div className="flex flex-1 flex-col px-4 pb-6 pt-3 justify-between overflow-y-auto animate-fade-in">
          <header className="flex items-center justify-between">
            <h2 className="text-base font-bold">Pago en Efectivo</h2>
            <button
              type="button"
              onClick={() => setStep("method_select")}
              className="flex size-9 items-center justify-center rounded-full bg-secondary text-foreground"
            >
              <X className="size-5" />
            </button>
          </header>

          <div className="flex flex-col gap-4 my-2">
            <div className="rounded-2xl border border-border bg-card p-4 text-center">
              <span className="text-xs font-semibold text-muted-foreground">Total a Pagar</span>
              <p className="text-3xl font-extrabold text-foreground">{formatCLP(amount)}</p>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="cash-input" className="text-xs font-bold text-muted-foreground uppercase">Efectivo Recibido</label>
              <div className="relative flex items-center rounded-2xl border border-border bg-card px-4 py-3 text-lg font-bold focus-within:border-primary">
                <span className="mr-1 text-muted-foreground">$</span>
                <input
                  id="cash-input"
                  type="number"
                  placeholder="0"
                  value={cashReceived}
                  onChange={(e) => setCashReceived(e.target.value)}
                  className="w-full bg-transparent outline-none text-foreground"
                />
              </div>
            </div>

            {/* Quick buttons */}
            <div className="grid grid-cols-3 gap-2">
              {[amount, 5000, 10000, 20000].map((val) => {
                // Round values or show nicely
                if (val < amount && val !== amount) return null
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setCashReceived(String(val))}
                    className="rounded-xl border border-border bg-card py-2 text-xs font-bold text-foreground hover:bg-muted/20"
                  >
                    {formatCLP(val)}
                  </button>
                )
              })}
            </div>

            {/* Vuelto Calculation */}
            {cashNum > 0 && (
              <div className={`rounded-2xl p-4.5 border text-center transition-all ${
                changeAmount >= 0 ? "bg-[color-mix(in_oklch,var(--success)_10%,transparent)] border-[var(--success)]/30 text-foreground" : "bg-destructive/5 border-destructive/20 text-destructive"
              }`}>
                <span className="text-xs font-bold uppercase block opacity-85">
                  {changeAmount >= 0 ? "Vuelto a Entregar" : "Falta por pagar"}
                </span>
                <span className="text-3xl font-extrabold block mt-1">
                  {formatCLP(Math.abs(changeAmount))}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={changeAmount < 0 || !cashReceived}
            onClick={handleConfirmCash}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-base font-bold text-primary-foreground shadow-lg disabled:opacity-50 active:scale-[0.98]"
          >
            <span>CONFIRMAR PAGO</span>
          </button>
        </div>
      )}

      {/* 5. ¡PAGO EXITOSO! */}
      {step === "success" && (
        <div className="flex flex-1 flex-col px-4 pb-6 pt-5 overflow-y-auto animate-fade-in justify-between">
          <div className="flex flex-col items-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-[color-mix(in_oklch,var(--success)_20%,transparent)] animate-scale-up">
              <CheckCircle2 className="size-9 text-[var(--success)]" />
            </span>
            <h1 className="mt-3 text-2xl font-extrabold text-foreground tracking-tight">
              ¡Pago Exitoso!
            </h1>
            <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-muted-foreground shadow-sm">
              <Store className="size-3.5 text-primary" />
              Stock Descontado
            </p>

            {/* Card Monto */}
            <div className="mt-4 w-full overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
              <div className="h-1.5 w-full bg-[var(--success)]" />
              <div className="px-5 py-4 text-center">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Monto Pagado
                </p>
                <p className="text-4xl font-extrabold text-primary tracking-tight mt-0.5">
                  {formatCLP(amount)}
                </p>
                <p className="text-[10px] font-bold text-muted-foreground">CLP</p>
              </div>
              <dl className="space-y-2.5 border-t border-border px-5 py-4 text-xs">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Operación</dt>
                  <dd className="inline-flex items-center gap-1 font-bold text-foreground">
                    <MapPin className="size-3 text-primary" /> Venta Presencial {method}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Fecha</dt>
                  <dd className="font-semibold text-foreground">
                    {dateStr} {timeStr}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">ID Terminal</dt>
                  <dd className="font-semibold text-foreground">Caja 01</dd>
                </div>
                {siiBoleta && (
                  <div className="flex items-center justify-between border-t border-border pt-2 text-[10px]">
                    <dt className="text-orange-600 font-bold">Estado Boleta SII</dt>
                    <dd className="font-bold text-orange-600">✓ N° 04812 Emitida</dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Loyalty Points Card */}
            {loyalty && (
              <div className="mt-3.5 w-full rounded-2xl border border-border bg-secondary p-3 flex flex-col gap-2.5">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                    <Star className="size-4 fill-current" />
                  </span>
                  <div className="flex-1">
                    <p className="text-xs font-extrabold text-foreground">
                      Sistema de Puntos Pupensios
                    </p>
                    <p className="text-[10px] text-muted-foreground leading-tight">
                      {assignedRut ? (
                        <span className="text-[var(--success)] font-semibold">
                          Asociado al RUT: {assignedRut}
                        </span>
                      ) : (
                        `Cliente acumula +${points} puntos`
                      )}
                    </p>
                  </div>
                  {assignedRut && (
                    <span className="text-[10px] font-bold bg-[var(--success)]/10 text-[var(--success)] px-2 py-0.5 rounded-full">
                      ✓ Asignado
                    </span>
                  )}
                </div>

                {!assignedRut ? (
                  <button
                    type="button"
                    onClick={() => setRutModalOpen(true)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-primary/35 bg-card py-2 text-[11px] font-bold text-primary transition-all hover:bg-primary/5 active:scale-98"
                  >
                    <Sparkles className="size-3.5 text-primary" />
                    ESCANEAR RUT DEL CLIENTE
                  </button>
                ) : (
                  <div className="text-[10px] text-center font-bold text-[var(--success)] bg-card rounded-xl py-1.5 border border-[var(--success)]/20 animate-pulse">
                    ★ ¡+{points} Puntos Cargados Exitosamente!
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2 mt-4">
            <button
              type="button"
              onClick={onNewCharge}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-base font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-transform active:scale-[0.98]"
            >
              <PlusCircle className="size-5" />
              NUEVO COBRO
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setBoletaOpen(true)}
                className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-3.5 text-xs font-bold text-foreground transition-transform active:scale-[0.98]"
              >
                <Receipt className="size-4 text-primary" />
                Ver Boleta SII
              </button>
              <button
                type="button"
                onClick={() => setStep("survey")}
                className="flex items-center justify-center gap-2 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3.5 text-xs font-bold text-primary transition-transform active:scale-[0.98]"
              >
                <Heart className="size-4 fill-primary" />
                Evaluar App
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ESCANEAR RUT */}
      {rutModalOpen && (
        <div className="absolute inset-0 z-50 flex flex-col bg-zinc-950/90 text-white p-5 justify-between animate-fade-in">
          <header className="flex items-center justify-between">
            <span className="text-sm font-bold tracking-tight">Escáner de RUT Pupensios</span>
            <button
              type="button"
              onClick={() => setRutModalOpen(false)}
              className="flex size-9 items-center justify-center rounded-full bg-white/10 text-white"
            >
              <X className="size-5" />
            </button>
          </header>

          {/* Scanner Simulation */}
          <div className="flex-1 flex flex-col items-center justify-center my-6">
            <div className="relative size-52 border-2 border-primary rounded-3xl flex items-center justify-center overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-0.5 bg-primary shadow-[0_0_8px_var(--primary)] animate-[bounce_2s_infinite]" />
              <Camera className="size-16 opacity-25" />
            </div>
            <p className="mt-4 text-xs text-center text-zinc-300 px-6">
              Apunta al código de barras del carnet de identidad o ingresa el RUT manualmente a continuación.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <input
              type="text"
              placeholder="Ej: 19.876.543-2"
              value={rutInput}
              onChange={(e) => setRutInput(e.target.value)}
              className="w-full text-center text-lg font-bold bg-white/10 rounded-2xl py-3 border border-white/20 outline-none text-white focus:border-primary placeholder-zinc-500"
            />
            <button
              type="button"
              onClick={handleAssignRut}
              className="w-full rounded-2xl bg-primary py-3.5 text-sm font-bold text-primary-foreground active:scale-98"
            >
              ASOCIAR CLIENTE Y PUNTOS
            </button>
          </div>
        </div>
      )}

      {/* MODAL: VER BOLETA SII MOCKUP */}
      {boletaOpen && (
        <div className="absolute inset-0 z-50 flex flex-col bg-zinc-100 p-4 justify-between animate-fade-in overflow-y-auto">
          <header className="flex items-center justify-between border-b border-zinc-200 pb-2">
            <span className="text-xs font-bold text-zinc-600">Simulación Oficial de Boleta Digital</span>
            <button
              type="button"
              onClick={() => setBoletaOpen(false)}
              className="flex size-9 items-center justify-center rounded-full bg-zinc-200 text-zinc-800"
            >
              <X className="size-5" />
            </button>
          </header>

          {/* Ticket Body */}
          <div className="my-4 bg-white border border-zinc-200 shadow-lg rounded-xl p-5 font-mono text-[10px] text-zinc-800 flex-1 overflow-y-auto max-w-sm mx-auto w-full">
            <div className="text-center space-y-0.5 border-b border-dashed border-zinc-300 pb-3">
              <p className="font-bold text-sm tracking-tight">PUPENSIOS POST SpA</p>
              <p>GIRO: MINIMARKET Y COMIDA RAPIDA</p>
              <p>CASA MATRIZ: AV. OSSA 1480, SANTIAGO</p>
              <p>RUT: 76.123.456-7</p>
            </div>

            {/* SII Red Box */}
            <div className="my-4 border-2 border-red-600 p-2 text-center text-red-600 font-bold rounded-md max-w-xs mx-auto">
              <p className="text-[9px]">R.U.T.: 76.123.456-7</p>
              <p className="text-[11px] tracking-tight">BOLETA ELECTRÓNICA</p>
              <p className="text-xs">N° 000004812</p>
              <p className="text-[8px]">S.I.I. - SANTIAGO ORIENTE</p>
            </div>

            <div className="space-y-1 py-2 border-b border-dashed border-zinc-300">
              <p className="flex justify-between">
                <span>FECHA: {dateStr}</span>
                <span>HORA: {timeStr}</span>
              </p>
              <p>TERMINAL: Caja 01</p>
              <p>CAJERO: Administrador</p>
            </div>

            <div className="py-2 border-b border-dashed border-zinc-300 space-y-1">
              <p className="font-bold flex justify-between">
                <span>DETALLE</span>
                <span>VALOR</span>
              </p>
              <p className="flex justify-between">
                <span>1 x Consumo POS Pupensios</span>
                <span>{formatCLP(amount)}</span>
              </p>
            </div>

            <div className="py-3 text-right text-xs font-bold space-y-1">
              <p className="flex justify-between">
                <span>NETO:</span>
                <span>{formatCLP(Math.round(amount / 1.19))}</span>
              </p>
              <p className="flex justify-between text-zinc-500 text-[10px] font-normal">
                <span>I.V.A. 19%:</span>
                <span>{formatCLP(amount - Math.round(amount / 1.19))}</span>
              </p>
              <p className="flex justify-between text-base font-extrabold text-primary border-t border-zinc-200 pt-1.5">
                <span>TOTAL:</span>
                <span>{formatCLP(amount)}</span>
              </p>
            </div>

            <div className="text-center pt-3 space-y-3">
              <p className="text-[9px] font-bold text-zinc-500">
                TIMBRE ELECTRÓNICO SII
              </p>
              
              {/* Simulated 2D Barcode (SII stamp) */}
              <div className="flex flex-col items-center justify-center p-1 bg-white border border-zinc-300 max-w-xs mx-auto rounded">
                <div className="grid grid-cols-24 gap-px bg-zinc-950 p-2 w-full aspect-[4/1]">
                  {/* barcode pixels */}
                  {Array.from({ length: 96 }).map((_, idx) => (
                    <div
                      key={idx}
                      className={`h-full w-full ${
                        (idx * 7 + 13) % 5 === 0 || (idx * 3) % 4 === 0 ? "bg-white" : "bg-zinc-950"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[7px] text-zinc-400 mt-1 uppercase">
                  Verifique documento en www.sii.cl
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setBoletaOpen(false)}
            className="w-full rounded-2xl bg-zinc-900 py-3.5 text-sm font-bold text-white active:scale-98"
          >
            CERRAR VISTA DE BOLETA
          </button>
        </div>
      )}

    </div>
  )
}
