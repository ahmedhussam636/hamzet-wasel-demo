import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  Captions, Pause, Play, RotateCcw, RotateCw, Volume2, VolumeX,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const VideoPlayerContext = createContext(null)

function useVideoPlayer() {
  const ctx = useContext(VideoPlayerContext)
  if (!ctx) throw new Error('VideoPlayer parts must be used inside <VideoPlayer>')
  return ctx
}

function formatClock(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '--:--'
  const total = Math.floor(seconds)
  const hrs = Math.floor(total / 3600)
  const mins = Math.floor((total % 3600) / 60)
  const secs = total % 60
  const mm = hrs > 0 ? String(mins).padStart(2, '0') : String(mins)
  const ss = String(secs).padStart(2, '0')
  return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`
}

function getFirstCaptionTrack(video) {
  if (!video?.textTracks) return null
  for (let i = 0; i < video.textTracks.length; i += 1) {
    const t = video.textTracks[i]
    if (t.kind === 'captions' || t.kind === 'subtitles') return t
  }
  return null
}

function VideoPlayer({ className, children, onKeyDown, ...props }) {
  const [videoEl, setVideoEl] = useState(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(NaN)
  const [volume, setVolumeState] = useState(1)
  const [muted, setMuted] = useState(false)
  const [hasCaptions, setHasCaptions] = useState(false)
  const [captionsOn, setCaptionsOn] = useState(false)

  useEffect(() => {
    if (!videoEl) return undefined
    const sync = () => {
      setPlaying(!videoEl.paused && !videoEl.ended)
      setCurrentTime(videoEl.currentTime || 0)
      setDuration(Number.isFinite(videoEl.duration) ? videoEl.duration : NaN)
      setVolumeState(videoEl.volume)
      setMuted(videoEl.muted || videoEl.volume === 0)
      const track = getFirstCaptionTrack(videoEl)
      setHasCaptions(!!track)
      setCaptionsOn(track?.mode === 'showing')
    }

    sync()
    const events = ['play', 'pause', 'ended', 'timeupdate', 'loadedmetadata', 'durationchange', 'volumechange']
    events.forEach(ev => videoEl.addEventListener(ev, sync))
    videoEl.textTracks?.addEventListener?.('change', sync)
    return () => {
      events.forEach(ev => videoEl.removeEventListener(ev, sync))
      videoEl.textTracks?.removeEventListener?.('change', sync)
    }
  }, [videoEl])

  const togglePlay = useCallback(() => {
    if (!videoEl) return
    if (videoEl.paused || videoEl.ended) videoEl.play().catch(() => {})
    else videoEl.pause()
  }, [videoEl])

  const seekTo = useCallback(sec => {
    if (!videoEl || !Number.isFinite(videoEl.duration)) return
    videoEl.currentTime = Math.max(0, Math.min(videoEl.duration, sec))
  }, [videoEl])

  const seekBy = useCallback(delta => {
    if (!videoEl || !Number.isFinite(videoEl.duration)) return
    seekTo((videoEl.currentTime || 0) + delta)
  }, [videoEl, seekTo])

  const setVolume = useCallback(val => {
    if (!videoEl) return
    const next = Math.max(0, Math.min(1, val))
    videoEl.volume = next
    videoEl.muted = next === 0
  }, [videoEl])

  const toggleMute = useCallback(() => {
    if (!videoEl) return
    if (videoEl.muted || videoEl.volume === 0) {
      videoEl.muted = false
      if (videoEl.volume === 0) videoEl.volume = 0.5
    } else {
      videoEl.muted = true
    }
  }, [videoEl])

  const toggleCaptions = useCallback(() => {
    const track = getFirstCaptionTrack(videoEl)
    if (!track) return
    track.mode = track.mode === 'showing' ? 'hidden' : 'showing'
    setCaptionsOn(track.mode === 'showing')
  }, [videoEl])

  const handleKeyDown = e => {
    onKeyDown?.(e)
    if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey) return
    const tag = e.target?.tagName
    const isRange = tag === 'INPUT' && e.target?.type === 'range'
    const isButton = tag === 'BUTTON'
    const key = e.key

    if (key === ' ' && !isButton && !isRange) {
      e.preventDefault()
      togglePlay()
    } else if (key === 'k' || key === 'K') {
      e.preventDefault()
      togglePlay()
    } else if (key === 'ArrowLeft' && !isRange) {
      e.preventDefault()
      seekBy(-5)
    } else if (key === 'ArrowRight' && !isRange) {
      e.preventDefault()
      seekBy(5)
    } else if (key === 'j' || key === 'J') {
      e.preventDefault()
      seekBy(-10)
    } else if (key === 'l' || key === 'L') {
      e.preventDefault()
      seekBy(10)
    } else if (key === 'ArrowUp' && !isRange) {
      e.preventDefault()
      setVolume((videoEl?.volume ?? volume) + 0.05)
    } else if (key === 'ArrowDown' && !isRange) {
      e.preventDefault()
      setVolume((videoEl?.volume ?? volume) - 0.05)
    } else if (key === 'm' || key === 'M') {
      e.preventDefault()
      toggleMute()
    } else if (key === 'c' || key === 'C') {
      e.preventDefault()
      toggleCaptions()
    } else if (key === 'Home' && !isRange) {
      e.preventDefault()
      seekTo(0)
    } else if (key === 'End' && !isRange && Number.isFinite(duration)) {
      e.preventDefault()
      seekTo(duration)
    }
  }

  const value = useMemo(() => ({
    videoEl,
    setVideoEl,
    playing,
    currentTime,
    duration,
    volume,
    muted,
    hasCaptions,
    captionsOn,
    togglePlay,
    seekTo,
    seekBy,
    setVolume,
    toggleMute,
    toggleCaptions,
  }), [
    videoEl, playing, currentTime, duration, volume, muted, hasCaptions, captionsOn,
    togglePlay, seekTo, seekBy, setVolume, toggleMute, toggleCaptions,
  ])

  return (
    <VideoPlayerContext.Provider value={value}>
      <div
        data-slot='video-player'
        data-state={playing ? 'playing' : 'paused'}
        onKeyDown={handleKeyDown}
        className={cn(
          'group/video relative overflow-hidden rounded-xl border border-ink/14 bg-[#172B2C] text-ink',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </VideoPlayerContext.Provider>
  )
}

function VideoPlayerContent({ className, preload = 'metadata', onClick, ref, ...props }) {
  const { setVideoEl, togglePlay } = useVideoPlayer()
  const localRef = useRef(null)

  const assignRef = node => {
    localRef.current = node
    setVideoEl(node)
    if (typeof ref === 'function') ref(node)
    else if (ref) ref.current = node
  }

  return (
    <video
      ref={assignRef}
      data-slot='video-player-content'
      preload={preload}
      playsInline
      tabIndex={0}
      onClick={e => {
        onClick?.(e)
        if (!e.defaultPrevented) togglePlay()
      }}
      className={cn('block max-h-[460px] w-full cursor-pointer bg-black object-contain outline-none', className)}
      {...props}
    />
  )
}

function VideoPlayerControlBar({ className, ...props }) {
  return (
    <div
      data-slot='video-player-control-bar'
      role='group'
      aria-label='عناصر التحكم في الفيديو'
      dir='ltr'
      className={cn(
        'flex items-center gap-1.5 border-t border-ink/10 bg-surface px-2.5 py-2 text-ink',
        className,
      )}
      {...props}
    />
  )
}

function VideoPlayerPlayButton({ className, variant = 'ghost', size = 'icon-sm', ...props }) {
  const { playing, togglePlay } = useVideoPlayer()
  return (
    <Button
      type='button'
      data-slot='video-player-play-button'
      variant={variant}
      size={size}
      aria-label={playing ? 'إيقاف مؤقت' : 'تشغيل'}
      onClick={togglePlay}
      className={cn('shrink-0', className)}
      {...props}
    >
      {playing ? <Pause className='size-4' aria-hidden='true' /> : <Play className='size-4' aria-hidden='true' />}
    </Button>
  )
}

function VideoPlayerSeekBackwardButton({ seekOffset = 10, className, variant = 'ghost', size = 'icon-sm', ...props }) {
  const { seekBy } = useVideoPlayer()
  return (
    <Button
      type='button'
      data-slot='video-player-seek-backward-button'
      variant={variant}
      size={size}
      aria-label={`رجوع ${seekOffset} ثوانٍ`}
      onClick={() => seekBy(-seekOffset)}
      className={cn('shrink-0', className)}
      {...props}
    >
      <RotateCcw className='size-4' aria-hidden='true' />
    </Button>
  )
}

function VideoPlayerSeekForwardButton({ seekOffset = 10, className, variant = 'ghost', size = 'icon-sm', ...props }) {
  const { seekBy } = useVideoPlayer()
  return (
    <Button
      type='button'
      data-slot='video-player-seek-forward-button'
      variant={variant}
      size={size}
      aria-label={`تقديم ${seekOffset} ثوانٍ`}
      onClick={() => seekBy(seekOffset)}
      className={cn('shrink-0', className)}
      {...props}
    >
      <RotateCw className='size-4' aria-hidden='true' />
    </Button>
  )
}

function VideoPlayerTimeRange({ className, ...props }) {
  const { currentTime, duration, seekTo } = useVideoPlayer()
  const max = Number.isFinite(duration) && duration > 0 ? duration : 0
  const pct = max > 0 ? Math.min(100, (currentTime / max) * 100) : 0

  return (
    <div
      data-slot='video-player-time-range'
      dir='ltr'
      className={cn('flex min-w-0 flex-1 items-center px-1', className)}
      {...props}
    >
      <input
        type='range'
        min={0}
        max={max || 100}
        step={0.1}
        value={max > 0 ? currentTime : 0}
        disabled={max === 0}
        aria-label='شريط التقدم'
        aria-valuetext={max > 0 ? `${formatClock(currentTime)} من ${formatClock(duration)}` : '--:--'}
        onChange={e => seekTo(Number(e.target.value))}
        style={{
          background: `linear-gradient(to right, var(--hw-brand) ${pct}%, color-mix(in oklab, var(--hw-ink) 16%, transparent) ${pct}%)`,
        }}
        className='h-1.5 w-full cursor-pointer appearance-none rounded-full accent-brand outline-none disabled:cursor-default disabled:opacity-50'
      />
    </div>
  )
}

function VideoPlayerTimeDisplay({ showDuration = false, remaining = false, className, ...props }) {
  const { currentTime, duration } = useVideoPlayer()
  const left = Number.isFinite(duration) ? Math.max(0, duration - currentTime) : NaN
  const text = remaining
    ? `-${formatClock(left)}`
    : showDuration
      ? `${formatClock(currentTime)} / ${formatClock(duration)}`
      : formatClock(currentTime)

  return (
    <span
      data-slot='video-player-time-display'
      dir='ltr'
      className={cn('shrink-0 px-1 text-[12px] font-medium text-ink-muted tabular-nums select-none', className)}
      {...props}
    >
      {text}
    </span>
  )
}

function VideoPlayerMuteButton({ className, variant = 'ghost', size = 'icon-sm', ...props }) {
  const { muted, toggleMute } = useVideoPlayer()
  return (
    <Button
      type='button'
      data-slot='video-player-mute-button'
      variant={variant}
      size={size}
      aria-label={muted ? 'إلغاء كتم الصوت' : 'كتم الصوت'}
      onClick={toggleMute}
      className={cn('shrink-0', className)}
      {...props}
    >
      {muted ? <VolumeX className='size-4' aria-hidden='true' /> : <Volume2 className='size-4' aria-hidden='true' />}
    </Button>
  )
}

function VideoPlayerVolumeRange({ className, ...props }) {
  const { volume, muted, setVolume } = useVideoPlayer()
  const displayVol = muted ? 0 : volume
  const pct = Math.round(displayVol * 100)

  return (
    <div
      data-slot='video-player-volume-range'
      dir='ltr'
      className={cn('hidden w-20 shrink-0 items-center sm:flex', className)}
      {...props}
    >
      <input
        type='range'
        min={0}
        max={1}
        step={0.05}
        value={displayVol}
        aria-label='مستوى الصوت'
        aria-valuetext={`${pct}%`}
        onChange={e => setVolume(Number(e.target.value))}
        style={{
          background: `linear-gradient(to right, var(--hw-brand) ${pct}%, color-mix(in oklab, var(--hw-ink) 16%, transparent) ${pct}%)`,
        }}
        className='h-1.5 w-full cursor-pointer appearance-none rounded-full accent-brand outline-none'
      />
    </div>
  )
}

function VideoPlayerCaptionsButton({ className, variant = 'ghost', size = 'icon-sm', ...props }) {
  const { hasCaptions, captionsOn, toggleCaptions } = useVideoPlayer()
  return (
    <Button
      type='button'
      data-slot='video-player-captions-button'
      variant={variant}
      size={size}
      aria-pressed={captionsOn}
      aria-disabled={!hasCaptions || undefined}
      disabled={!hasCaptions}
      aria-label={captionsOn ? 'إخفاء الترجمة النصية' : 'إظهار الترجمة النصية'}
      onClick={toggleCaptions}
      className={cn('shrink-0', captionsOn && 'bg-mint text-brand', className)}
      {...props}
    >
      <Captions className='size-4' aria-hidden='true' />
    </Button>
  )
}

export {
  VideoPlayer,
  VideoPlayerContent,
  VideoPlayerControlBar,
  VideoPlayerPlayButton,
  VideoPlayerSeekBackwardButton,
  VideoPlayerSeekForwardButton,
  VideoPlayerTimeRange,
  VideoPlayerTimeDisplay,
  VideoPlayerMuteButton,
  VideoPlayerVolumeRange,
  VideoPlayerCaptionsButton,
}
