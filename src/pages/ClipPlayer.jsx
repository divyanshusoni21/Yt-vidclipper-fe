import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
    ArrowLeft,
    CircleNotch,
    DownloadSimple,
    WarningCircle,
} from '@phosphor-icons/react'
import Header from '../components/Header'
import { ApiError, downloadClipBlob, getClipById } from '../api/clipService'
import { API_BASE_URL } from '../config'
import { resolve_media_url } from '../utils/timeUtils'

/**
 * Inner stateful player view keyed by clipId so route transitions reset cleanly
 * without synchronous setState calls inside effects.
 */
function ClipPlayerView({ clipId }) {
    const [clipData, setClipData] = useState(null)
    const [isLoading, setIsLoading] = useState(Boolean(clipId))
    const [loadError, setLoadError] = useState(clipId ? '' : 'Invalid clip link.')
    const [isDownloading, setIsDownloading] = useState(false)
    const [downloadError, setDownloadError] = useState('')

    useEffect(() => {
        const previousTitle = document.title
        document.title = 'Watch Clip | Youtube Video Clipper'

        if (!clipId) {
            return () => {
                document.title = previousTitle
            }
        }

        let isCancelled = false

        getClipById(clipId)
            .then((data) => {
                if (!isCancelled) {
                    setClipData(data)
                }
            })
            .catch((err) => {
                if (!isCancelled) {
                    setLoadError(err?.message || 'This clip is unavailable or has expired.')
                }
            })
            .finally(() => {
                if (!isCancelled) {
                    setIsLoading(false)
                }
            })

        return () => {
            isCancelled = true
            document.title = previousTitle
        }
    }, [clipId])

    const resolvedVideoUrl = clipData?.clip
        ? resolve_media_url(clipData.clip, API_BASE_URL)
        : ''

    const handle_download = async () => {
        if (!clipData?.id || isDownloading) return
        setIsDownloading(true)
        setDownloadError('')
        try {
            const resolutionSuffix = clipData.resolution || 'video'
            await downloadClipBlob(
                clipData.id,
                'clip',
                `clip_${resolutionSuffix}_${Date.now()}.mp4`
            )
        } catch (err) {
            if (err instanceof ApiError && err.isRateLimited) {
                setDownloadError('Too many download requests. Please wait a moment and try again.')
            } else {
                setDownloadError(err?.message || 'Failed to download clip.')
            }
        } finally {
            setIsDownloading(false)
        }
    }

    if (isLoading) {
        return (
            <div aria-busy="true" className="w-full space-y-4">
                <div className="aspect-video w-full rounded-2xl border border-line bg-surface animate-pulse motion-reduce:animate-none" />
                <div className="flex justify-end">
                    <div className="h-11 w-36 rounded-xl border border-line bg-surface animate-pulse motion-reduce:animate-none" />
                </div>
            </div>
        )
    }

    if (loadError || !resolvedVideoUrl) {
        return (
            <div
                role="alert"
                className="w-full rounded-2xl border border-line bg-surface p-6 sm:p-8 text-center space-y-4"
            >
                <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-xl bg-danger-soft border border-danger-line text-danger-ink">
                    <WarningCircle size={22} weight="bold" aria-hidden="true" />
                </div>
                <div className="space-y-1.5">
                    <h2 className="text-lg font-semibold text-ink">Clip unavailable</h2>
                    <p className="text-sm text-ink-muted max-w-md mx-auto">
                        {loadError || 'This clip is unavailable or has expired.'}
                    </p>
                </div>
                <div className="pt-1">
                    <Link
                        to="/"
                        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-line bg-surface-muted hover:bg-surface-hover text-sm font-semibold text-ink transition-colors active:scale-[0.98] whitespace-nowrap"
                    >
                        <ArrowLeft size={16} weight="bold" aria-hidden="true" />
                        Create a new clip
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className="w-full space-y-4">
            <div className="w-full rounded-2xl overflow-hidden bg-zinc-950 border border-line shadow-xs">
                <video
                    src={resolvedVideoUrl}
                    controls
                    playsInline
                    preload="metadata"
                    aria-label="Shared video clip"
                    onError={() =>
                        setLoadError('Unable to play this video clip. It may have expired.')
                    }
                    className="w-full max-h-[72dvh] block bg-zinc-950 object-contain"
                />
            </div>

            <div className="flex flex-col items-end gap-2">
                <button
                    type="button"
                    disabled={isDownloading}
                    onClick={handle_download}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 text-sm font-semibold transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                    {isDownloading ? (
                        <>
                            <CircleNotch
                                size={17}
                                weight="bold"
                                aria-hidden="true"
                                className="animate-spin motion-reduce:animate-none"
                            />
                            Downloading...
                        </>
                    ) : (
                        <>
                            <DownloadSimple size={17} weight="bold" aria-hidden="true" />
                            Download
                        </>
                    )}
                </button>

                {downloadError && (
                    <p role="alert" className="text-xs font-medium text-danger-ink">
                        {downloadError}
                    </p>
                )}
            </div>
        </div>
    )
}

/**
 * Minimal standalone page for playing and downloading a clip from its shareable URL.
 */
function ClipPlayer() {
    const { clipId } = useParams()

    return (
        <div className="min-h-[100dvh] flex flex-col bg-canvas text-ink font-sans">
            <Header />

            <main className="flex-1 pt-24 pb-12 flex items-center">
                <div className="w-full max-w-3xl mx-auto px-4 sm:px-6">
                    <h1 className="sr-only">Shared Video Clip</h1>
                    <ClipPlayerView key={clipId || 'missing'} clipId={clipId} />
                </div>
            </main>
        </div>
    )
}

export default ClipPlayer
