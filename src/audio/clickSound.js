// 기계식 키보드(클릭축/Blue) "딸깍" 소리를 Web Audio API로 합성.
// 외부 음원 파일 없이 누를 때마다 약간씩 다른 클릭음을 생성한다.
// 추후 실제 .wav 음원으로 교체하고 싶다면 play()/playUp()의 시그니처만 유지하면 된다.

let ctx = null
let noiseBuffer = null
let sessionUnlocked = false

function getContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    ctx = new AC()
  }
  return ctx
}

// iOS는 Web Audio 출력이 하드웨어 무음 스위치를 따라 음소거된다.
// audio session을 'playback'으로 올려야 무음 모드에서도 소리가 난다.
// 짧은 무음 루프(HTMLAudioElement)를 한 번 재생해 구형 iOS(Safari < 16.4)에서도
// 미디어 세션 카테고리로 승격시킨다.
const SILENT_LOOP =
  'data:audio/mp3;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//tQxAADB8AhSmxhIIEVCSiJrDCQBTcu3UrAIwUdkRgQbFAZC1CQEwTJ9mjRvBA4UOLD8nKVOWfh+UlK3z/177OXrfOdKl7pyn3Xf//WreyTEFNRTMuOTkuNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV'

let silentAudio = null

function playSilentLoop() {
  if (silentAudio) return
  try {
    silentAudio = new Audio(SILENT_LOOP)
    silentAudio.loop = true
    silentAudio.volume = 0
    silentAudio.play().catch(() => {})
  } catch {
    /* 폴백 실패는 무시 — 최신 iOS는 audioSession API로 처리됨 */
  }
}

// 짧은 화이트노이즈 버퍼(클릭의 "치직" 트랜지언트용)를 한 번만 만들어 재사용.
function getNoiseBuffer(context) {
  if (noiseBuffer) return noiseBuffer
  const length = Math.floor(context.sampleRate * 0.05) // 50ms
  const buffer = context.createBuffer(1, length, context.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1
  }
  noiseBuffer = buffer
  return buffer
}

// 모바일 자동재생 정책 + iOS 무음 스위치 대응: 첫 사용자 제스처에서 호출.
export function unlockAudio() {
  const context = getContext()
  if (context.state === 'suspended') {
    context.resume().catch(() => {})
  }
  if (sessionUnlocked) return
  sessionUnlocked = true
  // 최신 iOS(Safari 16.4+): 표준 API로 무음 스위치 무시
  if (navigator.audioSession) {
    try {
      navigator.audioSession.type = 'playback'
    } catch {
      /* 일부 환경에서 setter가 막혀 있을 수 있음 — 폴백으로 커버 */
    }
  }
  // 구형 iOS 폴백: 무음 루프 재생으로 미디어 세션 승격
  playSilentLoop()
}

const rand = (min, max) => min + Math.random() * (max - min)

// 하나의 클릭 트랜지언트(노이즈 버스트 + 톤 틱 + 저역 thock)를 합성.
// 선택적 옵션: lowpass(전체를 묶는 저역통과, 먹먹/무소음용),
//   noiseFreq(노이즈 밴드 중심 override).
function clickTransient(context, when, opts) {
  const {
    tickFreq,
    tickGain,
    noiseGain,
    thockFreq,
    thockGain,
    dur,
    lowpass,
    noiseFreq,
  } = opts

  // lowpass가 있으면 클릭 전체를 묶는 버스(게인→lowpass→destination)를 거친다.
  let out = context.destination
  if (lowpass) {
    const bus = context.createGain()
    const lp = context.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = lowpass
    lp.Q.value = 0.7
    bus.connect(lp).connect(context.destination)
    out = bus
  }

  // 1) 밴드패스 통과된 노이즈 버스트 — 플라스틱 마찰의 "치"
  if (noiseGain > 0) {
    const noise = context.createBufferSource()
    noise.buffer = getNoiseBuffer(context)
    const bp = context.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = noiseFreq ?? rand(2600, 3600)
    bp.Q.value = 0.9
    const noiseEnv = context.createGain()
    noiseEnv.gain.setValueAtTime(0, when)
    noiseEnv.gain.linearRampToValueAtTime(noiseGain, when + 0.001)
    noiseEnv.gain.exponentialRampToValueAtTime(0.0001, when + dur)
    noise.connect(bp).connect(noiseEnv).connect(out)
    noise.start(when)
    noise.stop(when + dur + 0.02)
  }

  // 2) 고주파 톤 틱 — 또렷한 "딱"
  if (tickGain > 0) {
    const tick = context.createOscillator()
    tick.type = 'triangle'
    tick.frequency.setValueAtTime(tickFreq, when)
    tick.frequency.exponentialRampToValueAtTime(tickFreq * 0.6, when + dur)
    const tickEnv = context.createGain()
    tickEnv.gain.setValueAtTime(0, when)
    tickEnv.gain.linearRampToValueAtTime(tickGain, when + 0.001)
    tickEnv.gain.exponentialRampToValueAtTime(0.0001, when + dur * 0.8)
    tick.connect(tickEnv).connect(out)
    tick.start(when)
    tick.stop(when + dur + 0.02)
  }

  // 3) 저역 thock — 바닥 치는 묵직함
  if (thockGain > 0) {
    const thock = context.createOscillator()
    thock.type = 'sine'
    thock.frequency.setValueAtTime(thockFreq, when)
    thock.frequency.exponentialRampToValueAtTime(thockFreq * 0.7, when + 0.03)
    const thockEnv = context.createGain()
    thockEnv.gain.setValueAtTime(0, when)
    thockEnv.gain.linearRampToValueAtTime(thockGain, when + 0.002)
    thockEnv.gain.exponentialRampToValueAtTime(0.0001, when + 0.04)
    thock.connect(thockEnv).connect(out)
    thock.start(when)
    thock.stop(when + 0.06)
  }
}

