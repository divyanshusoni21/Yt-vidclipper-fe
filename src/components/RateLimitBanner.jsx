import { ClockCountdown, X } from '@phosphor-icons/react'
import { format_countdown } from '../utils/timeUtils'

/**
 * Displays an accessible warning banner when an endpoint returns HTTP 429 rate limiting,
 * along with a live countdown badge when Retry-After seconds are known.
 */
function RateLimitBanner({ message, remainingSeconds = 0, onDismiss }) {
    if (!message && remainingSeconds <= 0) return null

    const displayMessage =
        message || 'Too many requests right now. Please wait before trying again.'

    return (
        <div
            role="alert"
            aria-live="assertive"
            className="bg-warning-soft border border-warning-line text-warning-strong rounded-xl px-4 py-3 flex items-start justify-between gap-3"
        >
            <div className="flex items-start gap-2.5 min-w-0">
                <ClockCountdown
                    size={20}
                    weight="bold"
                    aria-hidden="true"
                    className="text-warning-ink shrink-0 mt-0.5"
                />
                <div className="flex flex-wrap items-center gap-2 text-sm">
                    <p className="font-medium text-warning-strong">{displayMessage}</p>
                    {remainingSeconds > 0 && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-warning-soft-hover border border-warning-line text-warning-strong text-xs font-mono font-semibold tabular-nums whitespace-nowrap">
                            Retry in {format_countdown(remainingSeconds)}
                        </span>
                    )}
                </div>
            </div>

            {onDismiss && remainingSeconds <= 0 && (
                <button
                    type="button"
                    onClick={onDismiss}
                    aria-label="Dismiss rate limit warning"
                    className="p-1 rounded-lg text-warning-ink hover:text-warning-strong hover:bg-warning-soft-hover transition-colors shrink-0"
                >
                    <X size={16} weight="bold" aria-hidden="true" />
                </button>
            )}
        </div>
    )
}

export default RateLimitBanner
