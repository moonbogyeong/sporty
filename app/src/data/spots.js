// 계절 테마용 "우리나라 가볼 만한 곳" 큐레이션 (한국 관광 홍보 겸).
// 계절별 대표 활동의 실제 명소를 담고, 각 항목은 네이버 지도 검색으로 연결한다.
// 링크는 '장소명' 검색 → 실제 위치·길찾기·리뷰가 뜸.

const naver = (q) => `https://map.naver.com/p/search/${encodeURIComponent(q)}`

// 계절 키(spring/summer/autumn/winter) → 추천 명소 목록
export const SEASON_SPOTS = {
  spring: {
    activity: '러닝·트레킹',
    emoji: '🌸',
    title: '봄, 걷고 뛰기 좋은 명소',
    spots: [
      { name: '한강공원 (여의도)', region: '서울', desc: '벚꽃길 러닝·자전거 명소', link: naver('여의도 한강공원') },
      { name: '경주 보문호수', region: '경북 경주', desc: '벚꽃 둘레길 산책·러닝', link: naver('경주 보문호수') },
      { name: '순천만 국가정원', region: '전남 순천', desc: '봄꽃 사이 걷기 코스', link: naver('순천만 국가정원') },
      { name: '남산 둘레길', region: '서울', desc: '도심 속 트레킹·전망', link: naver('남산 둘레길') },
      { name: '올림픽공원', region: '서울', desc: '넓은 잔디·러닝 코스', link: naver('올림픽공원') },
    ],
  },
  summer: {
    activity: '수영·수상스포츠',
    emoji: '🌊',
    title: '여름, 물에서 시원하게',
    spots: [
      { name: '양양 서피비치', region: '강원 양양', desc: '국내 대표 서핑 성지', link: naver('양양 서피비치') },
      { name: '강릉 경포해변', region: '강원 강릉', desc: '해수욕·패들보드', link: naver('강릉 경포해변') },
      { name: '가평 청평호', region: '경기 가평', desc: '수상스키·웨이크보드·SUP', link: naver('가평 청평호 수상레저') },
      { name: '부산 송정해수욕장', region: '부산', desc: '서핑·해양스포츠', link: naver('부산 송정해수욕장') },
      { name: '제주 함덕해변', region: '제주', desc: '스노클링·SUP 명소', link: naver('제주 함덕해수욕장') },
    ],
  },
  autumn: {
    activity: '등산·자전거',
    emoji: '🍂',
    title: '가을, 단풍 명산과 라이딩',
    spots: [
      { name: '설악산 국립공원', region: '강원 속초', desc: '단풍 1번지, 대청봉 등반', link: naver('설악산 국립공원') },
      { name: '내장산 국립공원', region: '전북 정읍', desc: '단풍 터널로 유명', link: naver('내장산 국립공원') },
      { name: '북한산 국립공원', region: '서울·경기', desc: '수도권 대표 등산', link: naver('북한산 국립공원') },
      { name: '지리산 (뱀사골)', region: '전북·경남', desc: '가을 단풍 트레킹', link: naver('지리산 뱀사골') },
      { name: '남한강 자전거길', region: '경기·충북', desc: '강변 라이딩 코스', link: naver('남한강 자전거길') },
    ],
  },
  winter: {
    activity: '스키·스노보드',
    emoji: '❄️',
    title: '겨울, 눈 위에서 즐기기',
    spots: [
      { name: '용평리조트 스키장', region: '강원 평창', desc: '국내 최대급 설질·슬로프', link: naver('용평리조트 스키장') },
      { name: '하이원 리조트', region: '강원 정선', desc: '고지대 설질·롱슬로프', link: naver('하이원 리조트 스키장') },
      { name: '비발디파크 스키월드', region: '강원 홍천', desc: '수도권 접근성 좋은 스키장', link: naver('비발디파크 스키월드') },
      { name: '곤지암리조트 스키장', region: '경기 광주', desc: '서울 근교 당일 스키', link: naver('곤지암리조트 스키장') },
      { name: '휘닉스 평창', region: '강원 평창', desc: '다양한 난이도 슬로프', link: naver('휘닉스 평창 스키장') },
    ],
  },
}

export function seasonSpots(seasonKey) {
  return SEASON_SPOTS[seasonKey] || null
}
