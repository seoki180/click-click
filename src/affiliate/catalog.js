// 사운드 프로필 → 실물 키보드 어필리에이트 카탈로그 (쿠팡 파트너스).
// 키는 clickSound.js의 PROFILES id와 동일하게 유지한다(단일 진실원본).
//
// url 은 쿠팡 파트너스 대시보드에서 발급한 deeplink로 교체해야 한다.
// (계정 승인 필요 — 자동 발급 불가. 아래 placeholder를 실제 링크로 바꿀 것)

export const AFFILIATE_DISCLOSURE =
  '이 링크는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.'

const CATALOG = {
  clicky: {
    name: '청축 기계식 키보드',
    blurb: '또렷한 "딸깍" 클릭감을 좋아한다면',
    url: 'https://link.coupang.com/a/REPLACE_clicky',
  },
  linear: {
    name: '적축 기계식 키보드',
    blurb: '걸림 없이 부드러운 리니어 타건',
    url: 'https://link.coupang.com/a/REPLACE_linear',
  },
  tactile: {
    name: '갈축 기계식 키보드',
    blurb: '적당한 범프감의 택타일',
    url: 'https://link.coupang.com/a/REPLACE_tactile',
  },
  vintage: {
    name: '레트로 기계식 키보드',
    blurb: '따뜻하고 묵직한 빈티지 사운드',
    url: 'https://link.coupang.com/a/REPLACE_vintage',
  },
  laptop: {
    name: '저프로파일 키보드',
    blurb: '얇고 경쾌한 노트북식 타건',
    url: 'https://link.coupang.com/a/REPLACE_laptop',
  },
  aluminum: {
    name: '알루미늄 바디 기계식 키보드',
    blurb: '단단하고 타이트한 알루미늄 케이스',
    url: 'https://link.coupang.com/a/REPLACE_aluminum',
  },
  creamy: {
    name: '크림축 / 가스켓 키보드',
    blurb: '깊고 쫀득한 thock 사운드',
    url: 'https://link.coupang.com/a/REPLACE_creamy',
  },
  silent: {
    name: '저소음 적축 키보드',
    blurb: '조용한 환경에서도 부담 없는 무소음',
    url: 'https://link.coupang.com/a/REPLACE_silent',
  },
}

// 프로필 id로 추천 항목 조회. 없으면 null.
export function getRecommendation(profileId) {
  return CATALOG[profileId] ?? null
}
