import { useEffect, useMemo, useState } from 'react'
import { fetchPlaces, fetchSaves, putSave, deleteSave, fetchVotes, voteFor, usingBackend } from './api.js'
import { questions, profiles, conditionQuestions } from './data/quiz.js'
import { sports as sportsCatalog, categories as sportCategories, recommend } from './data/sports.js'

const SPORT_CATEGORIES = [
  { icon: '🏀', name: '구기 스포츠', sub: '축구 · 농구 · 배구', cat: '구기' },
  { icon: '🎾', name: '라켓 스포츠', sub: '테니스 · 배드민턴 · 스쿼시', cat: '라켓' },
  { icon: '🥊', name: '투기·무술', sub: '복싱 · 유도 · 태권도', cat: '투기' },
  { icon: '🧗', name: '아웃도어', sub: '수영 · 클라이밍 · 사이클', cat: '아웃도어' },
  { icon: '🏋️', name: '피트니스', sub: '헬스 · 필라테스 · 요가', cat: '피트니스' },
]
const FILTERS = ['전체', '강습', '원데이 클래스', '대관']

// 카테고리별 색상 체계 (종목 아이콘을 색 블록으로 구분 — 종목마다 다른 그림 대신)
const CAT_STYLE = {
  피트니스: { bg: '#eaf6d6', fg: '#5a8a00', label: '피트' },
  구기:     { bg: '#ffe6d6', fg: '#c2561f', label: '구기' },
  라켓:     { bg: '#e0f0ff', fg: '#2b5fb3', label: '라켓' },
  투기:     { bg: '#ffe0e6', fg: '#c2325a', label: '투기' },
  아웃도어: { bg: '#e0f3ec', fg: '#1f8a66', label: '아웃' },
}
const catStyle = (cat) => CAT_STYLE[cat] || { bg: '#eee', fg: '#666', label: cat?.[0] || '?' }

// 유형(A~E)별 "왜 이 종목이 추천되는지" 이유 문장
const TYPE_REASON = {
  A: '목표를 세우고 기록으로 성취감을 느끼는 성향과 잘 맞아요',
  B: '나만의 속도로 꾸준히 이어가기 좋은 성향과 잘 맞아요',
  C: '다른 사람과 함께할 때 즐거운 성향과 잘 맞아요',
  D: '기술을 배우며 실력이 느는 걸 즐기는 성향과 잘 맞아요',
  E: '분위기와 새로운 경험을 중시하는 성향과 잘 맞아요',
}
function recommendReason(profileKey) {
  return TYPE_REASON[profileKey] || '당신의 성향과 잘 맞는 종목이에요'
}

// 생활조건 값을 한국어 라벨로 (결과 화면에 "내 조건" 요약 표시용)
const COND_LABEL = {
  place: { indoor: '실내 선호', outdoor: '야외 선호', any: '장소 무관' },
  budget: { low: '저예산', mid: '적당한 비용', any: '비용 무관' },
  time: { evening: '평일 저녁', weekend: '주말', any: '시간 유연' },
}
function conditionLabels(conditions) {
  return ['place', 'budget', 'time']
    .map((k) => COND_LABEL[k]?.[conditions[k]])
    .filter(Boolean)
}
// 사용자가 직접 고르는 지역 (GPS 자동 감지 안 함 → 위치 자동 노출 없음)
const REGIONS = ['지역 선택', '서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종', '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주']

// 지역 대표 좌표 (가장 가까운 지역 계산용)
const REGION_COORDS = {
  서울: { lat: 37.5665, lng: 126.9780 }, 부산: { lat: 35.1796, lng: 129.0756 },
  대구: { lat: 35.8714, lng: 128.6014 }, 인천: { lat: 37.4563, lng: 126.7052 },
  광주: { lat: 35.1595, lng: 126.8526 }, 대전: { lat: 36.3504, lng: 127.3845 },
  울산: { lat: 35.5384, lng: 129.3114 }, 세종: { lat: 36.4800, lng: 127.2890 },
  경기: { lat: 37.2750, lng: 127.0095 }, 강원: { lat: 37.8228, lng: 128.1555 },
  충북: { lat: 36.6357, lng: 127.4917 }, 충남: { lat: 36.6588, lng: 126.6728 },
  전북: { lat: 35.8203, lng: 127.1088 }, 전남: { lat: 34.8161, lng: 126.4630 },
  경북: { lat: 36.5760, lng: 128.5056 }, 경남: { lat: 35.2383, lng: 128.6924 },
  제주: { lat: 33.4996, lng: 126.5312 },
}