// ===== 사운드 프로필 =====
// 각 프로필은 down(누름)/up(뗌) 트랜지언트 옵션을 가진다.
// freq 계열 값에는 play/playUp에서 피치 미세 변조 v가 곱해진다.
const PROFILES = {
  // 파란 클릭축 — 또렷한 "딸깍" (기존 기본음)
  clicky: {
    label: '클릭축',
    down: { tickFreq: 2700, tickGain: 0.32, noiseGain: 0.16, thockFreq: 220, thockGain: 0.22, dur: 0.022 },
    up: { tickFreq: 3400, tickGain: 0.18, noiseGain: 0.1, thockFreq: 300, thockGain: 0, dur: 0.016 },
  },
  // 리니어(적축) — 틱 없이 부드러운 바텀아웃
  linear: {
    label: '리니어',
    down: { tickFreq: 1200, tickGain: 0, noiseGain: 0.08, thockFreq: 180, thockGain: 0.28, dur: 0.02, lowpass: 3500 },
    up: { tickFreq: 1400, tickGain: 0, noiseGain: 0.05, thockFreq: 240, thockGain: 0.12, dur: 0.014, lowpass: 3500 },
  },
  // 택타일(갈축) — 부드러운 범프 + 가벼운 틱
  tactile: {
    label: '택타일',
    down: { tickFreq: 2000, tickGain: 0.18, noiseGain: 0.12, thockFreq: 200, thockGain: 0.24, dur: 0.02, lowpass: 5000 },
    up: { tickFreq: 2600, tickGain: 0.1, noiseGain: 0.07, thockFreq: 280, thockGain: 0.08, dur: 0.014, lowpass: 5000 },
  },
  // 빈티지 — 따뜻하고 먹먹한 저역
  vintage: {
    label: '빈티지',
    down: { tickFreq: 1600, tickGain: 0.16, noiseGain: 0.1, thockFreq: 160, thockGain: 0.3, dur: 0.026, lowpass: 2200 },
    up: { tickFreq: 2000, tickGain: 0.08, noiseGain: 0.06, thockFreq: 220, thockGain: 0.12, dur: 0.018, lowpass: 2200 },
  },
  // 노트북(시저/멤브레인) — 짧고 가볍고 높은 플라스틱
  laptop: {
    label: '노트북',
    down: { tickFreq: 3600, tickGain: 0.22, noiseGain: 0.12, thockFreq: 320, thockGain: 0.08, dur: 0.012, noiseFreq: 4500 },
    up: { tickFreq: 4200, tickGain: 0.12, noiseGain: 0.07, thockFreq: 380, thockGain: 0, dur: 0.009, noiseFreq: 4500 },
  },
  // 알루미늄 바디 — 단단하고 타이트한 클랙(금속 울림 없이 밀도 높게)
  aluminum: {
    label: '알루미늄',
    down: { tickFreq: 2400, tickGain: 0.3, noiseGain: 0.14, thockFreq: 300, thockGain: 0.2, dur: 0.018, noiseFreq: 3200, lowpass: 6500 },
    up: { tickFreq: 2900, tickGain: 0.16, noiseGain: 0.08, thockFreq: 360, thockGain: 0.08, dur: 0.013, noiseFreq: 3200, lowpass: 6500 },
  },
  // 쫀득쫀득(크리미) — 깊고 말랑한 풀 thock, 틱 거의 없음
  creamy: {
    label: '쫀득쫀득',
    down: { tickFreq: 1400, tickGain: 0.05, noiseGain: 0.06, thockFreq: 150, thockGain: 0.34, dur: 0.024, lowpass: 2600 },
    up: { tickFreq: 1700, tickGain: 0.03, noiseGain: 0.04, thockFreq: 210, thockGain: 0.14, dur: 0.016, lowpass: 2600 },
  },
  // 무소음 — 매우 작고 먹먹하게 댐핑
  silent: {
    label: '무소음',
    down: { tickFreq: 1200, tickGain: 0, noiseGain: 0.03, thockFreq: 140, thockGain: 0.1, dur: 0.018, lowpass: 1800 },
    up: { tickFreq: 1400, tickGain: 0, noiseGain: 0.02, thockFreq: 190, thockGain: 0.05, dur: 0.012, lowpass: 1800 },
  },
}

// UI 렌더용 목록 (선언 순서 유지)
export const SOUND_PROFILES = Object.entries(PROFILES).map(([id, p]) => ({
  id,
  label: p.label,
}))

let currentProfileId = 'clicky'

export function setProfile(id) {
  if (PROFILES[id]) currentProfileId = id
}

export function getProfile() {
  return currentProfileId
}

// freq 계열 값에만 피치 변조 v를 곱한 opts 반환 (gain/dur/필터는 그대로)
function withPitch(opts, v) {
  const out = { ...opts, tickFreq: opts.tickFreq * v, thockFreq: opts.thockFreq * v }
  if (opts.noiseFreq) out.noiseFreq = opts.noiseFreq * v
  return out
}

// 누를 때(down) 소리.
export function play() {
  const context = getContext()
  if (context.state === 'suspended') context.resume().catch(() => {})
  const v = rand(0.94, 1.06) // 피치 미세 변조
  clickTransient(context, context.currentTime, withPitch(PROFILES[currentProfileId].down, v))
}

// 뗄 때(up) 소리 — 더 가볍고 짧게(릴리스 클릭).
export function playUp() {
  const context = getContext()
  if (context.state === 'suspended') context.resume().catch(() => {})
  const v = rand(0.96, 1.08)
  clickTransient(context, context.currentTime, withPitch(PROFILES[currentProfileId].up, v))
}
