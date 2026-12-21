// SPORTY 종목 카탈로그 (100종목, 5개 카테고리)
// 필드: id, name, category, indoorOutdoor(실내/실외/실내·실외), difficulty(1~5),
//       caloriesPerHour, equipment[], type(A~E 성향), intensity(1~5), cost('low'|'mid'|'high')
// type: A 도전·성취 / B 나만의 루틴 / C 함께 즐김 / D 배우고 성장 / E 분위기·경험
// cost: 입문 시 장비·시설·강습 비용 부담 (low 저비용 / mid 보통 / high 다소 높음)
// 추천은 이 type을 성향 결과(A~E)와 매칭하고, cost를 생활조건 예산과 맞춰 사용한다.

const mk = (id, name, category, io, difficulty, cal, equipment, type, intensity, cost = 'mid') =>
  ({ id, name, category, indoorOutdoor: io, difficulty, caloriesPerHour: cal, equipment, type, intensity, cost })

export const sports = [
  // 1. 피트니스·러닝·인도어 (type 주로 A/B/E)
  mk('health', '헬스 (웨이트)', '피트니스', '실내', 2, 400, ['운동복', '운동화'], 'B', 3, 'mid'),
  mk('crossfit', '크로스핏', '피트니스', '실내', 4, 700, ['운동복'], 'A', 5, 'high'),
  mk('f45', 'F45 기능성 트레이닝', '피트니스', '실내', 3, 650, ['운동복'], 'C', 4, 'high'),
  mk('pilates', '필라테스', '피트니스', '실내', 2, 300, ['편한 복장'], 'B', 2, 'high'),
  mk('yoga', '요가', '피트니스', '실내', 1, 250, ['요가매트'], 'E', 2, 'low'),
  mk('flyingyoga', '플라잉 요가', '피트니스', '실내', 3, 350, ['편한 복장'], 'E', 3, 'high'),
  mk('bungee', '번지 피트니스', '피트니스', '실내', 3, 500, ['운동복'], 'E', 4, 'high'),
  mk('spinning', '스피닝 (실내 사이클)', '피트니스', '실내', 3, 600, ['운동복'], 'A', 4, 'mid'),
  mk('running', '러닝', '피트니스', '실외', 1, 700, ['러닝화'], 'A', 4, 'low'),
  mk('trailrun', '트레일 러닝', '피트니스', '실외', 3, 750, ['트레일화'], 'A', 5, 'low'),
  mk('marathon', '마라톤', '피트니스', '실외', 4, 800, ['러닝화'], 'A', 5, 'low'),
  mk('powerwalk', '경보·파워워킹', '피트니스', '실외', 1, 400, ['운동화'], 'B', 2, 'low'),
  mk('jumprope', '줄넘기', '피트니스', '실내·실외', 1, 700, ['줄넘기'], 'B', 4, 'low'),
  mk('stairs', '계단 오르기', '피트니스', '실내', 2, 650, ['운동화'], 'A', 4, 'low'),
  mk('rowing', '로잉 (실내 조정)', '피트니스', '실내', 2, 600, ['운동복'], 'B', 4, 'mid'),
  mk('calisthenics', '맨몸 운동 (칼리스데닉스)', '피트니스', '실내·실외', 3, 450, ['철봉(선택)'], 'D', 4, 'low'),
  mk('gymnastics', '기계체조', '피트니스', '실내', 5, 500, ['체조복'], 'D', 4, 'high'),
  mk('rhythmic', '리듬체조', '피트니스', '실내', 5, 450, ['체조복', '기구'], 'D', 4, 'high'),
  mk('trampoline', '트램펄린 피트니스', '피트니스', '실내', 2, 500, ['운동복'], 'E', 4, 'mid'),
  mk('balletfit', '발레핏', '피트니스', '실내', 2, 350, ['편한 복장'], 'E', 3, 'mid'),

  // 2. 구기 (type 주로 C/A)
  mk('soccer', '축구', '구기', '실외', 3, 650, ['축구화', '유니폼'], 'C', 5, 'low'),
  mk('futsal', '풋살', '구기', '실내·실외', 2, 600, ['풋살화'], 'C', 4, 'low'),
  mk('basketball', '농구', '구기', '실내·실외', 3, 650, ['농구화'], 'C', 5, 'low'),
  mk('basketball3', '3x3 농구', '구기', '실외', 2, 550, ['농구화'], 'C', 4, 'low'),
  mk('volleyball', '배구', '구기', '실내', 3, 500, ['운동화'], 'C', 4, 'low'),
  mk('beachvolley', '비치발리볼', '구기', '실외', 3, 600, ['운동복'], 'C', 4, 'low'),
  mk('baseball', '야구', '구기', '실외', 3, 450, ['글러브', '배트'], 'C', 3, 'mid'),
  mk('softball', '소프트볼', '구기', '실외', 2, 400, ['글러브', '배트'], 'C', 3, 'mid'),
  mk('teeball', '티볼', '구기', '실외', 1, 350, ['배트', '공'], 'C', 2, 'mid'),
  mk('jokgu', '족구', '구기', '실외', 2, 450, ['운동화'], 'C', 3, 'low'),
  mk('handball', '핸드볼', '구기', '실내', 3, 600, ['운동화'], 'C', 5, 'low'),
  mk('dodgeball', '피구', '구기', '실내·실외', 1, 450, ['운동복'], 'C', 3, 'low'),
  mk('boccia', '보치아', '구기', '실내', 1, 150, ['공'], 'C', 1, 'low'),

  // 3. 라켓·정밀 (type 주로 A/D/B)
  mk('tennis', '테니스', '라켓', '실외', 4, 550, ['라켓', '공'], 'A', 4, 'mid'),
  mk('softtennis', '소프트테니스 (정구)', '라켓', '실외', 3, 500, ['라켓', '공'], 'A', 4, 'mid'),
  mk('badminton', '배드민턴', '라켓', '실내', 2, 450, ['라켓', '셔틀콕'], 'C', 3, 'mid'),
  mk('tabletennis', '탁구', '라켓', '실내', 2, 350, ['라켓', '공'], 'C', 3, 'low'),
  mk('squash', '스쿼시', '라켓', '실내', 3, 700, ['라켓', '공'], 'A', 5, 'mid'),
  mk('racquetball', '라켓볼', '라켓', '실내', 3, 650, ['라켓', '공'], 'A', 4, 'mid'),
  mk('pickleball', '피클볼', '라켓', '실내·실외', 1, 400, ['패들', '공'], 'C', 3, 'mid'),
  mk('padel', '파델', '라켓', '실내·실외', 2, 500, ['패들', '공'], 'C', 4, 'high'),
  mk('golf', '골프', '라켓', '실외', 4, 350, ['클럽'], 'E', 2, 'high'),
  mk('screengolf', '스크린골프', '라켓', '실내', 2, 250, ['클럽(대여)'], 'E', 2, 'mid'),
  mk('parkgolf', '파크골프', '라켓', '실외', 1, 250, ['클럽'], 'E', 2, 'mid'),
  mk('gateball', '게이트볼', '라켓', '실외', 1, 250, ['스틱'], 'B', 2, 'low'),
  mk('bowling', '볼링', '라켓', '실내', 1, 250, ['신발(대여)'], 'E', 2, 'mid'),
  mk('billiards', '당구', '라켓', '실내', 2, 150, ['큐(대여)'], 'E', 1, 'low'),
  mk('darts', '다트', '라켓', '실내', 1, 120, ['다트'], 'E', 1, 'low'),
  mk('archery', '양궁', '라켓', '실내·실외', 3, 200, ['활'], 'D', 2, 'mid'),
  mk('gukgung', '국궁', '라켓', '실외', 3, 200, ['활'], 'D', 2, 'mid'),
  mk('shooting', '사격', '라켓', '실내', 3, 150, ['장비(대여)'], 'D', 1, 'mid'),
  mk('curling', '컬링', '라켓', '실내', 3, 300, ['장비(대여)'], 'D', 2, 'mid'),

  // 4. 투기·무술·댄스 (type 주로 D/A/E)
  mk('boxing', '복싱', '투기', '실내', 3, 700, ['글러브'], 'A', 5, 'mid'),
  mk('kickboxing', '킥복싱', '투기', '실내', 3, 750, ['글러브'], 'A', 5, 'mid'),
  mk('muaythai', '무에타이', '투기', '실내', 4, 750, ['글러브'], 'A', 5, 'mid'),
  mk('jiujitsu', '주짓수', '투기', '실내', 4, 600, ['도복'], 'D', 4, 'mid'),
  mk('judo', '유도', '투기', '실내', 4, 600, ['도복'], 'D', 4, 'low'),
  mk('taekwondo', '태권도', '투기', '실내', 2, 500, ['도복'], 'D', 4, 'low'),
  mk('hapkido', '합기도', '투기', '실내', 3, 500, ['도복'], 'D', 3, 'low'),
  mk('karate', '가라테', '투기', '실내', 3, 550, ['도복'], 'D', 4, 'low'),
  mk('kendo', '검도', '투기', '실내', 3, 500, ['죽도', '호구'], 'D', 4, 'mid'),
  mk('fencing', '펜싱', '투기', '실내', 4, 500, ['장비(대여)'], 'D', 4, 'high'),
  mk('wrestling', '레슬링', '투기', '실내', 4, 650, ['운동복'], 'A', 5, 'low'),
  mk('ssireum', '씨름', '투기', '실내·실외', 3, 550, ['샅바'], 'A', 4, 'low'),
  mk('mma', '종합격투기 (MMA)', '투기', '실내', 5, 800, ['글러브'], 'A', 5, 'mid'),
  mk('taekkyeon', '택견', '투기', '실내·실외', 2, 400, ['편한 복장'], 'E', 3, 'low'),
  mk('wushu', '우슈·쿵푸', '투기', '실내', 4, 550, ['도복'], 'D', 4, 'mid'),
  mk('dancesport', '댄스스포츠', '투기', '실내', 2, 400, ['편한 복장'], 'E', 3, 'mid'),
  mk('zumba', '줌바', '투기', '실내', 2, 500, ['운동복'], 'E', 4, 'low'),
  mk('poledance', '폴댄스', '투기', '실내', 3, 450, ['운동복'], 'E', 3, 'high'),
  mk('breaking', '브레이킹 (비보잉)', '투기', '실내', 4, 600, ['편한 복장'], 'E', 4, 'low'),

  // 5. 아웃도어·수상·동계·익스트림 (type 주로 E/A/D)
  mk('swimming', '수영', '아웃도어', '실내', 3, 600, ['수영복', '수경'], 'B', 4, 'low'),
  mk('scuba', '스쿠버다이빙', '아웃도어', '실외', 3, 350, ['장비(대여)'], 'E', 2, 'high'),
  mk('surfing', '서핑', '아웃도어', '실외', 4, 500, ['보드(대여)'], 'E', 4, 'mid'),
  mk('windsurf', '윈드서핑', '아웃도어', '실외', 4, 500, ['보드(대여)'], 'E', 4, 'high'),
  mk('sup', '패들보드 (SUP)', '아웃도어', '실외', 2, 400, ['보드(대여)'], 'E', 3, 'mid'),
  mk('kayak', '카약·카누', '아웃도어', '실외', 2, 450, ['장비(대여)'], 'E', 3, 'mid'),
  mk('rafting', '래프팅', '아웃도어', '실외', 2, 500, ['장비(대여)'], 'C', 4, 'mid'),
  mk('wakeboard', '수상스키·웨이크보드', '아웃도어', '실외', 4, 500, ['장비(대여)'], 'A', 4, 'high'),
  mk('roadcycle', '로드 사이클', '아웃도어', '실외', 3, 600, ['자전거', '헬멧'], 'A', 4, 'high'),
  mk('mtb', '산악자전거 (MTB)', '아웃도어', '실외', 4, 650, ['자전거', '헬멧'], 'A', 5, 'high'),
  mk('hiking', '등산 (트레킹)', '아웃도어', '실외', 2, 500, ['등산화'], 'E', 3, 'low'),
  mk('climbing', '스포츠 클라이밍', '아웃도어', '실내·실외', 3, 500, ['암벽화', '초크'], 'D', 4, 'mid'),
  mk('ski', '스키', '아웃도어', '실외', 3, 500, ['장비(대여)'], 'E', 4, 'high'),
  mk('snowboard', '스노보드', '아웃도어', '실외', 3, 500, ['장비(대여)'], 'E', 4, 'high'),
  mk('skating', '아이스스케이팅', '아웃도어', '실내', 3, 450, ['스케이트(대여)'], 'E', 3, 'mid'),
  mk('icehockey', '아이스하키', '아웃도어', '실내', 4, 700, ['장비'], 'A', 5, 'high'),
  mk('inline', '인라인·스케이트보드', '아웃도어', '실외', 2, 450, ['보드/인라인'], 'E', 3, 'mid'),
]

