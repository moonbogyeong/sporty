// SPORTY 종목 데이터 (Sprint 1: 프런트엔드 내 데이터, 2주차에 DynamoDB로 이전 예정)
export const sports = [
  {
    id: 'climbing',
    name: '클라이밍',
    category: '아웃도어',
    indoorOutdoor: '실내/실외',
    difficulty: 3,
    caloriesPerHour: 500,
    equipment: ['암벽화', '초크', '하네스(리드 시)'],
    description:
      '손과 발로 벽을 오르며 전신 근력과 집중력을 기르는 운동입니다. 실내 암장에서 안전하게 시작할 수 있습니다.',
  },
  {
    id: 'badminton',
    name: '배드민턴',
    category: '라켓',
    indoorOutdoor: '실내',
    difficulty: 2,
    caloriesPerHour: 450,
    equipment: ['라켓', '셔틀콕', '실내화'],
    description:
      '빠른 반응과 순발력을 기르는 라켓 스포츠입니다. 둘이서 쉽게 즐길 수 있어 입문자에게 좋습니다.',
  },
  {
    id: 'swimming',
    name: '수영',
    category: '수상',
    indoorOutdoor: '실내',
    difficulty: 3,
    caloriesPerHour: 600,
    equipment: ['수영복', '수경', '수모'],
    description:
      '관절 부담이 적어 전 연령에게 좋은 전신 유산소 운동입니다. 심폐지구력 향상에 효과적입니다.',
  },
  {
    id: 'running',
    name: '러닝',
    category: '아웃도어',
    indoorOutdoor: '실외',
    difficulty: 1,
    caloriesPerHour: 700,
    equipment: ['러닝화'],
    description:
      '장비가 거의 필요 없어 가장 쉽게 시작할 수 있는 운동입니다. 심폐지구력과 체지방 감소에 좋습니다.',
  },
  {
    id: 'tennis',
    name: '테니스',
    category: '라켓',
    indoorOutdoor: '실외',
    difficulty: 4,
    caloriesPerHour: 550,
    equipment: ['라켓', '테니스공', '테니스화'],
    description:
      '넓은 코트를 뛰며 즐기는 라켓 스포츠입니다. 기술 습득에 시간이 걸리지만 그만큼 성취감이 큽니다.',
  },
  {
    id: 'yoga',
    name: '요가',
    category: '피트니스',
    indoorOutdoor: '실내',
    difficulty: 1,
    caloriesPerHour: 250,
    equipment: ['요가매트', '편한 복장'],
    description:
      '유연성과 균형, 호흡을 다스리는 운동입니다. 운동 강도가 낮아 초보자도 부담 없이 시작할 수 있습니다.',
  },
  {
    id: 'soccer',
    name: '축구',
    category: '구기',
    indoorOutdoor: '실외',
    difficulty: 3,
    caloriesPerHour: 650,
    equipment: ['축구화', '정강이 보호대', '유니폼'],
    description:
      '팀워크와 체력을 함께 기르는 대표적인 단체 구기 종목입니다. 동호회 활동이 활발합니다.',
  },
  {
    id: 'cycling',
    name: '사이클링',
    category: '아웃도어',
    indoorOutdoor: '실외',
    difficulty: 2,
    caloriesPerHour: 500,
    equipment: ['자전거', '헬멧', '장갑'],
    description:
      '야외를 달리며 즐기는 유산소 운동입니다. 하체 근력과 지구력 향상에 좋고 이동 수단으로도 활용됩니다.',
  },
]

// 카테고리 목록(필터용)
export const categories = ['전체', ...new Set(sports.map((s) => s.category))]
