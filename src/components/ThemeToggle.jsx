import { useEffect, useState } from 'react'
import { Moon, Sun } from '@phosphor-icons/react'

// Must match the key read by the inline script in index.html.
const THEME_STORAGE_KEY = 'theme'

const has_saved_theme = () => {
    try {
        return Boolean(localStorage.getItem(THEME_STORAGE_KEY))
    } catch {
        // Storage blocked: treat as "no saved choice" so the OS preference still applies.
        return false
    }
}

/**
 * Header button that switches between light and dark theme.
 * index.html already applied the initial theme before React loaded,
 * so we read the current <html> class instead of recalculating it.
 */
function ThemeToggle() {
    const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'))

    // Follow OS theme changes only until the user has picked a theme themselves.
    useEffect(() => {
        const darkQuery = window.matchMedia('(prefers-color-scheme: dark)')
        const handle_os_change = (event) => {
            if (has_saved_theme()) return
            document.documentElement.classList.toggle('dark', event.matches)
            setIsDark(event.matches)
        }
        darkQuery.addEventListener('change', handle_os_change)
        return () => darkQuery.removeEventListener('change', handle_os_change)
    }, [])

    const toggle_theme = () => {
        const nextIsDark = !isDark
        document.documentElement.classList.toggle('dark', nextIsDark)
        setIsDark(nextIsDark)
        try {
            localStorage.setItem(THEME_STORAGE_KEY, nextIsDark ? 'dark' : 'light')
        } catch {
            // Storage blocked (e.g. private mode): theme still switches for this visit.
        }
    }

    const label = isDark ? 'Switch to light mode' : 'Switch to dark mode'

    return (
        <button
            type="button"
            onClick={toggle_theme}
            aria-label={label}
            title={label}
            className="w-10 h-10 shrink-0 inline-flex items-center justify-center rounded-xl border border-line bg-surface text-ink-muted hover:text-ink hover:bg-surface-hover transition-colors active:scale-[0.98]"
        >
            {isDark ? (
                <Sun size={18} weight="bold" aria-hidden="true" />
            ) : (
                <Moon size={18} weight="bold" aria-hidden="true" />
            )}
        </button>
    )
}

export default ThemeToggle
