"use client"

import * as React from "react"
import { type ThemeProviderProps } from "next-themes/dist/types"

const ThemeProviderContext = React.createContext<ThemeProviderProps | undefined>(
  undefined
)

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  React.useEffect(() => {
    const root = window.document.documentElement
    const theme = localStorage.getItem(props.storageKey || "theme") || props.defaultTheme
    
    if (theme === 'system') {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
      root.classList.add(systemTheme)
    } else if (theme) {
      root.classList.add(theme)
    }

  }, []);
  
  return (
    <ThemeProviderContext.Provider value={props}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = React.useContext(ThemeProviderContext)

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")

  const setTheme = (theme: "light" | "dark" | "system") => {
    const root = window.document.documentElement
    const storageKey = context.storageKey || 'theme'
    localStorage.setItem(storageKey, theme)
    root.classList.remove("light", "dark")
    
    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light"
      root.classList.add(systemTheme)
    } else {
      root.classList.add(theme)
    }
  }

  return { theme: context.defaultTheme, setTheme }
}
