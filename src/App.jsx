import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import Recommendation from './components/Recommendation.jsx'

// 무거운 three.js Scene은 지연 로딩 → UI 셸이 먼저 그려지고 3D는 뒤이어 로드
const Scene = lazy(() => import('./components/Scene.jsx'))
import { useClickCounter } from './hooks/useClickCounter.js'
import { shareClicks } from './share.js'
import {
  play,
  playUp,
  unlockAudio,
  setProfile,
  getProfile,
  SOUND_PROFILES,
} from './audio/clickSound.js'

// 추천 모달을 띄울 클릭수 마일스톤
const RECO_MILESTONE = 200
// 세션당 모달 1회 제한 플래그
const RECO_SESSION_KEY = 'switch-clicker-reco-shown'

export default function App() {
  const { count, increment } = useClickCounter()
  const [bump, setBump] = useState(false)
  const [tab, setTab] = useState(1)
  const [sound, setSound] = useState(getProfile())
  const [soundOpen, setSoundOpen] = useState(false)
  const [locked, setLocked] = useState(false)
  const [recoOpen, setRecoOpen] = useState(false)
  const [toast, setToast] = useState('')
  const bumpTimer = useRef(null)
  const toastTimer = useRef(null)

  // 세션당 1회만 추천 모달을 띄운다 (sessionStorage 플래그).
  const openRecoOnce = useCallback(() => {
    try {
      if (sessionStorage.getItem(RECO_SESSION_KEY)) return
      sessionStorage.setItem(RECO_SESSION_KEY, '1')
    } catch {
      /* sessionStorage 불가(시크릿 등) — 그래도 1회는 노출 */
    }
    setRecoOpen(true)
  }, [])

  const currentSoundLabel =
    SOUND_PROFILES.find((p) => p.id === sound)?.label ?? ''

  // 사운드 선택: 활성 프로필 변경 후 고른 소리를 바로 미리듣기, 패널 접기
  const handleSelectSound = useCallback((id) => {
    unlockAudio()
    setProfile(id)
    setSound(id)
    setSoundOpen(false)
    play()
  }, [])

  // 첫 사용자 제스처에서 오디오 컨텍스트 잠금 해제 (모바일 자동재생 정책)
  useEffect(() => {
    const unlock = () => unlockAudio()
    window.addEventListener('pointerdown', unlock, { once: true })
    return () => window.removeEventListener('pointerdown', unlock)
  }, [])

  const handlePress = useCallback(() => {
    play()
    increment()
    if (navigator.vibrate) navigator.vibrate(10)
    // 카운터 bump 애니메이션 재시작
    setBump(false)
    requestAnimationFrame(() => setBump(true))
    clearTimeout(bumpTimer.current)
    bumpTimer.current = setTimeout(() => setBump(false), 180)
  }, [increment])

  const handleRelease = useCallback(() => {
    playUp()
  }, [])

  const handleShare = useCallback(async () => {
    const copied = await shareClicks(count)
    setRecoOpen(true) // 공유는 세션 제한 없이 항상 모달 노출
    if (copied) {
      setToast('클립보드에 링크가 복사되었습니다')
      clearTimeout(toastTimer.current)
      toastTimer.current = setTimeout(() => setToast(''), 2000)
    }
  }, [count])

  // 클릭수 마일스톤 도달 시 추천 모달 1회 노출
  useEffect(() => {
    if (count >= RECO_MILESTONE) openRecoOnce()
  }, [count, openRecoOnce])

  return (
    <div className="app">
      <header className="title">
        <h1>클릭 클릭</h1>
        <p>키캡을 눌러보세요 · 드래그하면 회전,</p>
        <p>소리가 안난다면 새로고침 해주세요!</p>
      </header>

      <nav className="tabs">
        <button
          className={`tab${tab === 1 ? ' active' : ''}`}
          onClick={() => setTab(1)}
        >
          클리커 1개
        </button>
        <button
          className={`tab${tab === 2 ? ' active' : ''}`}
          onClick={() => setTab(2)}
        >
          클리커 4개
        </button>
      </nav>

      <div className="sound-picker">
        <button
          className={`tab sound-toggle${soundOpen ? ' active' : ''}`}
          onClick={() => setSoundOpen((v) => !v)}
        >
          소리: {currentSoundLabel} {soundOpen ? '▴' : '▾'}
        </button>

        {soundOpen && (
          <div className="sound-panel">
            {SOUND_PROFILES.map(({ id, label }) => (
              <button
                key={id}
                className={`tab${sound === id ? ' active' : ''}`}
                onClick={() => handleSelectSound(id)}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <div className="reco-line">
          <Recommendation profileId={sound} variant="chip" />
          <span className="reco-disclosure">쿠팡 파트너스 · 수수료를 제공받습니다</span>
        </div>
      </div>

      <div className="canvas-wrap">
        <Suspense fallback={<div className="loader">로딩 중…</div>}>
          <Scene
            tab={tab}
            locked={locked}
            onPress={handlePress}
            onRelease={handleRelease}
          />
        </Suspense>
      </div>

      <div className="counter">
        <div className={`count${bump ? ' bump' : ''}`}>
          {count.toLocaleString()}
        </div>
        <div className="label">Clicks</div>
      </div>

      <button
        className={`lock-btn${locked ? ' active' : ''}`}
        onClick={() => setLocked((v) => !v)}
      >
        회전잠금
      </button>

      <button className="share-btn" onClick={handleShare}>
        공유하기
      </button>

      {recoOpen && (
        <Recommendation
          profileId={sound}
          variant="card"
          onDismiss={() => setRecoOpen(false)}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
