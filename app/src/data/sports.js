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

  // 4. 투기·무술 (type 주로 D/A/E) — 댄스 계열은 아래 '무용·댄스'로 분리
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

  // 4-1. 무용·댄스 (춤 기반 — 투기에서 분리. type 주로 E)
  mk('dancesport', '댄스스포츠', '무용·댄스', '실내', 2, 400, ['편한 복장'], 'E', 3, 'mid'),
  mk('zumba', '줌바', '무용·댄스', '실내', 2, 500, ['운동복'], 'E', 4, 'low'),
  mk('poledance', '폴댄스', '무용·댄스', '실내', 3, 450, ['운동복'], 'E', 3, 'high'),
  mk('breaking', '브레이킹 (비보잉)', '무용·댄스', '실내', 4, 600, ['편한 복장'], 'E', 4, 'low'),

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

// ===== 7문항 진단용 종목 태그 =====
// 각 종목에 "성격 태그"를 부여한다. 사용자 Q1~Q3·Q5 답의 태그와 매칭해 점수를 합산.
// Q4(환경)·Q6(강도)·Q7(시간)은 하드 필터(sports 필드로 직접 판정).

// Q1: 무드 — 힐링·유연 / 고강도·발산 / 타격·랠리 / 아웃도어·이동
const T_HEAL = new Set(['yoga', 'pilates', 'flyingyoga', 'balletfit', 'powerwalk', 'hiking', 'taekkyeon', 'parkgolf', 'gateball'])
const T_BURN = new Set(['running', 'trailrun', 'marathon', 'crossfit', 'f45', 'spinning', 'health', 'jumprope', 'stairs', 'rowing', 'calisthenics', 'swimming', 'kickboxing', 'muaythai', 'wrestling', 'mma', 'zumba'])
const T_HIT = new Set(['badminton', 'tabletennis', 'tennis', 'softtennis', 'squash', 'racquetball', 'pickleball', 'padel', 'boxing', 'volleyball', 'beachvolley', 'baseball', 'softball', 'teeball', 'jokgu', 'dodgeball', 'handball', 'archery', 'gukgung', 'darts', 'shooting', 'boccia', 'billiards', 'bowling', 'golf', 'screengolf', 'soccer', 'futsal', 'basketball', 'basketball3'])
const T_OUT = new Set(['hiking', 'trailrun', 'roadcycle', 'mtb', 'climbing', 'ski', 'snowboard', 'surfing', 'windsurf', 'sup', 'kayak', 'rafting', 'wakeboard', 'scuba', 'skating', 'inline', 'running', 'marathon'])

// Q2: 사람 — 솔로 / 소셜·그룹 / 대련·매칭
const T_SOLO = new Set(['health', 'yoga', 'pilates', 'flyingyoga', 'bungee', 'balletfit', 'running', 'trailrun', 'marathon', 'powerwalk', 'jumprope', 'stairs', 'rowing', 'calisthenics', 'swimming', 'climbing', 'hiking', 'roadcycle', 'mtb', 'surfing', 'windsurf', 'sup', 'kayak', 'archery', 'gukgung', 'shooting', 'golf', 'screengolf', 'parkgolf', 'ski', 'snowboard', 'skating', 'inline', 'spinning', 'darts', 'billiards'])
const T_GROUP = new Set(['soccer', 'futsal', 'basketball', 'basketball3', 'volleyball', 'beachvolley', 'baseball', 'softball', 'teeball', 'jokgu', 'handball', 'dodgeball', 'crossfit', 'f45', 'zumba', 'dancesport', 'breaking', 'rafting', 'gateball'])
const T_DUEL = new Set(['badminton', 'tabletennis', 'tennis', 'softtennis', 'squash', 'racquetball', 'pickleball', 'padel', 'boxing', 'kickboxing', 'muaythai', 'jiujitsu', 'judo', 'taekwondo', 'hapkido', 'karate', 'kendo', 'fencing', 'wrestling', 'ssireum', 'mma', 'wushu'])

// Q3: 배움 스타일 — 루틴·피트니스 / 경기·승부 / 스킬·도전
const T_ROUTINE = new Set(['health', 'yoga', 'pilates', 'flyingyoga', 'balletfit', 'spinning', 'running', 'powerwalk', 'jumprope', 'stairs', 'rowing', 'swimming', 'crossfit', 'f45', 'zumba', 'calisthenics'])
const T_MATCH = new Set(['soccer', 'futsal', 'basketball', 'basketball3', 'volleyball', 'beachvolley', 'baseball', 'softball', 'jokgu', 'handball', 'dodgeball', 'badminton', 'tabletennis', 'tennis', 'softtennis', 'squash', 'racquetball', 'pickleball', 'padel', 'boxing', 'kickboxing', 'muaythai', 'ssireum', 'bowling', 'boccia', 'gateball'])
const T_SKILL = new Set(['climbing', 'trailrun', 'surfing', 'windsurf', 'sup', 'kayak', 'wakeboard', 'ski', 'snowboard', 'skating', 'inline', 'mtb', 'roadcycle', 'jiujitsu', 'judo', 'taekwondo', 'hapkido', 'karate', 'kendo', 'fencing', 'wushu', 'archery', 'gukgung', 'shooting', 'gymnastics', 'rhythmic', 'breaking', 'poledance', 'dancesport', 'golf', 'scuba', 'bungee', 'flyingyoga'])

