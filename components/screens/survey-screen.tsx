"use client"

import { useState } from "react"
import { ArrowLeft, Star, Frown, Meh, Smile, CheckCircle } from "lucide-react"

export function SurveyScreen({ onBack }: { onBack: () => void }) {
  const [nfcRating, setNfcRating] = useState<"bad" | "neutral" | "good" | null>("good")
  const [inventoryRating, setInventoryRating] = useState<"yes" | "no" | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = () => {
    setSubmitted(true)
    setTimeout(() => {
      onBack()
    }, 2000)
  }

  if (submitted) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center animate-fade-in">
        <span className="flex size-20 items-center justify-center rounded-full bg-[color-mix(in_oklch,var(--success)_18%,transparent)]">
          <CheckCircle className="size-10 text-[var(--success)]" />
        </span>
        <h2 className="mt-4 text-2xl font-extrabold text-foreground">¡Muchas Gracias!</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Tu feedback nos ayuda a seguir mejorando Pupensios Post para tu negocio.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5 px-4 pb-6 pt-3 animate-fade-in">
      <header className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="Volver"
          className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition-transform active:scale-95"
        >
          <ArrowLeft className="size-5" />
        </button>
      </header>

      <div className="flex flex-col items-center text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Star className="size-6 fill-current" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-foreground">
          Evaluación de Experiencia
        </h1>
        <p className="mt-1 text-sm text-muted-foreground max-w-xs">
          Tu opinión nos ayuda a mejorar la plataforma para tu negocio.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {/* Pregunta 1 */}
        <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
          <h2 className="text-base font-bold leading-snug text-foreground">
            ¿Qué tan fácil fue realizar el cobro por NFC?
          </h2>
          <div className="mt-4 flex flex-col gap-3">
            {/* Opcion 1: Disconforme */}
            <button
              type="button"
              onClick={() => setNfcRating("bad")}
              className={`relative flex w-full items-center justify-center gap-2 rounded-2xl border py-4 text-xs font-bold transition-all ${
                nfcRating === "bad"
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-border bg-card text-muted-foreground hover:bg-muted/30"
              }`}
            >
              <Frown className="size-5" />
              DISCONFORME
            </button>

            {/* Opcion 2: Neutral */}
            <button
              type="button"
              onClick={() => setNfcRating("neutral")}
              className={`relative flex w-full items-center justify-center gap-2 rounded-2xl border py-4 text-xs font-bold transition-all ${
                nfcRating === "neutral"
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-border bg-card text-muted-foreground hover:bg-muted/30"
              }`}
            >
              <Meh className="size-5" />
              NEUTRAL
            </button>

            {/* Opcion 3: Muy Facil */}
            <button
              type="button"
              onClick={() => setNfcRating("good")}
              className={`relative flex w-full items-center justify-center gap-2 rounded-2xl border py-4 text-xs font-bold transition-all ${
                nfcRating === "good"
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-border bg-card text-muted-foreground hover:bg-muted/30"
              }`}
            >
              <Smile className="size-5" />
              MUY FÁCIL
              {nfcRating === "good" && (
                <span className="absolute right-3 top-3 size-2 rounded-full bg-primary" />
              )}
            </button>
          </div>
        </section>

        {/* Pregunta 2 */}
        <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
          <h2 className="text-base font-bold leading-snug text-foreground">
            ¿El sistema de inventario te parece útil?
          </h2>
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => setInventoryRating("yes")}
              className={`flex-1 rounded-2xl border py-3.5 text-sm font-bold transition-all ${
                inventoryRating === "yes"
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-border bg-card text-muted-foreground hover:bg-muted/30"
              }`}
            >
              SÍ, MUCHO
            </button>
            <button
              type="button"
              onClick={() => setInventoryRating("no")}
              className={`flex-1 rounded-2xl border py-3.5 text-sm font-bold transition-all ${
                inventoryRating === "no"
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-border bg-card text-muted-foreground hover:bg-muted/30"
              }`}
            >
              NO REALMENTE
            </button>
          </div>
        </section>

        <button
          type="button"
          onClick={handleSubmit}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-base font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-transform active:scale-[0.98]"
        >
          Enviar Opinión
        </button>
      </div>
    </div>
  )
}
