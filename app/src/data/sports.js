// SPORTY 종목 데이터
// traits: 추천 매칭용 성향 태그 (테스트 답변과 비교해 점수 계산)
//   place: indoor | outdoor | both
//   social: solo | team | both
//   intensity: 1(낮음)~5(높음)
//   difficulty: 1(쉬움)~5(어려움)
//   budget: low | mid | high  (시작 비용/장비 부담)
export const sports = [
  { id: 'running',   name: '러닝',     category: '아웃도어', indoorOutdoor: '실외',      difficulty: 1, caloriesPerHour: 700, equipment: ['러닝화'],
    traits: { place: 'outdoor', social: 'solo', intensity: 4, difficulty: 1, budget: 'low' } },
  { id: 'yoga',      name: '요가',     category: '피트니스', indoorOutdoor: '실내',      difficulty: 1, caloriesPerHour: 250, equipment: ['요가매트'],
    traits: { place: 'indoor', social: 'solo', intensity: 2, difficulty: 1, budget: 'low' } },
  { id: 'badminton', name: '배드민턴', category: '라켓',     indoorOutdoor: '실내',      difficulty: 2, caloriesPerHour: 450, equipment: ['라켓', '셔틀콕'],
    traits: { place: 'indoor', social: 'team', intensity: 3, difficulty: 2, budget: 'low' } },
  { id: 'swimming',  name: '수영',     category: '수상',     indoorOutdoor: '실내',      difficulty: 3, caloriesPerHour: 600, equipment: ['수영복', '수경'],
    traits: { place: 'indoor', social: 'solo', intensity: 4, difficulty: 3, budget: 'mid' } },
  { id: 'cycling',   name: '사이클링', category: '아웃도어', indoorOutdoor: '실외',      difficulty: 2, caloriesPerHour: 500, equipment: ['자전거', '헬멧'],
    traits: { place: 'outdoor', social: 'both', intensity: 3, difficulty: 2, budget: 'high' } },
  { id: 'climbing',  name: '클라이밍', category: '아웃도어', indoorOutdoor: '실내/실외', difficulty: 3, caloriesPerHour: 500, equipment: ['암벽화', '초크'],
    traits: { place: 'both', social: 'solo', intensity: 4, difficulty: 3, budget: 'mid' } },
  { id: 'soccer',    name: '축구',     category: '구기',     indoorOutdoor: '실외',      difficulty: 3, caloriesPerHour: 650, equipment: ['축구화', '유니폼'],
    traits: { place: 'outdoor', social: 'team', intensity: 5, difficulty: 3, budget: 'mid' } },
  { id: 'tennis',    name: '테니스',   category: '라켓',     indoorOutdoor: '실외',      difficulty: 4, caloriesPerHour: 550, equipment: ['라켓', '테니스공'],
    traits: { place: 'outdoor', social: 'team', intensity: 4, difficulty: 4, budget: 'high' } },
]

export const categories = ['전체', ...new Set(sports.map((s) => s.category))]

// 성향 테스트 5문항. 각 선택지는 추천 점수 계산에 쓰이는 값을 가진다.
export const questions = [
  {
    id: 'place',
    text: '운동은 주로 어디서 하고 싶나요?',
    options: [
      { label: '실내에서', value: 'indoor' },
      { label: '야외에서', value: 'outdoor' },
      { label: '상관없어요', value: 'both' },
    ],
  },
  {
    id: 'social',
    text: '혼자 vs 함께, 어느 쪽이 좋나요?',
    options: [
      { label: '혼자 집중', value: 'solo' },
      { label: '여럿이 함께', value: 'team' },
      { label: '둘 다 좋아요', value: 'both' },
    ],
  },
  {
    id: 'intensity',
    text: '원하는 운동 강도는?',
    options: [
      { label: '가볍게 (낮음)', value: 2 },
      { label: '적당히 (보통)', value: 3 },
      { label: '빡세게 (높음)', value: 5 },
    ],
  },
  {
    id: 'difficulty',
    text: '배우기 난이도는 어느 정도가 좋나요?',
    options: [
      { label: '쉽게 시작', value: 1 },
      { label: '적당한 도전', value: 3 },
      { label: '어려워도 OK', value: 4 },
    ],
  },
  {
    id: 'budget',
    text: '장비·비용 부담은 어느 정도까지?',
    options: [
      { label: '최소한으로', value: 'low' },
      { label: '적당히', value: 'mid' },
      { label: '상관없어요', value: 'high' },
    ],
  },
]

// 답변(answers: {place, social, intensity, difficulty, budget})을 받아
// 각 종목과의 적합도 점수를 매기고 상위 N개를 반환한다.
export function recommend(sports, answers, topN = 3) {
  const budgetRank = { low: 1, mid: 2, high: 3 }

  const scored = sports.map((s) => {
    const t = s.traits
    let score = 0

    // 장소: 일치 +2, both면 +1
    if (answers.place === 'both' || t.place === 'both') score += 1
    if (t.place === answers.place) score += 2

    // 함께/혼자: 일치 +2, both면 +1
    if (answers.social === 'both' || t.social === 'both') score += 1
    if (t.social === answers.social) score += 2

    // 강도: 가까울수록 높은 점수 (차이 0~4 → 3~ -1)
    score += 3 - Math.abs(t.intensity - answers.intensity)

    // 난이도: 가까울수록 높은 점수
    score += 3 - Math.abs(t.difficulty - answers.difficulty)

    // 예산: 사용자가 감당 가능한 범위 이내면 +2, 넘으면 감점
    const diff = budgetRank[t.budget] - budgetRank[answers.budget]
    score += diff <= 0 ? 2 : -diff

    return { ...s, score }
  })

  return scored.sort((a, b) => b.score - a.score).slice(0, topN)
}
