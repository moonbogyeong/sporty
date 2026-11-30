// 체험(공공 체육시설) 로컬 폴백 데이터 (백엔드 미연결 시 사용)
// 국가·지자체가 운영하는 공공 체육시설 유형 중심. 세부 정보는 공식 페이지에서 확인.
export const places = [
  { id: '1', name: '국민체육센터 수영장', kind: '공공시설', type: '강습', sport: '수영', operator: '지자체·국민체육진흥공단', area: '전국 (지자체별 운영)', price: '지자체별 상이 (공식 확인)', desc: '전국 지자체가 운영하는 국민체육센터의 수영 강습·자유수영', link: 'https://www.data.go.kr/data/15021148/standard.do', emoji: '🏊' },
  { id: '2', name: '청소년수련관 다목적체육관', kind: '공공시설', type: '강습', sport: '배드민턴', operator: '지자체·여성가족부 소관', area: '전국 (시·군·구별 운영)', price: '프로그램별 상이 (공식 확인)', desc: '청소년수련관의 배드민턴·탁구 등 생활체육 프로그램', link: 'https://www.youth.go.kr', emoji: '🏸' },
  { id: '3', name: '구립 테니스장', kind: '공공시설', type: '강습', sport: '테니스', operator: '지자체 시설관리공단', area: '전국 (구·시립)', price: '코트 대관료 + 강습료 별도 (공식 확인)', desc: '지자체가 운영하는 공공 테니스 코트 및 초급 레슨', link: 'https://www.data.go.kr', emoji: '🎾' },
  { id: '4', name: '국민체육센터 피트니스·필라테스', kind: '공공시설', type: '강습', sport: '필라테스', operator: '지자체·국민체육진흥공단', area: '전국 (지자체별 운영)', price: '회원제·프로그램별 (공식 확인)', desc: '공공 국민체육센터의 헬스·필라테스·GX 프로그램', link: 'https://www.kspo.or.kr', emoji: '🧘' },
  { id: '5', name: '공공 생활체육 클라이밍장', kind: '공공시설', type: '원데이 클래스', sport: '클라이밍', operator: '지자체 생활SOC', area: '전국 (일부 지자체)', price: '입장료·강습료 별도 (공식 확인)', desc: '생활SOC로 조성된 공공 인공암벽장의 입문 체험', link: 'https://www.data.go.kr', emoji: '🧗' },
  { id: '6', name: '구민체육센터 다목적실 (요가·GX)', kind: '공공시설', type: '강습', sport: '요가', operator: '지자체 시설관리공단', area: '전국 (구·시립)', price: '분기 등록제 (공식 확인)', desc: '구민체육센터의 요가·필라테스 등 생활체육 강습', link: 'https://www.data.go.kr', emoji: '🧘' },
  { id: '7', name: '국민체육센터 실내빙상장', kind: '공공시설', type: '강습', sport: '스케이트', operator: '지자체·국민체육진흥공단', area: '전국 (일부 지자체)', price: '입장료·대여료 별도 (공식 확인)', desc: '공공 실내빙상장의 자유 스케이팅 및 강습', link: 'https://www.kspo.or.kr', emoji: '⛸️' },
  { id: '8', name: '공공 체육관 농구·배구 대관', kind: '공공시설', type: '대관', sport: '농구', operator: '지자체 시설관리공단', area: '전국 (구·시립)', price: '대관료 (공식 확인)', desc: '국민체육센터·구민체육관의 구기 종목 대관', link: 'https://www.data.go.kr', emoji: '🏀' },
]
