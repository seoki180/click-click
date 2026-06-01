// 사운드 프로필 → 실물 키보드 어필리에이트 카탈로그 (쿠팡 파트너스).
// 키는 clickSound.js의 PROFILES id와 동일하게 유지한다(단일 진실원본).
//
// 각 프로필은 공통 blurb(설명) + 상품 배열(items)을 가진다.
// items 안의 url 은 쿠팡 파트너스 대시보드에서 발급한 deeplink로 교체해야 한다.
// (계정 승인 필요 — 자동 발급 불가. 아래 placeholder를 실제 링크로 바꿀 것)
// items 에 항목을 더 추가하면 그만큼 랜덤 후보가 늘어난다.

export const AFFILIATE_DISCLOSURE =
  '이 링크는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.'

const CATALOG = {
  clicky: {
    blurb: '또렷한 "딸깍" 클릭감을 좋아한다면',
    items: [
      { name: '청축 기계식 키보드', url: 'https://link.coupang.com/a/eei8XbjGGy' },
    ],
  },
  linear: {
    blurb: '걸림 없이 부드러운 리니어 타건',
    items: [
      { name: '적축 기계식 키보드', url: 'https://link.coupang.com/a/eejakkhkzI' },
    
    ],
  },
  tactile: {
    blurb: '확실한 구분감의 택타일',
    items: [
      { name: '갈축 기계식 키보드', url: 'https://link.coupang.com/a/eejcmRKsxw' },

    ],
  },
  vintage: {
    blurb: '따뜻하고 묵직한 빈티지 사운드',
    items: [
      { name: '멤브레인 키보드', url: 'https://link.coupang.com/a/eejdEJhbwW' },

    ],
  },
  laptop: {
    blurb: '얇고 경쾌한 노트북식 타건',
    items: [
      { name: '펜타그래프 키보드', url: 'https://link.coupang.com/a/eejfBPkYFw' },

    ],
  },
  aluminum: {
    blurb: '단단하고 청량한 알루미늄 키보드',
    items: [
      { name: '알루미늄 바디 기계식 키보드', url: 'https://link.coupang.com/a/eejgHovcOW' },

    ],
  },
  creamy: {
    blurb: '깊고 쫀득한 키보드',
    items: [
      { name: '크림축 기계식 키보드', url: 'https://link.coupang.com/a/eejik5zxcG' },

    ],
  },
  silent: {
    blurb: '조용한 환경에서도 부담 없는 무소음',
    items: [
      { name: '저소음 기계식 키보드', url: 'https://link.coupang.com/a/eejlciWF3Y' },
    ],
  },
}

// 프로필 id로 추천 그룹(blurb + items 배열) 조회. 없으면 null.
export function getRecommendations(profileId) {
  return CATALOG[profileId] ?? null
}
