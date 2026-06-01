// 현재 3D 키캡 화면을 캡처하고 클릭수를 합성해 공유(또는 다운로드)한다.

// 캔버스를 PNG Blob으로 변환 (Promise 래퍼)
function toBlob(canvas) {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
}

// 키캡 스크린샷 위에 클릭수를 합성한 2D 캔버스를 만든다.
function composeImage(glCanvas, count) {
  const w = glCanvas.width
  const h = glCanvas.height
  const out = document.createElement('canvas')
  out.width = w
  out.height = h
  const ctx = out.getContext('2d')

  // 키캡 화면 복사
  ctx.drawImage(glCanvas, 0, 0, w, h)

  // 하단 가독성용 반투명 그라데이션
  const grad = ctx.createLinearGradient(0, h * 0.55, 0, h)
  grad.addColorStop(0, 'rgba(11, 12, 18, 0)')
  grad.addColorStop(1, 'rgba(11, 12, 18, 0.78)')
  ctx.fillStyle = grad
  ctx.fillRect(0, h * 0.55, w, h * 0.45)

  ctx.textAlign = 'center'
  ctx.shadowColor = 'rgba(78, 160, 255, 0.45)'
  ctx.shadowBlur = h * 0.03

  // 클릭수 숫자
  const numSize = Math.round(h * 0.16)
  ctx.font = `800 ${numSize}px -apple-system, "Segoe UI", Roboto, Arial, sans-serif`
  ctx.fillStyle = '#eef2ff'
  ctx.fillText(count.toLocaleString(), w / 2, h * 0.86)

  // CLICKS 라벨
  ctx.shadowBlur = 0
  const labelSize = Math.round(h * 0.032)
  ctx.font = `600 ${labelSize}px -apple-system, "Segoe UI", Roboto, Arial, sans-serif`
  ctx.fillStyle = '#8b93ad'
  ctx.fillText('CLICKS', w / 2, h * 0.91)

  return out
}

// 미지원 환경: PNG 파일 다운로드
function download(blob, count) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `switch-clicker-${count}.png`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

// 현재 링크를 클립보드에 복사하고, 캡처 이미지를 공유한다.
// 반환값: 클립보드 복사 성공 여부(토스트 표시에 사용)
export async function shareClicks(count) {
  // 현재 링크를 클립보드에 복사 (보안 컨텍스트에서만 동작)
  let copied = false
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href)
      copied = true
    }
  } catch {
    /* 클립보드 미지원/권한 거부 — 무시 */
  }

  const glCanvas = document.querySelector('.canvas-wrap canvas')
  if (!glCanvas) return copied

  const blob = await toBlob(composeImage(glCanvas, count))
  if (!blob) return copied

  const file = new File([blob], `switch-clicker-${count}.png`, {
    type: 'image/png',
  })

  // Web Share(파일) 지원 시 시스템 공유 시트, 아니면 다운로드
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: '스위치 클리커',
        text: `${count.toLocaleString()}회 클릭!`,
      })
    } catch (err) {
      // 사용자가 공유를 취소한 경우는 무시
      if (err?.name !== 'AbortError') download(blob, count)
    }
  } else {
    download(blob, count)
  }

  return copied
}