// 카테고리 목록(DISCOVER 필터용)
export const categories = ['전체', ...Array.from(new Set(sports.map((s) => s.category)))]

// ===== MBTI식 4축 점수 =====
// 각 종목을 4개 축에서 0~1로 점수화한다. 사용자도 같은 4축을 0~1로 답하고,
// 축 거리(유사도)가 가까운 종목을 추천한다 → 한 종목이 여러 유형에 자연스럽게 걸침.
//   social : 0 혼자 ~ 1 함께
//   power  : 0 차분 ~ 1 격렬
//   outdoor: 0 실내 ~ 1 실외
//   novel  : 0 보편 ~ 1 이색
const INTENSE = new Set(['boxing', 'kickboxing', 'muaythai', 'jiujitsu', 'judo', 'wrestling', 'mma', 'ssireum', 'crossfit', 'icehockey', 'rugby', 'squash'])
const UNIQUE = new Set(['scuba', 'surfing', 'windsurf', 'sup', 'kayak', 'wakeboard', 'poledance', 'breaking', 'fencing', 'curling', 'bungee', 'flyingyoga', 'archery', 'gukgung', 'ssireum', 'taekkyeon', 'boccia', 'pickleball', 'padel', 'racquetball', 'climbing', 'parkgolf', 'gateball'])
// 명백히 함께 하는 종목(팀) / 명백히 혼자 하는 종목
const TEAM = new Set(['soccer', 'futsal', 'basketball', 'basketball3', 'volleyball', 'beachvolley', 'baseball', 'softball', 'teeball', 'jokgu', 'handball', 'dodgeball', 'rafting'])
const SOLO = new Set(['health', 'yoga', 'pilates', 'running', 'trailrun', 'marathon', 'swimming', 'climbing', 'hiking', 'roadcycle', 'mtb', 'jumprope', 'rowing', 'calisthenics', 'surfing', 'sup', 'archery', 'gukgung', 'shooting', 'skating', 'ski', 'snowboard', 'golf', 'screengolf'])

