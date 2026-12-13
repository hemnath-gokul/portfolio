import { useState } from 'react'
import { load, save } from '../utils/storage'
import { useMedia } from './useMedia'

const STORAGE_KEY = 'portfolio-theme'

// The color theme of the simple view. It follows the system until the visitor picks one.
export function useTheme() {
  const system = useMedia('(prefers-color-scheme: dark)') ? 'dark' : 'light'
  const [choice, setChoice] = useState(() => load(STORAGE_KEY))
  const theme = choice === 'light' || choice === 'dark' ? choice : system

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    save(STORAGE_KEY, next)
    setChoice(next)
  }

  return { theme, toggleTheme }
}
