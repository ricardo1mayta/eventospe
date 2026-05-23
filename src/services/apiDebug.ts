export type ApiDebugEntry = {
  id: string
  method: string
  url: string
  visibility: 'public' | 'private'
  status: 'pending' | 'success' | 'error'
  statusCode?: number
  startedAt: number
  finishedAt?: number
  durationMs?: number
  errorMessage?: string
}

type Listener = (entries: ApiDebugEntry[]) => void

export const isApiDebugEnabled = import.meta.env.DEV

const listeners = new Set<Listener>()
let entries: ApiDebugEntry[] = []

const emit = () => {
  for (const listener of listeners) {
    listener(entries)
  }
}

export const apiDebugStore = {
  subscribe(listener: Listener) {
    if (!isApiDebugEnabled) {
      listener([])
      return () => {}
    }

    listeners.add(listener)
    listener(entries)

    return () => {
      listeners.delete(listener)
    }
  },

  add(entry: ApiDebugEntry) {
    if (!isApiDebugEnabled) {
      return
    }

    entries = [entry, ...entries].slice(0, 50)
    emit()
  },

  update(id: string, patch: Partial<ApiDebugEntry>) {
    if (!isApiDebugEnabled) {
      return
    }

    entries = entries.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry))
    emit()
  },

  clear() {
    if (!isApiDebugEnabled) {
      return
    }

    entries = []
    emit()
  },
}