// 종목 → 태그 집합 (Q1~Q3 + 장비는 cost로 판정)
export function sportTags(s) {
  const t = new Set()
  if (T_HEAL.has(s.id)) t.add('heal')
  if (T_BURN.has(s.id)) t.add('burn')
  if (T_HIT.has(s.id)) t.add('hit')
  if (T_OUT.has(s.id)) t.add('out')
  if (T_SOLO.has(s.id)) t.add('solo')
  if (T_GROUP.has(s.id)) t.add('group')
  if (T_DUEL.has(s.id)) t.add('duel')
  if (T_ROUTINE.has(s.id)) t.add('routine')
  if (T_MATCH.has(s.id)) t.add('match')
  if (T_SKILL.has(s.id)) t.add('skill')
  // 장비(Q5): cost low=장비 최소, mid=보통, high=풀장비
  t.add('gear-' + s.cost) // gear-low / gear-mid / gear-high
  return t
}

// 실외 전용(실내 불가) 종목 — Q4 '실내 필수' 시 제외
const OUTDOOR_ONLY = new Set(['hiking', 'trailrun', 'roadcycle', 'mtb', 'ski', 'snowboard', 'surfing', 'windsurf', 'sup', 'kayak', 'rafting', 'wakeboard', 'scuba', 'marathon', 'beachvolley', 'baseball', 'softball', 'soccer', 'jokgu'])
// 원정·시즌 종목 — Q7 '주1~2회 가볍게' 시 후순위
const TRIP_SEASON = new Set(['ski', 'snowboard', 'wakeboard', 'surfing', 'windsurf', 'scuba', 'mtb', 'marathon', 'trailrun', 'kayak', 'rafting'])

export function isOutdoorOnly(s) { return OUTDOOR_ONLY.has(s.id) }
export function isTripSeason(s) { return TRIP_SEASON.has(s.id) }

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
// ===== 7문항 진단 추천 로직 =====
// answers: { q1, q2, q3, q4, q5, q6, q7 }
//   q1: heal|burn|hit|out   q2: solo|group|duel   q3: routine|match|skill
//   q4: indoor|outdoor|any  q5: min|mid|any        q6: lv12|lv24|lv45   q7: light|mid|heavy
const Q6_RANGE = { lv12: [1, 2], lv24: [2, 4], lv45: [4, 5] }

