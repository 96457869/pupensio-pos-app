"use client"

// Satisfying browser-synthesized audio effects using the Web Audio API (100% offline-ready)

let audioCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
    if (AudioContextClass) {
      audioCtx = new AudioContextClass()
    }
  }
  // Resume context if it was suspended (browser security autoplay policies)
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume()
  }
  return audioCtx
}

// 1. Tactile keyboard click/tap sound
export function playClick() {
  const ctx = getAudioContext()
  if (!ctx) return
  
  try {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    
    osc.connect(gain)
    gain.connect(ctx.destination)
    
    osc.type = "sine"
    osc.frequency.setValueAtTime(750, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(900, ctx.currentTime + 0.04)
    
    gain.gain.setValueAtTime(0.06, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04)
    
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.04)
  } catch (e) {
    // Ignore audio initialization errors
  }
}

// 2. Successful payment / transaction cash register "cha-ching" sound
export function playSuccess() {
  const ctx = getAudioContext()
  if (!ctx) return
  
  try {
    const now = ctx.currentTime
    const playTone = (freq: number, start: number, duration: number, vol = 0.05) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.type = "triangle"
      osc.frequency.setValueAtTime(freq, start)
      gain.gain.setValueAtTime(vol, start)
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration)
      osc.start(start)
      osc.stop(start + duration)
    }
    
    // Quick, satisfying upward cash register arpeggio
    playTone(523.25, now, 0.12) // C5
    playTone(659.25, now + 0.06, 0.15) // E5
    playTone(783.99, now + 0.12, 0.18) // G5
    playTone(1046.50, now + 0.18, 0.35, 0.07) // C6
  } catch (e) {
    // Ignore
  }
}

// 3. Switch / Toggle sound
export function playToggle() {
  const ctx = getAudioContext()
  if (!ctx) return
  
  try {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    
    osc.connect(gain)
    gain.connect(ctx.destination)
    
    osc.type = "sine"
    osc.frequency.setValueAtTime(450, ctx.currentTime)
    osc.frequency.setValueAtTime(550, ctx.currentTime + 0.03)
    
    gain.gain.setValueAtTime(0.04, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08)
    
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.08)
  } catch (e) {
    // Ignore
  }
}

// 4. Subtle bubble click for catalog products
export function playBubble() {
  const ctx = getAudioContext()
  if (!ctx) return
  
  try {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    
    osc.connect(gain)
    gain.connect(ctx.destination)
    
    osc.type = "sine"
    osc.frequency.setValueAtTime(1000, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(1800, ctx.currentTime + 0.03)
    
    gain.gain.setValueAtTime(0.03, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05)
    
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.05)
  } catch (e) {
    // Ignore
  }
}

// 5. Warning / Error beep
export function playWarning() {
  const ctx = getAudioContext()
  if (!ctx) return
  
  try {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    
    osc.connect(gain)
    gain.connect(ctx.destination)
    
    osc.type = "sine"
    osc.frequency.setValueAtTime(261.63, ctx.currentTime) // C4 (Low Tone)
    
    gain.gain.setValueAtTime(0.06, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18)
    
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.18)
  } catch (e) {
    // Ignore
  }
}
