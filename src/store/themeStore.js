import { create } from 'zustand'

export const useThemeStore = create((set, get) => ({
  theme: localStorage.getItem('theme') || 'dark',

  toggle: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark'
    set({ theme: next })
    localStorage.setItem('theme', next)
    document.documentElement.setAttribute('data-theme', next)
  },

  setTheme: (t) => {
    set({ theme: t })
    localStorage.setItem('theme', t)
    document.documentElement.setAttribute('data-theme', t)
  }
}))
