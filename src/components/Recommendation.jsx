import { useMemo } from 'react'
import { getRecommendations, AFFILIATE_DISCLOSURE } from '../affiliate/catalog.js'
import { trackAffiliateClick } from '../affiliate/track.js'

// 현재 사운드 프로필에 맞는 키보드 추천.
// variant='chip'  : 사운드 패널 옆 작은 링크 칩
// variant='card'  : 공유/마일스톤 모달 안의 카드 (닫기 가능)
export default function Recommendation({ profileId, variant = 'chip', onDismiss }) {
  const group = getRecommendations(profileId)
  // 프로필이 바뀔 때만 상품을 랜덤으로 1개 고정 (리렌더마다 바뀌지 않도록)
  const item = useMemo(() => {
    if (!group?.items?.length) return null
    const { items, blurb } = group
    const picked = items[Math.floor(Math.random() * items.length)]
    return { ...picked, blurb }
  }, [group])
  if (!item) return null

  const handleClick = () => trackAffiliateClick(profileId)

  if (variant === 'chip') {
    return (
      <a
        className="reco-chip"
        href={item.url}
        target="_blank"
        rel="nofollow sponsored noopener noreferrer"
        onClick={handleClick}
        title={AFFILIATE_DISCLOSURE}
      >
        🔎 {item.name} 보기
      </a>
    )
  }

  return (
    <div className="reco-modal" role="dialog" aria-label="키보드 추천">
      <div className="reco-card">
        {onDismiss && (
          <button
            className="reco-close"
            onClick={onDismiss}
            aria-label="닫기"
          >
            ✕
          </button>
        )}
        <div className="reco-blurb">{item.blurb}</div>
        <div className="reco-name">{item.name}</div>
        <a
          className="reco-cta"
          href={item.url}
          target="_blank"
          rel="nofollow sponsored noopener noreferrer"
          onClick={handleClick}
        >
          쿠팡에서 보기 →
        </a>
        <div className="reco-disclosure">{AFFILIATE_DISCLOSURE}</div>
      </div>
    </div>
  )
}
