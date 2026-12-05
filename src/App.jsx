import { useCallback, useEffect, useRef, useState } from 'react'
import { Maximize2, Minimize2, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import bubbleSoundSrc from './assets/Bubble.mp3'
import timeOverSoundSrc from './assets/TimeOver.mp3'
import './App.css'

const GAME_DURATION = 60
const POINTS_PER_HIT = 10
const HIGH_SCORE_KEY = 'highscore'

function generateHitNumber() {
  return Math.floor(Math.random() * 10)
}

function generateBubbles(count, guaranteedValue) {
  const safeCount = Math.max(12, count)
  const list = Array.from({ length: safeCount }, (_, idx) => ({
    id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    value: Math.floor(Math.random() * 10),
  }))

  if (!list.some((b) => b.value === guaranteedValue)) {
    const randomIndex = Math.floor(Math.random() * list.length)
    list[randomIndex].value = guaranteedValue
  }
  return list
}

function readStoredHighScore() {
  try {
    const parsed = Number(localStorage.getItem(HIGH_SCORE_KEY))
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
  } catch {
    return 0
  }
}

function computeGrid(width, height) {
  const isCompact = width <= 600
  const bubbleSize = isCompact ? 46 : 56
  const gap = isCompact ? 8 : 10
  const padX = isCompact ? 24 : 36
  const padY = isCompact ? 24 : 32

  const cols = Math.max(4, Math.floor((width - padX + gap) / (bubbleSize + gap)))
  const rows = Math.max(4, Math.floor((height - padY + gap) / (bubbleSize + gap)))

  return { cols, rows, count: cols * rows, bubbleSize, gap }
}

export default function App() {
  const [gameState, setGameState] = useState('idle') // 'idle' | 'playing' | 'gameover'
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useState(readStoredHighScore)
  const [isNewHighScore, setIsNewHighScore] = useState(false)
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION)
  const [hitNum, setHitNum] = useState(() => generateHitNumber())
  const [grid, setGrid] = useState(() =>
    typeof window !== 'undefined'
      ? computeGrid(window.innerWidth, window.innerHeight - 72)
      : { cols: 12, rows: 7, count: 84, bubbleSize: 56, gap: 10 },
  )
  const [bubbles, setBubbles] = useState(() => generateBubbles(grid.count, 0))
  const [muted, setMuted] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [endReason, setEndReason] = useState(null) // 'timeover' | 'wrong' | null
  const [wrongDetails, setWrongDetails] = useState(null)

  const arenaRef = useRef(null)
  const mutedRef = useRef(muted)
  mutedRef.current = muted
  const hitNumRef = useRef(hitNum)
  hitNumRef.current = hitNum

  const bubbleAudioRef = useRef(null)
  const timeOverAudioRef = useRef(null)

  useEffect(() => {
    const bubbleAudio = new Audio(bubbleSoundSrc)
    bubbleAudio.preload = 'auto'
    bubbleAudioRef.current = bubbleAudio

    const timeOverAudio = new Audio(timeOverSoundSrc)
    timeOverAudio.preload = 'auto'
    timeOverAudioRef.current = timeOverAudio
  }, [])

  // Fit bubble grid dynamically to full available screen space
  useEffect(() => {
    const el = arenaRef.current
    if (!el) return

    const updateSize = () => {
      const rect = el.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const nextGrid = computeGrid(rect.width, rect.height)
      setGrid((prev) => {
        if (prev.cols === nextGrid.cols && prev.rows === nextGrid.rows) return prev
        setBubbles(generateBubbles(nextGrid.count, hitNumRef.current))
        return nextGrid
      })
    }

    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Sync fullscreen state when changed via Esc or browser UI
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [])

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      // Ignore if browser blocks fullscreen
    }
  }

  const playBubbleSound = useCallback(() => {
    if (mutedRef.current) return
    const source = bubbleAudioRef.current
    const clip = source ? source.cloneNode() : new Audio(bubbleSoundSrc)
    clip.volume = 0.85
    clip.play().catch(() => {})
  }, [])

  const playTimeOverSound = useCallback(() => {
    if (mutedRef.current) return
    const source = timeOverAudioRef.current
    const clip = source ? source.cloneNode() : new Audio(timeOverSoundSrc)
    clip.volume = 0.9
    clip.play().catch(() => {})
  }, [])

  const finalizeGame = useCallback(
    (reason, details = null) => {
      setEndReason(reason)
      setWrongDetails(details)
      setGameState('gameover')

      if (reason === 'timeover') {
        playTimeOverSound()
      }

      setHighScore((prevHigh) => {
        if (score > prevHigh) {
          setIsNewHighScore(true)
          try {
            localStorage.setItem(HIGH_SCORE_KEY, String(score))
          } catch {
            // Ignore storage errors
          }
          return score
        }
        setIsNewHighScore(false)
        return prevHigh
      })
    },
    [playTimeOverSound, score],
  )

  const startGame = useCallback(() => {
    const nextHit = generateHitNumber()
    setScore(0)
    setTimeLeft(GAME_DURATION)
    setHitNum(nextHit)
    setBubbles(generateBubbles(grid.count, nextHit))
    setEndReason(null)
    setWrongDetails(null)
    setIsNewHighScore(false)
    setGameState('playing')
  }, [grid.count])

  useEffect(() => {
    if (gameState !== 'playing') return

    const timerId = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerId)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timerId)
  }, [gameState])

  useEffect(() => {
    if (gameState === 'playing' && timeLeft === 0) {
      finalizeGame('timeover')
    }
  }, [gameState, timeLeft, finalizeGame])

  const handleBubbleClick = (value) => {
    if (gameState !== 'playing') return

    playBubbleSound()

    if (value === hitNum) {
      const nextHit = generateHitNumber()
      setScore((prev) => prev + POINTS_PER_HIT)
      setHitNum(nextHit)
      setBubbles(generateBubbles(grid.count, nextHit))
    } else {
      finalizeGame('wrong', { clicked: value, expected: hitNum })
    }
  }

  return (
    <div className="game-screen">
      <header className="top-bar">
        <div className="hud-group">
          <div className="hud-item">
            <span className="hud-label">HIT</span>
            <span className="hud-value hud-hit">{gameState === 'idle' ? '-' : hitNum}</span>
          </div>

          <div className="hud-item">
            <span className="hud-label">SCORE</span>
            <span className="hud-value">{score}</span>
          </div>

          <div className="hud-item">
            <span className="hud-label">TIME</span>
            <span className={`hud-value ${timeLeft <= 10 && gameState === 'playing' ? 'time-low' : ''}`}>
              {timeLeft}s
            </span>
          </div>

          <div className="hud-item">
            <span className="hud-label">BEST</span>
            <span className="hud-value">{highScore}</span>
          </div>
        </div>

        <div className="controls-group">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setMuted((prev) => !prev)}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            title={muted ? 'Unmute sound' : 'Mute sound'}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
        </div>
      </header>

      <main className="arena" ref={arenaRef}>
        <div
          className="bubble-grid"
          style={{
            gridTemplateColumns: `repeat(${grid.cols}, ${grid.bubbleSize}px)`,
            gap: `${grid.gap}px`,
          }}
        >
          {bubbles.map((bubble) => (
            <button
              key={bubble.id}
              type="button"
              className="bubble"
              style={{ width: grid.bubbleSize, height: grid.bubbleSize }}
              onClick={() => handleBubbleClick(bubble.value)}
              disabled={gameState !== 'playing'}
              aria-label={`Bubble ${bubble.value}`}
            >
              {bubble.value}
            </button>
          ))}
        </div>

        {gameState !== 'playing' && (
          <div className="overlay" role="dialog" aria-modal="true">
            {gameState === 'idle' ? (
              <div className="modal">
                <h1>Bubble Game</h1>
                <p>Tap the bubble matching the HIT number before time runs out.</p>
                <div className="modal-score">
                  High Score: <strong>{highScore}</strong>
                </div>
                <button type="button" className="action-btn" onClick={startGame}>
                  <Play size={18} fill="currentColor" />
                  <span>PLAY</span>
                </button>
              </div>
            ) : (
              <div className="modal">
                <h1>Game Over</h1>
                <p>
                  {endReason === 'wrong' && wrongDetails
                    ? `Wrong bubble! Tapped ${wrongDetails.clicked} instead of ${wrongDetails.expected}.`
                    : "Time's up!"}
                </p>
                {isNewHighScore && <span className="new-best">New High Score!</span>}
                <div className="modal-stats">
                  <div>
                    Score: <strong>{score}</strong>
                  </div>
                  <div>
                    Best: <strong>{highScore}</strong>
                  </div>
                </div>
                <button type="button" className="action-btn" onClick={startGame}>
                  <RotateCcw size={18} />
                  <span>PLAY AGAIN</span>
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
