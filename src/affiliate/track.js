// 어필리에이트 추천 클릭 측정 (경량).
// 전환·클릭 집계의 1차 출처는 쿠팡 파트너스 대시보드다.
// 여기서는 "어떤 사운드 프로필에서 추천을 눌렀는지" 깔때기만 가볍게 본다.
//
// GA4(gtag)가 전역에 있으면 이벤트를 보내고, 없으면 개발 중 콘솔 로그만 남긴다.
// (GA4 의존성을 강제로 추가하지 않는다.)

export function trackAffiliateClick(profileId) {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'affiliate_click', {
        profile: profileId,
        network: 'coupang',
      })
    } else if (import.meta.env?.DEV) {
      console.log('[affiliate] click', profileId)
    }
  } catch {
    /* 측정 실패는 사용자 경험에 영향 주지 않도록 무시 */
  }
}
