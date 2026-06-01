import { useCallback, useEffect, useRef, useState } from 'react'

const STORAGE_KEY = 'switch-clicker-count'

function loadInitial() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const n = raw == null ? 0 : parseInt(raw, 10)
    return Number.isFinite(n) && n >= 0 ? n : 0
  } catch {
    return 0
  }
}

// localStorage에 영속되는 클릭 카운터.
export function useClickCounter() {
  const [count, setCount] = useState(loadInitial)

  // 잦은 클릭에 매번 동기 write 하지 않도록 디바운스 저장.
  const pending = useRef(count)
  const timer = useRef(null)

  const increment = useCallback(() => {
    setCount((c) => {
      const next = c + 1
      pending.current = next
      return next
    })
    if (timer.current == null) {
      timer.current = setTimeout(() => {
        timer.current = null
        try {
          localStorage.setItem(STORAGE_KEY, String(pending.current))
        } catch {
          /* 저장 실패는 무시 (시크릿 모드 등) */
        }
      }, 250)
    }
  }, [])

  // 페이지 이탈 시 마지막 값 보장 저장.
  useEffect(() => {
    const flush = () => {
      try {
        localStorage.setItem(STORAGE_KEY, String(pending.current))
      } catch {
        /* 무시 */
      }
    }
    window.addEventListener('pagehide', flush)
    return () => {
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [])

  return { count, increment }
}