export function recommendBy7Q(answers = {}, n = 3) {
  const { q1, q2, q3, q4, q5, q6, q7 } = answers

  // ---- 1차 하드 필터 ----
  let pool = sports.filter((s) => {
    if (q4 === 'indoor' && isOutdoorOnly(s)) return false              // 실내 필수 → 실외 전용 제외
    if (q6 && Q6_RANGE[q6]) {                                          // 강도 범위 매칭
      const [lo, hi] = Q6_RANGE[q6]
      if (s.intensity < lo || s.intensity > hi) return false
    }
    if (q5 === 'min' && s.cost === 'high') return false                // 장비 최소 → 풀장비 제외
    return true
  })
  let relaxed = false
  if (pool.length < n) {
    pool = sports.filter((s) => {
      if (q4 === 'indoor' && isOutdoorOnly(s)) return false
      if (q5 === 'min' && s.cost === 'high') return false
      return true
    })
    relaxed = true
  }
  if (pool.length < n) { pool = sports.slice(); relaxed = true }

  // ---- 2차 태그 점수 합산 ----
  // 비용(Q5)·강도(Q6) 같은 '생활조건'은 성향만큼 중요하다. 조건이 맞으면 크게 더하고,
  // 조건과 어긋나면(저비용 원하는데 비싸거나, 고른 강도대와 멀면) 감점해 상위 노출을 막는다.
  const q6Center = { lv12: 1.5, lv24: 3, lv45: 4.5 }[q6] // 사용자가 고른 강도대의 중심값
  // 10문항에서 넘어온 보조 성향 답(q1b 무드 / q2b 사람 / q3b 배움). 같은 축을 한 번 더
  // 물은 문항이라, 일치하면 추가 가점해 "두 문항이 같은 방향"일 때 그 태그를 더 강하게 반영한다.
  const { q1b, q2b, q3b } = answers
  const scored = pool.map((s) => {
    const tags = sportTags(s)
    let score = 0
    if (q1 && tags.has(q1)) score += 3   // 무드(가장 중요)
    if (q2 && tags.has(q2)) score += 2   // 사람
    if (q3 && tags.has(q3)) score += 2   // 배움
    if (q1b && tags.has(q1b)) score += 2 // 무드 보강 문항(Q4)
    if (q2b && tags.has(q2b)) score += 1 // 사람 보강 문항(Q6)
    if (q3b && tags.has(q3b)) score += 1 // 배움 보강 문항(Q5)

    // 비용(Q5) 조건: 일치하면 가점, 어긋나면 감점 (저비용인데 비싼 종목은 확실히 후순위)
    if (q5 === 'min') {
      if (s.cost === 'low') score += 3
      else if (s.cost === 'mid') score -= 1
      else if (s.cost === 'high') score -= 4
    } else if (q5 === 'mid') {
      if (s.cost === 'mid') score += 2
      else if (s.cost === 'low') score += 1
      else if (s.cost === 'high') score -= 2
    }
    // 강도(Q6) 조건: 고른 강도대 중심에서 멀수록 감점 (중급 강도를 입문 결과 상위에 못 올림)
    if (q6Center != null) score -= Math.abs(s.intensity - q6Center)

    if (q7 === 'light' && isTripSeason(s)) score -= 2  // 가볍게 → 원정·시즌 후순위
    return { s, score }
  })
  scored.sort((a, b) => (b.score - a.score) || a.s.id.localeCompare(b.s.id))

  const picked = []
  const usedCat = new Set()
  for (const cand of scored) {
    if (picked.length >= n) break
    if (!usedCat.has(cand.s.category)) { picked.push(cand); usedCat.add(cand.s.category); continue }
    // 카테고리 다양화를 위해 다른 후보를 끌어올리더라도, 점수 차가 크면(1.5 초과) 다양화보다
    // 조건 적합도(=점수)를 우선한다. 조건에 어긋나 점수가 낮은 종목이 '다양성' 핑계로 상위에
    // 올라오던 문제(F45 사례)를 막는다.
    const bestNew = scored.find((c) => !picked.includes(c) && !usedCat.has(c.s.category))
    if (!bestNew || cand.score - bestNew.score > 1.5) { picked.push(cand); usedCat.add(cand.s.category) }
  }
  for (const cand of scored) { if (picked.length >= n) break; if (!picked.includes(cand)) picked.push(cand) }

  return { list: picked.slice(0, n).map((x) => x.s), relaxed, reason: reasonLine(answers) }
}

// ===== 10문항 진단 추천 =====
// 10문항 답 { q1..q10 }을 받아 추천을 돌린다. 성향 6문항은 3개 축으로 묶어 7문항 로직에 넘긴다.
//   무드 : q1(주) + q4(보조 q1b)   사람 : q2(주) + q6(보조 q2b)   배움 : q3(주) + q5(보조 q3b)
//   조건 : q7→장소  q8→비용  q9→강도  q10→시간
// 7문항 전용으로 저장된 기존 프로필(q1~q7)도 그대로 동작하도록 폴백을 둔다.
export function recommendBy10Q(answers = {}, n = 3) {
  // 이미 7문항 형식(q1~q7만 있고 q8~q10 없음)이면 기존 로직으로 폴백.
  const isTenQ = answers.q10 != null || answers.q8 != null
  if (!isTenQ) return recommendBy7Q(answers, n)

  const mapped = {
    q1: answers.q1, q1b: answers.q4,   // 무드 (주 + 보조)
    q2: answers.q2, q2b: answers.q6,   // 사람 (주 + 보조)
    q3: answers.q3, q3b: answers.q5,   // 배움 (주 + 보조)
    q4: answers.q7,                    // 장소
    q5: answers.q8,                    // 비용
    q6: answers.q9,                    // 강도
    q7: answers.q10,                   // 시간
  }
  const res = recommendBy7Q(mapped, n)
  return { ...res, reason: reasonLine(mapped) }
}

// 결과 한 줄 이유: [Q1 무드] + [Q6 강도] 요약
const Q1_PHRASE = { heal: '조용히 숨 고르며 마음을 비우고', burn: '숨 차게 땀을 빼며 스트레스를 풀고', hit: '치고 주고받으며 짜릿하게 날리고', out: '밖으로 나가 탁 트인 기분을 느끼고' }
const Q6_PHRASE = { lv12: '다음 날 무리 없이 개운한', lv24: "'제대로 했다' 싶은", lv45: '한계까지 불태우는' }
export function reasonLine(answers = {}) {
  const a = Q1_PHRASE[answers.q1] || '나에게 맞게'
  const b = Q6_PHRASE[answers.q6] || ''
  return `${a} 싶고, ${b} 운동을 찾는 당신에게`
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
