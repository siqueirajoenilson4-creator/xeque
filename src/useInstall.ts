import { useEffect, useState } from 'react'

interface InstallEvent extends Event {
  prompt: () => Promise<unknown>
}

let saved: InstallEvent | null = null
const listeners = new Set<() => void>()
const set = (e: InstallEvent | null) => {
  saved = e
  listeners.forEach((l) => l())
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  set(e as InstallEvent)
})
window.addEventListener('appinstalled', () => set(null))

/** Função que abre a instalação, ou null quando o navegador não oferece. */
export function useInstall() {
  const [event, setEvent] = useState(saved)
  useEffect(() => {
    const sync = () => setEvent(saved)
    listeners.add(sync)
    sync()
    return () => void listeners.delete(sync)
  }, [])
  return event ? () => void event.prompt().finally(() => set(null)) : null
}
