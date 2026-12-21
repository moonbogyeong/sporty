// MBTI식 스포츠 성향 진단.
// 4개 축을 측정해 16유형(TYPE_NAMES) 중 하나로 판정하고, 같은 축으로 종목을 매칭한다.
//   social : 혼자(S) ↔ 함께(T)
//   power  : 차분(C) ↔ 격렬(P)
//   outdoor: 실내(I) ↔ 실외(O)
//   novel  : 보편(F) ↔ 이색(N)
//
// 모든 문항은 리커트 5점 척도. axis=기여 축, dir=+1이면 "매우 그렇다"가 축의 뒤쪽(T/P/O/N),
// dir=-1이면 앞쪽(S/C/I/F)으로 기여. 겹치지 않게 축마다 2문항씩.
export const SCALE_LABELS = ['매우 아니다', '아니다', '보통', '그렇다', '매우 그렇다']

export const questions = [
  // social (혼자 ↔ 함께)
  { q: '운동은 여럿이 함께할 때 더 즐겁고 오래 이어진다.', axis: 'social', dir: +1, scale: true },
  { q: '방해 없이 혼자 내 속도로 할 때 가장 집중이 잘된다.', axis: 'social', dir: -1, scale: true },
  // power (차분 ↔ 격렬)
  { q: '땀이 쏟아지고 심장이 뛰는 격렬한 운동이 끌린다.', axis: 'power', dir: +1, scale: true },
  { q: '호흡을 고르며 차분하게 몸을 다루는 운동이 좋다.', axis: 'power', dir: -1, scale: true },
  // outdoor (실내 ↔ 실외)
  { q: '탁 트인 야외에서 자연을 느끼며 움직이는 게 좋다.', axis: 'outdoor', dir: +1, scale: true },
  { q: '날씨와 상관없이 쾌적한 실내에서 하는 편이 좋다.', axis: 'outdoor', dir: -1, scale: true },
  // novel (보편 ↔ 이색)
  { q: '남들이 잘 안 하는 색다른 운동에 도전해 보고 싶다.', axis: 'novel', dir: +1, scale: true },
  { q: '익숙하고 접하기 쉬운 보편적인 운동이 마음 편하다.', axis: 'novel', dir: -1, scale: true },
]

// 조건 문항 (택1) — 추천 필터. 실력만 묻는다.
export const conditionQuestions = [
  { id: 'skill', q: '운동 경험은 어느 정도인가요?', a: [['거의 처음이에요 (입문)', 'beginner'], ['어느 정도 해봤어요 (중급)', 'inter'], ['상관없어요', 'any']] },
]

// 응답(answers: 척도 1~5 배열)을 4축 벡터(0~1)로 변환.
// 각 축 문항들의 (정규화 응답 × dir)을 평균 내 0.5 중심으로 모은다.
export function answersToAxes(answers) {
  const acc = { social: [], power: [], outdoor: [], novel: [] }
  questions.forEach((item, i) => {
    const v = Number(answers[i])
    if (!v) return
    const norm = (v - 1) / 4            // 0~1 (1→0, 5→1)
    const signed = item.dir === +1 ? norm : 1 - norm // dir 반영
    acc[item.axis].push(signed)
  })
  const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0.5)
  return { social: avg(acc.social), power: avg(acc.power), outdoor: avg(acc.outdoor), novel: avg(acc.novel) }
}