export function sportAxes(s) {
  // social
  let social = 0.5
  if (TEAM.has(s.id)) social = 0.9
  else if (SOLO.has(s.id)) social = 0.1
  else if (s.category === '구기') social = 0.8
  else if (s.category === '투기' || s.category === '라켓') social = 0.55 // 상대 필요하나 소수
  else if (s.category === '피트니스') social = 0.3
  // power (격렬도) — intensity(1~5) 기반 + 투기/격렬 가점
  let power = (s.intensity - 1) / 4 // 0~1
  if (INTENSE.has(s.id)) power = Math.min(1, power + 0.15)
  // outdoor
  let outdoor = 0.5
  if (s.indoorOutdoor === '실내') outdoor = 0.1
  else if (s.indoorOutdoor === '실외') outdoor = 0.9
  // novel (이색도)
  const novel = UNIQUE.has(s.id) ? 0.9 : 0.15
  return { social, power, outdoor, novel }
}

// 종목 소개 영상 링크 (유튜브 검색 결과로 연결).
// 100종목 전부 즉시 작동하고 깨진 링크가 없도록 "〇〇 입문 방법" 검색으로 연결한다.
export function sportVideoUrl(sport) {
  const name = (sport?.name || '').replace(/\s*\(.*?\)\s*/g, '').trim() // 괄호 설명 제거
  const query = `${name} 입문 방법`
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`
}

// 성향 유형(A~E) + 생활조건 + 실력으로 점수화해 추천 (랜덤 없음 = 항상 동일 결과)
// ===== 16유형 (4축 조합) + 감성 이름 =====
// 글자: S/T(혼자/함께) · C/P(차분/격렬) · I/O(실내/실외) · F/N(보편/이색)
// 사용자 축 벡터 → 각 축을 0.5 기준으로 글자 판정 → 4글자 코드 → 이름.
export const TYPE_NAMES = {
  SCIF: { name: '묵묵한 자기관리자', emoji: '🧘', desc: '혼자 차분히 실내에서 꾸준함을 쌓는 타입. 요가·필라테스·헬스처럼 내 페이스로 다지는 운동이 잘 맞아요.' },
  SCIN: { name: '섬세한 실내 탐구가', emoji: '🎯', desc: '혼자 차분하게, 남다른 실내 종목을 파고드는 타입. 클라이밍·양궁·펜싱처럼 집중과 기술의 운동이 잘 맞아요.' },
  SCOF: { name: '사색하는 산책자', emoji: '🌿', desc: '혼자 조용히 바깥 공기를 즐기는 타입. 등산·러닝·자전거처럼 자연 속 운동이 잘 맞아요.' },
  SCON: { name: '자연친화 모험가', emoji: '🏞️', desc: '혼자 자연에서 색다른 도전을 즐기는 타입. 트레킹·클라이밍·패들보드처럼 자연과 어우러지는 운동이 잘 맞아요.' },
  SPIF: { name: '스토이크 트레이너', emoji: '🏋️', desc: '혼자 격렬하게 실내에서 몰아붙이는 타입. 헬스·크로스핏·스피닝처럼 땀 쏟는 운동이 잘 맞아요.' },
  SPIN: { name: '실내 파이터', emoji: '🥊', desc: '혼자 격렬하게, 남다른 실내 종목에 끌리는 타입. 복싱·주짓수·폴댄스처럼 강렬한 운동이 잘 맞아요.' },
  SPOF: { name: '야외 질주러', emoji: '🏃', desc: '혼자 바깥에서 몸을 몰아붙이는 타입. 러닝·마라톤·로드사이클처럼 야외 유산소가 잘 맞아요.' },
  SPON: { name: '익스트림 솔로', emoji: '🏄', desc: '혼자 야외에서 짜릿한 이색 운동을 즐기는 타입. 서핑·MTB·트레일러닝처럼 모험적인 운동이 잘 맞아요.' },
  TCIF: { name: '포근한 모임러', emoji: '🤝', desc: '함께 차분하게 실내에서 어울리는 타입. 탁구·배드민턴·그룹 필라테스처럼 가볍게 함께하는 운동이 잘 맞아요.' },
  TCIN: { name: '감성 소셜러', emoji: '💃', desc: '함께 차분하게, 남다른 실내 활동을 즐기는 타입. 댄스·발레핏·보치아처럼 어울려 즐기는 운동이 잘 맞아요.' },
  TCOF: { name: '동네 어울림러', emoji: '🧺', desc: '함께 바깥에서 느긋하게 노는 타입. 파크골프·게이트볼·족구처럼 모여서 즐기는 야외 운동이 잘 맞아요.' },
  TCON: { name: '야외 소셜 탐험가', emoji: '🚣', desc: '함께 야외에서 색다른 경험을 찾는 타입. 래프팅·카약·비치발리볼처럼 함께 즐기는 이색 야외 운동이 잘 맞아요.' },
  TPIF: { name: '열혈 코트 플레이어', emoji: '🏐', desc: '함께 격렬하게 실내에서 겨루는 타입. 농구·배구·풋살처럼 땀나는 팀 스포츠가 잘 맞아요.' },
  TPIN: { name: '팀 격투가', emoji: '🤼', desc: '함께 격렬하게, 남다른 종목에 도전하는 타입. 핸드볼·격투 클래스처럼 강도 높은 함께 운동이 잘 맞아요.' },
  TPOF: { name: '그라운드 승부사', emoji: '⚽', desc: '함께 야외에서 뜨겁게 경쟁하는 타입. 축구·야구·3x3 농구처럼 야외 팀 스포츠가 잘 맞아요.' },
  TPON: { name: '야외 팀 익스트림', emoji: '🏉', desc: '함께 야외에서 격렬한 이색 종목을 즐기는 타입. 수상스키·비치스포츠처럼 활동적인 팀 운동이 잘 맞아요.' },
}

// 사용자 답(취향 택1 + 성향 척도 보정)을 4축 벡터로 변환한 뒤 유형 코드 산출
export function axesToType(axes) {
  return (
    (axes.social >= 0.5 ? 'T' : 'S') +
    (axes.power >= 0.5 ? 'P' : 'C') +
    (axes.outdoor >= 0.5 ? 'O' : 'I') +
    (axes.novel >= 0.5 ? 'N' : 'F')
  )
}

export function typeInfo(code) {
  return TYPE_NAMES[code] || { name: '나만의 스포츠 타입', emoji: '✨', desc: '당신의 취향에 맞는 운동을 찾아봤어요.' }
}

// 실력 하드 필터 (입문이면 어려운 종목 제외). 비용·장소는 축/추천에서 처리.
function passesSkill(s, skill, strict) {
  if (skill === 'beginner') {
    if (strict && s.difficulty > 2) return false
    if (!strict && s.difficulty > 3) return false
  }
  return true
}

// 추천: 사용자 4축 벡터와 가장 가까운(유사도 높은) 종목을 고른다.
// axes: { social, power, outdoor, novel } 각 0~1. conditions: { skill }
// 반환 { list, relaxed } — relaxed는 실력 필터를 완화했는지.
export function recommendByAxes(axes, conditions = {}, n = 3) {
  const skill = conditions.skill
  // 1) 실력 하드 필터 (엄격 → 완화 → 없음)
  let pool = sports.filter((s) => passesSkill(s, skill, true))
  let relaxed = false
  if (pool.length < n) { pool = sports.filter((s) => passesSkill(s, skill, false)); relaxed = true }
  if (pool.length < n) { pool = sports.slice(); relaxed = true }

  // 2) 축 거리(가까울수록 높은 점수). 가중치: 사용자가 또렷이 고른 축일수록 영향 큼.
  const scored = pool.map((s) => {
    const a = sportAxes(s)
    const dist =
      Math.abs(a.social - axes.social) +
      Math.abs(a.power - axes.power) +
      Math.abs(a.outdoor - axes.outdoor) +
      Math.abs(a.novel - axes.novel)
    let score = 4 - dist // 0~4 (가까울수록 큼)
    if (skill === 'beginner') score += (3 - Math.min(s.difficulty, 3)) * 0.3
    if (skill === 'inter' && s.difficulty >= 3) score += 0.4
    return { s, score }
  })
  scored.sort((a, b) => (b.score - a.score) || a.s.id.localeCompare(b.s.id))

  // 3) 카테고리 다양성 (상위에서 서로 다른 카테고리 우선, 점수차 크면 점수 우선)
  const TOL = 0.6
  const picked = []
  const usedCat = new Set()
  for (const cand of scored) {
    if (picked.length >= n) break
    if (!usedCat.has(cand.s.category)) { picked.push(cand); usedCat.add(cand.s.category); continue }
    const bestNew = scored.find((c) => !picked.includes(c) && !usedCat.has(c.s.category))
    if (!bestNew || cand.score - bestNew.score > TOL) { picked.push(cand); usedCat.add(cand.s.category) }
  }
  for (const cand of scored) { if (picked.length >= n) break; if (!picked.includes(cand)) picked.push(cand) }

  return { list: picked.slice(0, n).map((x) => x.s), relaxed }
}

// ===== 계절 테마 =====
// 월(月)에 따라 자동으로 바뀌는 테마 큐레이션. 홈 화면 "지금 이런 스포츠 어때요?"에 사용.
export const SEASON_THEMES = {
  spring: { key: 'spring', emoji: '🌸', label: '봄', title: '봄, 밖으로 나가 가볍게', ids: ['running', 'roadcycle', 'hiking', 'tennis', 'badminton'] },
  summer: { key: 'summer', emoji: '🌊', label: '여름', title: '여름, 물과 함께 시원하게', ids: ['swimming', 'sup', 'surfing', 'kayak', 'climbing'] },
  autumn: { key: 'autumn', emoji: '🍂', label: '가을', title: '가을, 걷기 좋은 계절', ids: ['hiking', 'running', 'roadcycle', 'soccer', 'tennis'] },
  winter: { key: 'winter', emoji: '❄️', label: '겨울', title: '겨울, 이런 스포츠 어때요?', ids: ['ski', 'snowboard', 'skating', 'health', 'climbing'] },
}

// 현재 월 → 계절 키 (한국 기준: 3~5 봄, 6~8 여름, 9~11 가을, 12~2 겨울)
export function currentSeason(date = new Date()) {
  const m = date.getMonth() + 1
  if (m >= 3 && m <= 5) return 'spring'
  if (m >= 6 && m <= 8) return 'summer'
  if (m >= 9 && m <= 11) return 'autumn'
  return 'winter'
}

// 테마 → 실제 종목 객체 배열
export function themeSports(themeKey) {
  const theme = SEASON_THEMES[themeKey]
  if (!theme) return []
  return theme.ids.map((id) => sports.find((s) => s.id === id)).filter(Boolean)
}

// 날씨 기반 보정 테마: 비/추위/더위에 맞춰 실내·실외를 바꿔 제안.
// weather: { tempC, isRain } → { title, ids }
export function weatherSuggestion({ tempC, isRain } = {}) {
  if (isRain) return { emoji: '🌧️', title: '비 오는 날엔 실내에서', ids: ['health', 'yoga', 'pilates', 'climbing', 'badminton'] }
  if (tempC != null && tempC <= 4) return { emoji: '🥶', title: '추운 날, 몸을 데우는 운동', ids: ['health', 'spinning', 'swimming', 'crossfit', 'climbing'] }
  if (tempC != null && tempC >= 28) return { emoji: '🥵', title: '더운 날, 시원하게', ids: ['swimming', 'sup', 'health', 'yoga', 'kayak'] }
  return { emoji: '☀️', title: '날씨 좋은 날, 밖에서', ids: ['running', 'roadcycle', 'hiking', 'tennis', 'soccer'] }
}