export default function App() {
  const [page, setPage] = useState('home')
  const [places, setPlaces] = useState([])
  const [selectedSport, setSelectedSport] = useState(null) // 종목 상세
  const [discoverCat, setDiscoverCat] = useState('전체')    // DISCOVER 카테고리 필터
  const [recommendedSports, setRecommendedSports] = useState([]) // 진단 추천 종목(카탈로그 기반)
  const [votes, setVotes] = useState({})                          // 종목별 투표 수 { sportId: count }

  // 진단 상태 (성향 6문항 + 조건 3문항 = 총 9문항)
  const allQuestions = useMemo(
    () => [...questions, ...conditionQuestions.map((c) => ({ q: c.q, a: c.a, cond: c.id }))],
    []
  )
  const [qIndex, setQIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [profileKey, setProfileKey] = useState(null)
  const [conditions, setConditions] = useState({}) // {place, budget, time}

  // 체험 검색/필터/저장
  const [filter, setFilter] = useState('전체')
  const [region, setRegion] = useState('지역 선택') // 사용자가 직접 선택
  const [term, setTerm] = useState('')
  const [saved, setSaved] = useState([]) // 저장된 체험 id 목록
  const [toast, setToast] = useState('')
  const [placesLoading, setPlacesLoading] = useState(true)

  // 처음 로드: 체험 목록 + 내 저장(진단결과/관심체험) 불러오기
  useEffect(() => {
    fetchPlaces()
      .then(setPlaces)
      .catch(() => setToast('체험 정보를 불러오지 못했습니다.'))
      .finally(() => setPlacesLoading(false))


    // 공유 링크(?result=A)로 들어온 경우 해당 결과 화면을 바로 연다
    const shared = new URLSearchParams(window.location.search).get('result')
    if (shared && ['A', 'B', 'C', 'D', 'E'].includes(shared)) {
      setProfileKey(shared)
      setRecommendedSports(recommend(shared, {}, 3))
      setPage('result')
    }

    fetchVotes().then(setVotes).catch(() => {})
    fetchSaves()
      .then((items) => {
        const profileItem = items.find((x) => x.sk === 'profile')
        if (profileItem) {
          const key = (profileItem.payload || profileItem.data)?.key || null
          setProfileKey(key)
          if (key) setRecommendedSports(recommend(key, {}, 3))
        }
        setSaved(items.filter((x) => x.sk.startsWith('place#')).map((x) => x.sk.slice('place#'.length)))
        setSavedSports(items.filter((x) => x.sk.startsWith('sport#')).map((x) => x.sk.slice('sport#'.length)))
      })
      .catch(() => {})
  }, [])

  function showToast(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 1900)
  }

  // --- 진단 ---
  function startQuiz(reset = false) {
    if (reset || answers.length === 0) { setQIndex(0); if (reset) setAnswers([]) }
    setPage('test')
  }
  function choose(v) {
    const next = [...answers]; next[qIndex] = v; setAnswers(next)
  }
  function nextQuestion() {
    if (!answers[qIndex]) { showToast('답변을 선택해 주세요.'); return }
    if (qIndex < allQuestions.length - 1) { setQIndex(qIndex + 1); return }

    // 마지막 문항 → 결과 계산
    // 1) 성향: 앞 6문항(A~E) 최빈값
    const counts = { A: 0, B: 0, C: 0, D: 0, E: 0 }
    answers.slice(0, questions.length).forEach((a) => { if (counts[a] != null) counts[a] += 1 })
    const top = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0]
    // 2) 조건: 뒤 3문항을 cond 키로 수집
    const cond = {}
    conditionQuestions.forEach((c, i) => { cond[c.id] = answers[questions.length + i] })
    setProfileKey(top)
    setConditions(cond)
    setRecommendedSports(recommend(top, cond, 3))
    putSave('profile', { key: top, conditions: cond })
      .then(() => showToast('진단 결과를 저장했어요. 마이페이지에서 다시 볼 수 있어요.'))
      .catch(() => {})
    setPage('result')
  }
  function prevQuestion() {
    if (qIndex > 0) setQIndex(qIndex - 1)
    else setPage('home')
  }

  // --- 체험 ---
  const visiblePlaces = useMemo(() => {
    const t = term.trim().toLowerCase()
    return places.filter((p) => {
      const regionOk = region === '지역 선택' || p.region === region
      const filterOk = filter === '전체' || p.type === filter || p.kind === filter
      const haystack = [p.name, p.sport, p.kind, p.type, p.region, p.operator]
        .filter(Boolean).join(' ').toLowerCase()
      const termOk = t === '' || haystack.includes(t)
      return regionOk && filterOk && termOk
    })
  }, [places, filter, term, region])

  // 두 좌표 사이 거리(km) — 하버사인 공식
  function distanceKm(a, b) {
    const R = 6371
    const dLat = ((b.lat - a.lat) * Math.PI) / 180
    const dLng = ((b.lng - a.lng) * Math.PI) / 180
    const s =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
    return Math.round(2 * R * Math.asin(Math.sqrt(s)))
  }

  // 선택한 지역 + 검색 종목(term)으로:
  //  - 선택 지역에 그 종목이 있으면 → "내 지역에 있어요"
  //  - 없으면 → 선택 지역 좌표 기준 가장 가까운 지역의 그 종목 시설 안내
  // (GPS·외부 서비스 없이 지역 좌표만 사용 → 항상 안정적으로 작동)
  const nearestInfo = useMemo(() => {
    if (region === '지역 선택' || !term.trim()) return null
    const t = term.trim().toLowerCase()
    const matching = places.filter(
      (p) => [p.sport, p.name].join(' ').toLowerCase().includes(t)
    )
    if (matching.length === 0) return { none: true }

    // 선택 지역에 있으면 바로 그것
    const inRegion = matching.find((p) => p.region === region)
    if (inRegion) return { nearest: inRegion, inMyRegion: true }

    // 없으면 선택 지역 좌표 기준 가장 가까운 시설
    const origin = REGION_COORDS[region]
    const withDist = matching
      .map((p) => ({ ...p, dist: origin ? distanceKm(origin, { lat: p.lat, lng: p.lng }) : null }))
      .sort((a, b) => (a.dist ?? 9999) - (b.dist ?? 9999))
    return { nearest: withDist[0], inMyRegion: false }
  }, [term, region, places])

  // 종목 투표 (1인당 최대 5종목)
  async function voteSport(sport) {
    const res = await voteFor(sport.id)
    if (res?.already) { showToast('이미 투표한 종목이에요.'); return }
    if (res?.limit) { showToast('투표는 1인당 5종목까지 가능해요.'); return }
    setVotes((prev) => ({ ...prev, [sport.id]: res.count }))
    showToast(`${sport.name}에 투표했어요! 👍`)
  }

  // 관심 종목 저장(토글) — DynamoDB(sport#id)에 저장
  const [savedSports, setSavedSports] = useState([]) // 저장한 종목 id
  function toggleSaveSport(sport) {
    if (savedSports.includes(sport.id)) {
      setSavedSports((p) => p.filter((x) => x !== sport.id))
      deleteSave(`sport#${sport.id}`).catch(() => {})
      showToast('관심 종목에서 뺐어요.')
    } else {
      setSavedSports((p) => [...p, sport.id])
      putSave(`sport#${sport.id}`, { id: sport.id, name: sport.name }).catch(() => {})
      showToast('관심 종목에 저장했어요. ⭐')
    }
  }

  // 인기 순위 (투표 많은 순 상위 5)
  const popularRanking = useMemo(() => {
    return Object.entries(votes)
      .map(([id, count]) => ({ sport: sportsCatalog.find((s) => s.id === id), count }))
      .filter((x) => x.sport)
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)
  }, [votes])

  function savePlace(id) {
    const place = places.find((p) => p.id === id)
    if (saved.includes(id)) {
      // 이미 저장됨 → 삭제(토글)
      setSaved(saved.filter((x) => x !== id))
      deleteSave(`place#${id}`).catch(() => {})
      showToast('저장을 해제했어요.')
    } else {
      setSaved([...saved, id])
      putSave(`place#${id}`, place || { id }).catch(() => {})
      showToast('관심 체험에 저장했어요.')
    }
  }
  // 결과를 URL로 공유 (로그인 없이 다른 기기에서도 같은 결과 열람 가능)
  function shareResult() {
    if (!profileKey) return
    const url = `${window.location.origin}${window.location.pathname}?result=${profileKey}`
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(
        () => showToast('결과 링크를 복사했어요. 친구에게 공유해 보세요!'),
        () => showToast(url)
      )
    } else {
      showToast(url)
    }
  }
  function exploreCat(cat) {
    setTerm(cat.includes('라켓') ? '라켓' : cat.includes('수상') ? '수상' : cat.includes('아웃') ? '클라이밍' : '필라테스')
    setFilter('전체')
    setPage('experience')
    if (region === '지역 선택') showToast('지역을 선택하면 그 지역 공공시설만 볼 수 있어요.')
  }

  const profile = profileKey ? profiles[profileKey] : null
  const savedPlaces = places.filter((p) => saved.includes(p.id))

  // 추천 공공시설: 추천 종목 + 생활 조건(장소·예산·시간)으로 점수화해 상위 3개
  const recommendedPlaces = useMemo(() => {
    if (!profile) return []
    const names = profile.sports.map(([, name]) => name)
    const scored = places.map((p) => {
      let score = 0
      // 종목 일치
      if (names.some((n) => n.includes(p.sport) || p.sport.includes(n))) score += 3
      // 조건 일치 (any이거나 일치하면 가점)
      if (!conditions.place || conditions.place === 'any' || p.place === conditions.place) score += 1
      if (!conditions.budget || conditions.budget === 'any' || p.budget === conditions.budget) score += 1
      if (!conditions.time || conditions.time === 'any' || p.time === conditions.time) score += 1
      return { ...p, _score: score }
    })
    return scored.sort((a, b) => b._score - a._score).slice(0, 3)
  }, [profile, places, conditions])

  return (
    <div className="phone">
      <header>
        <div className="logo">SPORTY<i /></div>
        <div className="header-right">FIND YOUR SPORT&nbsp; ↗</div>
      </header>

      <main>
        {/* 홈 */}
        {page === 'home' && (
          <section className="page active">
            <div className="hero">
              <div className="eyebrow">DISCOVER · FIND · EXPERIENCE</div>
              <h1>운동을 찾는 시간은 줄이고,<br />나에게 맞는 스포츠를.</h1>
              <p>무엇을 해야 할지 막막했다면, SPORTY와 함께 나에게 맞는 운동을 발견해 보세요.</p>
              <button className="primary" onClick={() => startQuiz()}>내 스포츠 찾기 <span>↗</span></button>
              <div className="hero-mark">S</div>
            </div>

            <div className="section-head"><h2>새로운 스포츠 발견</h2><span onClick={() => setPage('discover')} style={{ cursor: 'pointer' }}>종목 전체 보기 ↗</span></div>
            <div className="grid2">
              {SPORT_CATEGORIES.map((c, i) => (
                <div className="sport-card" key={c.name} onClick={() => { setSelectedSport(null); setDiscoverCat(c.cat); setPage('discover') }}>
                  {i === 0 && <span className="tag">인기</span>}
                  <div className="sport-icon">{c.icon}</div>
                  <strong>{c.name}</strong>
                  <small>{c.sub}</small>
                </div>
              ))}
            </div>

            <div className="promo">
              <div><strong>아직 어떤 운동이 맞을지 모르겠다면?</strong><p>간단한 성향 진단으로 시작해 보세요.</p></div>
              <button className="secondary" onClick={() => startQuiz()}>진단하기</button>
            </div>

            {/* 인기 종목 순위 (사용자 투표 집계) */}
            <div className="section-head"><h2>🔥 인기 종목 순위</h2><span>사용자 투표</span></div>
            {popularRanking.length ? (
              <div className="rank-list">
                {popularRanking.map((r, i) => (
                  <div className="rank-item" key={r.sport.id} onClick={() => { setSelectedSport(r.sport); setPage('discover') }}>
                    <span className={`rank-num rank-${i + 1}`}>{i + 1}</span>
                    <span className="rank-name">{r.sport.name}</span>
                    <span className="rank-meta">{r.sport.category}</span>
                    <span className="rank-votes">👍 {r.count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="panel saved-empty">아직 투표가 없어요. 종목 탐색에서 좋아하는 종목에 투표해 보세요!</div>
            )}

            <div className="section-head"><h2>SPORTY는 이렇게 써요</h2></div>
            <div className="steps">
              {[
                ['01', 'DISCOVER', '100가지 스포츠 종목을 둘러봐요', '🔍'],
                ['02', 'FIND MY SPORT', '성향·조건 진단으로 맞춤 추천받아요', '🎯'],
                ['03', 'SAVE', '관심 종목을 저장해 두고 다시 봐요', '⭐'],
                ['04', 'VOTE', '좋아하는 종목에 투표하고 순위를 봐요', '👍'],
              ].map(([no, title, desc, emoji]) => (
                <div className="step-card" key={no}>
                  <div className="step-top">
                    <span className="step-emoji">{emoji}</span>
                    <span className="step-badge">{no}</span>
                  </div>
                  <strong className="step-name">{title}</strong>
                  <span className="step-sub">{desc}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* DISCOVER 종목 탐색 */}
        {page === 'discover' && (
          <section className="page active">
            <div className="eyebrow">DISCOVER</div>
            <h1>다양한 스포츠<br />종목 둘러보기</h1>
            <p>100가지 종목을 카테고리별로 둘러보고, 눌러서 입문 난이도·장비·비용을 확인해 보세요.</p>
            {!selectedSport && (
              <div className="filters" style={{ marginTop: 10 }}>
                {sportCategories.map((c) => (
                  <button key={c} className={`filter ${discoverCat === c ? 'active' : ''}`} onClick={() => setDiscoverCat(c)}>{c}</button>
                ))}
              </div>
            )}
            {selectedSport ? (
              <div className="detail-card">
                <div className="row">
                  <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="sc2-badge" style={{ background: catStyle(selectedSport.category).bg, color: catStyle(selectedSport.category).fg }}>{catStyle(selectedSport.category).label}</span>
                    {selectedSport.name}
                  </h2>
                  <button className="secondary" style={{ padding: '7px 9px' }} onClick={() => setSelectedSport(null)}>← 목록</button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '12px 0 18px' }}>
                  <span className="pill">{selectedSport.category}</span>
                  <span className="pill">{selectedSport.indoorOutdoor}</span>
                  <span className="pill">{['', '입문', '초급', '중급', '상급', '전문'][selectedSport.difficulty]}</span>
                </div>

                {/* 난이도 게이지 */}
                <div className="gauge-row">
                  <span className="gauge-label">입문 난이도</span>
                  <div className="gauge">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span key={n} className={`gauge-seg ${n <= selectedSport.difficulty ? 'on' : ''}`} />
                    ))}
                  </div>
                  <span className="gauge-val">{['', '아주 쉬움', '쉬움', '보통', '어려움', '전문적'][selectedSport.difficulty]}</span>
                </div>

                {/* 스탯 카드 2개 */}
                <div className="stat-grid" style={{ marginTop: 14 }}>
                  <div className="stat">
                    <b>🔥 {selectedSport.caloriesPerHour}</b>
                    <small>시간당 칼로리 (kcal)</small>
                  </div>
                  <div className="stat">
                    <b>💰 {selectedSport.difficulty <= 1 ? '낮음' : selectedSport.difficulty <= 3 ? '보통' : '다소 높음'}</b>
                    <small>예상 입문 비용</small>
                  </div>
                </div>

                {/* 필요 장비 칩 */}
                <div style={{ marginTop: 16 }}>
                  <div className="gauge-label" style={{ marginBottom: 8 }}>🎒 필요 장비</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {(selectedSport.equipment || []).map((eq) => (
                      <span key={eq} className="equip-chip">{eq}</span>
                    ))}
                  </div>
                </div>

                {/* 저장 + 투표 버튼 */}
                <div style={{ display: 'flex', gap: 8, marginTop: 18 }}>
                  <button
                    className="secondary"
                    style={{ flex: 1, padding: 14, fontSize: 14, fontWeight: 800 }}
                    onClick={() => toggleSaveSport(selectedSport)}
                  >
                    {savedSports.includes(selectedSport.id) ? '⭐ 저장됨' : '☆ 관심 저장'}
                  </button>
                  <button className="vote-btn" style={{ flex: 1, marginTop: 0 }} onClick={() => voteSport(selectedSport)}>
                    👍 투표 {votes[selectedSport.id] ? `(${votes[selectedSport.id]})` : ''}
                  </button>
                </div>

                <p style={{ marginTop: 12, fontSize: 12, color: '#858b81' }}>입문 난이도·장비·비용은 일반적인 기준이며 시작 방식에 따라 다를 수 있어요.</p>
              </div>
            ) : (
              <div className="grid2" style={{ marginTop: 14 }}>
                {sportsCatalog
                  .filter((s) => discoverCat === '전체' || s.category === discoverCat)
                  .map((s) => (
                    <button className="sport-card2" key={s.id} style={{ '--cat-color': catStyle(s.category).fg }} onClick={() => setSelectedSport(s)}>
                      <div className="sc2-top">
                        <span className="sc2-badge" style={{ background: catStyle(s.category).bg, color: catStyle(s.category).fg }}>{catStyle(s.category).label}</span>
                        <span className="sc2-io">{s.indoorOutdoor}</span>
                      </div>
                      <strong className="sc2-name">{s.name}</strong>
                      <span className="sc2-cat">{s.category}</span>
                      <div className="sc2-gauge">
                        {[1,2,3,4,5].map((n) => (
                          <span key={n} className={`sc2-seg ${n <= s.difficulty ? 'on' : ''}`} />
                        ))}
                      </div>
                    </button>
                  ))}
              </div>
            )}
            <div className="promo" style={{ marginTop: 14 }}>
              <div><strong>어떤 종목이 나에게 맞을까?</strong><p>성향 진단으로 맞춤 추천을 받아보세요.</p></div>
              <button className="secondary" onClick={() => startQuiz()}>진단하기</button>
            </div>
          </section>
        )}

        {/* 진단 */}
        {page === 'test' && (
          <section className="page active">
            <div className="eyebrow">FIND MY SPORT</div>
            <h1>{qIndex < questions.length ? '나의 운동 성향을' : '나의 생활 조건을'}<br />{qIndex < questions.length ? '알아볼까요?' : '알려주세요'}</h1>
            <p>{qIndex < questions.length ? '평소 나의 취향과 가까운 답을 선택해 주세요.' : '조건에 맞는 공공 체육시설을 추천해 드려요.'}</p>
            <div className="progress progress--big"><span style={{ width: `${((qIndex + 1) / allQuestions.length) * 100}%` }} /></div>
            <div className="row">
              <span className="pill">QUESTION {qIndex + 1} / {allQuestions.length} · {Math.round(((qIndex + 1) / allQuestions.length) * 100)}%</span>
              <span className={`pill ${qIndex < questions.length ? 'pill--type' : 'pill--cond'}`}>{qIndex < questions.length ? '🧭 성향' : '📍 생활 조건'}</span>
            </div>

            <div className="quiz-box">
              <div className="quiz-q">{allQuestions[qIndex].q}</div>
              <div className="options">
                {allQuestions[qIndex].a.map(([t, v], i) => (
                  <button key={String(v)} className={`option2 ${answers[qIndex] === v ? 'selected' : ''}`} onClick={() => choose(v)}>
                    <span className="opt-badge">{['①','②','③','④','⑤'][i]}</span>
                    <span className="opt-text">{t}</span>
                    {answers[qIndex] === v && <span className="opt-check">✓</span>}
                  </button>
                ))}
              </div>
            </div>
            <div className="row" style={{ marginTop: 22 }}>
              <button className="secondary" onClick={prevQuestion}>이전</button>
              <button className="primary" onClick={nextQuestion}>
                {qIndex === allQuestions.length - 1 ? '결과 확인하기 ↗' : '다음 질문 →'}
              </button>
            </div>
            <p className="note">※ 이 진단은 서비스 기획을 위한 체험용 성향 분류이며, 과학적으로 검증된 심리검사나 의학적 진단이 아닙니다.</p>
          </section>
        )}

        {/* 결과 */}
        {page === 'result' && profile && (
          <section className="page active">
            <div className="eyebrow">YOUR SPORTY PROFILE</div>
            <div className="result-bubble">{profile.emoji}</div>
            <div className="result-title">{profile.name}</div>
            <p>{profile.desc}</p>
            {conditionLabels(conditions).length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
                {conditionLabels(conditions).map((label) => (
                  <span className="pill" key={label}>✓ {label}</span>
                ))}
              </div>
            )}
            <div className="section-head"><h2>이런 스포츠를 추천해요</h2><span>FOR YOU</span></div>
            <div className="rec-cards">
              {(recommendedSports.length ? recommendedSports : []).map((s, i) => (
                <div
                  className="rec-card2"
                  key={s.id}
                  style={{ '--cat-color': catStyle(s.category).fg }}
                  onClick={() => { setSelectedSport(s); setPage('discover') }}
                >
                  <div className={`rec-rank2 rank-${i + 1}`}>{i + 1}</div>
                  <div className="rec-body">
                    <div className="rec-head">
                      <strong className="rec-sname">{s.name}</strong>
                      <span className="sc2-badge" style={{ background: catStyle(s.category).bg, color: catStyle(s.category).fg }}>{catStyle(s.category).label}</span>
                    </div>
                    <div className="rec-meta2">
                      <span>{s.indoorOutdoor}</span>
                      <span className="rec-gauge">
                        {[1,2,3,4,5].map((n) => <span key={n} className={`sc2-seg ${n <= s.difficulty ? 'on' : ''}`} style={{ width: 14 }} />)}
                      </span>
                    </div>
                    <p className="rec-why">💡 {recommendReason(profileKey)}</p>
                  </div>
                  <span className="rec-more">자세히 ↗</span>
                </div>
              ))}
            </div>

            {/* 결과 공유 */}
            <button
              className="secondary"
              style={{ width: '100%', marginTop: 14 }}
              onClick={shareResult}
            >
              🔗 결과 링크 복사하기
            </button>

            <div className="promo">
              <div><strong>추천 종목이 궁금하다면?</strong><p>종목별 입문 난이도·장비·비용을 확인해 보세요.</p></div>
              <button className="secondary" onClick={() => { setSelectedSport(null); setPage('discover') }}>종목 자세히 보기</button>
            </div>
            <button className="secondary" style={{ width: '100%', marginTop: 12 }} onClick={() => startQuiz(true)}>진단 다시 하기</button>
          </section>
        )}

        {/* 체험(제거됨) */}
        {false && page === 'experience' && (
          <section className="page active">
            <div className="eyebrow">EXPERIENCE</div>
            <h1>지역에서<br />직접 경험하기</h1>
            <p>지역과 종목을 선택하면, 그 지역의 공공 체육시설을 안내하고 없으면 가장 가까운 지역을 알려드려요.</p>
            <select className="search" value={region} onChange={(e) => setRegion(e.target.value)} style={{ appearance: 'auto' }}>
              {REGIONS.map((r) => <option key={r} value={r}>{r === '지역 선택' ? '📍 지역 선택 (예: 서울)' : r}</option>)}
            </select>
            <input className="search" placeholder="종목 또는 시설명 검색 (예: 수영, 청소년수련관)" value={term} onChange={(e) => setTerm(e.target.value)} />
            <div className="filters">
              {FILTERS.map((f) => (
                <button key={f} className={`filter ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
              ))}
            </div>
            <div className="row" style={{ margin: '4px 0 12px' }}>
              <b style={{ fontSize: 12 }}>공공 체육시설</b><span className="pill">공식 정보 연결</span>
            </div>

            {/* 내 위치 기반 종목 검색 안내 */}
            {nearestInfo && (
              <div className="panel" style={{ marginBottom: 12 }}>
                {nearestInfo.none ? (
                  <p>"{term}" 관련 등록 시설이 없어요. 아래 네이버 지도에서 찾아보세요.</p>
                ) : nearestInfo.inMyRegion ? (
                  <>
                    <h3 style={{ margin: 0 }}>✅ 내 주변에 "{term}" 할 수 있는 곳이 있어요!</h3>
                    <p style={{ marginTop: 6 }}>{nearestInfo.nearest.emoji} {nearestInfo.nearest.name} · {nearestInfo.nearest.region}</p>
                    <a className="link-btn" style={{ display: 'inline-block', marginTop: 8, textDecoration: 'none' }} href={nearestInfo.nearest.link} target="_blank" rel="noreferrer">네이버 지도에서 보기 ↗</a>
                  </>
                ) : (
                  <>
                    <h3 style={{ margin: 0 }}>근처에는 없지만, 가장 가까운 곳은…</h3>
                    <p style={{ marginTop: 6 }}>{nearestInfo.nearest.emoji} {nearestInfo.nearest.name} · {nearestInfo.nearest.region} <b>(약 {nearestInfo.nearest.dist}km)</b></p>
                    <a className="link-btn" style={{ display: 'inline-block', marginTop: 8, textDecoration: 'none' }} href={nearestInfo.nearest.link} target="_blank" rel="noreferrer">네이버 지도에서 보기 ↗</a>
                  </>
                )}
              </div>
            )}
            {placesLoading ? (
              <div className="panel saved-empty">공공시설 정보를 불러오는 중이에요...</div>
            ) : visiblePlaces.length ? (
              visiblePlaces.map((p) => (
                <div className="place" key={p.id}>
                  <div className="place-top">
                    <div><strong>{p.emoji} {p.name}</strong><p>{p.operator} · {p.sport}</p></div>
                    <button className="secondary" style={{ padding: '7px 9px' }} onClick={() => savePlace(p.id)}>{saved.includes(p.id) ? '♥ 저장됨' : '♡ 저장'}</button>
                  </div>
                  <div className="place-meta"><span>{p.kind}</span><span>{p.type}</span><span>{p.region} 지역</span></div>
                  <div className="place-actions">
                    <div><div className="price">{p.price}</div><p>{p.desc}</p></div>
                    {p.link ? (
                      <a className="link-btn" style={{ textDecoration: 'none' }} href={p.link} target="_blank" rel="noreferrer">공식 정보 ↗</a>
                    ) : (
                      <button className="link-btn" onClick={() => showToast('공식 페이지 정보를 준비 중이에요.')}>정보 보기 ↗</button>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="panel saved-empty">
                {region === '지역 선택'
                  ? '등록된 시설 중 조건에 맞는 곳이 없어요. 아래에서 네이버 지도로 바로 찾아보세요.'
                  : `SPORTY에 등록된 ${region} 지역 "${term || filter}" 시설이 아직 없어요. 네이버 지도에서 실제 시설(공공·민간)을 찾아보세요.`}
                <br />
                <a
                  className="link-btn"
                  style={{ display: 'inline-block', marginTop: 12, textDecoration: 'none' }}
                  href={`https://map.naver.com/p/search/${encodeURIComponent(((region !== '지역 선택' ? region + ' ' : '') + (term || '체육시설')).trim())}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  🗺️ 네이버 지도에서 "{(region !== '지역 선택' ? region + ' ' : '') + (term || '체육시설')}" 찾기
                </a>
                <br />
                <button
                  className="secondary"
                  style={{ marginTop: 10 }}
                  onClick={() => { setTerm(''); setFilter('전체'); setRegion('지역 선택') }}
                >
                  필터 초기화
                </button>
              </div>
            )}
            <p className="note">전국 공공 체육시설(국민체육센터·청소년수련관·구민체육센터 등)의 유형별 안내입니다. 구체적인 지점·운영시간·요금·예약은 공공데이터포털(data.go.kr) 및 각 지자체 공식 페이지에서 확인하세요. 종목·운영 여부는 시설마다 다를 수 있습니다.</p>
          </section>
        )}

        {/* 마이 */}
        {page === 'mypage' && (
          <section className="page active">
            <div className="eyebrow">MY SPORTY</div>
            <h1>나의 스포츠 기록</h1>
            <p>진단 결과와 관심 스포츠를 이곳에서 확인할 수 있어요.</p>
            <div className="section-head"><h2>최근 진단 결과</h2></div>
            <div className="panel">
              {profile ? (
                <>
                  <div className="row">
                    <div><span className="pill">MY TYPE</span><h3 style={{ marginTop: 10 }}>{profile.name}</h3><p>{profile.desc}</p></div>
                    <div style={{ fontSize: 35 }}>{profile.emoji}</div>
                  </div>
                  <button className="secondary" style={{ width: '100%', marginTop: 14 }} onClick={() => startQuiz(true)}>다시 진단하기</button>
                </>
              ) : (
                <>
                  <div className="saved-empty">아직 진단 결과가 없어요.<br />나에게 맞는 스포츠를 찾아보세요.</div>
                  <button className="primary" style={{ width: '100%', marginTop: 16 }} onClick={() => startQuiz()}>성향 진단 시작</button>
                </>
              )}
            </div>
            <div className="section-head"><h2>⭐ 관심 종목</h2><span>{savedSports.length} 저장</span></div>
            {savedSports.length ? (
              savedSports
                .map((id) => sportsCatalog.find((s) => s.id === id))
                .filter(Boolean)
                .map((s) => (
                  <div className="recommend" style={{ marginBottom: 8, cursor: 'pointer' }} key={s.id} onClick={() => { setSelectedSport(s); setPage('discover') }}>
                    <div className="emoji">⭐</div>
                    <div><strong>{s.name}</strong><small>{s.category} · {s.indoorOutdoor} · 난이도 {'★'.repeat(s.difficulty)}</small></div>
                    <button className="secondary" style={{ marginLeft: 'auto', padding: '7px 9px' }} onClick={(e) => { e.stopPropagation(); toggleSaveSport(s) }}>해제</button>
                  </div>
                ))
            ) : (
              <div className="panel saved-empty">종목 탐색에서 ☆ 관심 저장을 누르면 여기에 표시돼요.</div>
            )}
            <div className="section-head"><h2>SPORTY가 지향하는 것</h2></div>
            <div className="panel">
              <h3>운동을 시작하는 첫 단계를 더 쉽게</h3>
              <p>SPORTY는 개인의 성향과 시간·예산·지역 등 생활 조건을 고려해 스포츠를 제안하고, 실제 체험 정보까지 연결하는 것을 목표로 합니다.</p>
            </div>
          </section>
        )}
      </main>

      <nav className="bottom-nav">
        <button className={`nav-btn ${page === 'home' ? 'active' : ''}`} onClick={() => setPage('home')}><b>⌂</b>홈</button>
        <button className={`nav-btn ${page === 'test' ? 'active' : ''}`} onClick={() => startQuiz()}><b>◉</b>성향 진단</button>
        <button className={`nav-btn ${page === 'discover' ? 'active' : ''}`} onClick={() => { setSelectedSport(null); setPage('discover') }}><b>⌖</b>종목 탐색</button>
        <button className={`nav-btn ${page === 'mypage' ? 'active' : ''}`} onClick={() => setPage('mypage')}><b>○</b>마이</button>
      </nav>

      <div className={`toast ${toast ? 'show' : ''}`}>{toast}</div>
      <div style={{ display: 'none' }}>{usingBackend ? 'DynamoDB 연결됨' : '로컬 데이터'}</div>
    </div>
  )
}
