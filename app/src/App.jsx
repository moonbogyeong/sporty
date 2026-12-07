import { useEffect, useMemo, useState } from 'react'
import { fetchPlaces, fetchSports, fetchSaves, putSave, deleteSave, usingBackend } from './api.js'
import { questions, profiles, conditionQuestions } from './data/quiz.js'

const SPORT_CATEGORIES = [
  { icon: '🏄', name: '수상 스포츠', sub: '서핑 · 패들보드 · 카약' },
  { icon: '🎾', name: '라켓 스포츠', sub: '테니스 · 배드민턴 · 스쿼시' },
  { icon: '🧗', name: '아웃도어', sub: '클라이밍 · 등산 · 러닝' },
  { icon: '🏋️', name: '피트니스', sub: '헬스 · 필라테스 · 요가' },
]
const FILTERS = ['전체', '강습', '원데이 클래스', '대관']

// 유형(A~E)별 "왜 이 종목이 추천되는지" 이유 문장
const TYPE_REASON = {
  A: '목표를 세우고 기록으로 성취감을 느끼는 성향과 잘 맞아요',
  B: '나만의 속도로 꾸준히 이어가기 좋은 성향과 잘 맞아요',
  C: '다른 사람과 함께할 때 즐거운 성향과 잘 맞아요',
  D: '기술을 배우며 실력이 느는 걸 즐기는 성향과 잘 맞아요',
  E: '분위기와 새로운 경험을 중시하는 성향과 잘 맞아요',
}
function recommendReason(profileKey, sub) {
  return `${TYPE_REASON[profileKey] || '당신의 성향과 잘 맞는 종목이에요'} (${sub})`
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

export default function App() {
  const [page, setPage] = useState('home')
  const [places, setPlaces] = useState([])
  const [sports, setSports] = useState([])         // DISCOVER용 종목 목록
  const [selectedSport, setSelectedSport] = useState(null) // 종목 상세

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
  const [myLocation, setMyLocation] = useState(null)   // 화면에 표시할 내 위치 글씨
  const [myCoords, setMyCoords] = useState(null)        // 내 좌표 {lat,lng} (거리 계산용)
  const [locating, setLocating] = useState(false)       // 위치 확인 중

  // 처음 로드: 체험 목록 + 내 저장(진단결과/관심체험) 불러오기
  useEffect(() => {
    fetchPlaces()
      .then(setPlaces)
      .catch(() => setToast('체험 정보를 불러오지 못했습니다.'))
      .finally(() => setPlacesLoading(false))
    fetchSports().then(setSports).catch(() => {})

    // 공유 링크(?result=A)로 들어온 경우 해당 결과 화면을 바로 연다
    const shared = new URLSearchParams(window.location.search).get('result')
    if (shared && ['A', 'B', 'C', 'D', 'E'].includes(shared)) {
      setProfileKey(shared)
      setPage('result')
    }

    fetchSaves()
      .then((items) => {
        const profileItem = items.find((x) => x.sk === 'profile')
        if (profileItem) setProfileKey((profileItem.payload || profileItem.data)?.key || null)
        setSaved(items.filter((x) => x.sk.startsWith('place#')).map((x) => x.sk.slice('place#'.length)))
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

  // 내 위치 + 검색 종목(term)으로: 내 지역에 있으면 그것, 없으면 전국에서 가장 가까운 시설
  const nearestInfo = useMemo(() => {
    if (!myCoords || !term.trim()) return null
    const t = term.trim().toLowerCase()
    const matching = places.filter(
      (p) => [p.sport, p.name].join(' ').toLowerCase().includes(t)
    )
    if (matching.length === 0) return { none: true }
    const withDist = matching
      .map((p) => ({ ...p, dist: distanceKm(myCoords, { lat: p.lat, lng: p.lng }) }))
      .sort((a, b) => a.dist - b.dist)
    const nearest = withDist[0]
    const inMyRegion = region !== '지역 선택' && nearest.region === region
    return { nearest, inMyRegion }
  }, [myCoords, term, region, places])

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

  // 내 주변 찾기: 버튼을 누를 때만 위치를 1회 사용(자동 수집 안 함).
  // 좌표를 주소로 바꿔 화면에 "현재 위치"를 글씨로 보여주고,
  // 그 지역(시/도)을 자동 선택해 앱 안에서 해당 지역 시설을 바로 보여준다.
  const SIDO_MAP = {
    '서울': '서울', '부산': '부산', '대구': '대구', '인천': '인천', '광주': '광주',
    '대전': '대전', '울산': '울산', '세종': '세종', '경기': '경기', '강원': '강원',
    '충청북도': '충북', '충청남도': '충남', '전라북도': '전북', '전북특별자치도': '전북',
    '전라남도': '전남', '경상북도': '경북', '경상남도': '경남', '제주': '제주',
  }
  function matchRegion(address) {
    for (const key of Object.keys(SIDO_MAP)) {
      if (address.includes(key)) return SIDO_MAP[key]
    }
    return null
  }
  function findNearby() {
    if (!navigator.geolocation) {
      showToast('이 브라우저에서는 위치를 쓸 수 없어요. 지역을 선택해 주세요.')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        setMyCoords({ lat: latitude, lng: longitude })
        try {
          // 좌표 → 주소 (OpenStreetMap Nominatim, 키 불필요)
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=ko&zoom=12`
          )
          const data = await res.json()
          const addr = data.display_name || ''
          const a = data.address || {}
          const shortAddr = [a.city || a.province || a.state, a.borough || a.city_district || a.county, a.suburb || a.town]
            .filter(Boolean).join(' ') || addr
          setMyLocation(shortAddr)
          const matched = matchRegion(addr)
          if (matched) {
            setRegion(matched)
            setTerm('')
            setFilter('전체')
            showToast(`현재 위치(${matched})를 기준으로 시설을 찾았어요.`)
          } else {
            showToast('현재 위치를 찾았어요. 아래에서 지역을 선택해 주세요.')
          }
        } catch {
          setMyLocation(`위도 ${latitude.toFixed(3)}, 경도 ${longitude.toFixed(3)}`)
          showToast('위치는 확인했지만 주소 변환에 실패했어요. 지역을 선택해 주세요.')
        } finally {
          setLocating(false)
        }
      },
      () => { setLocating(false); showToast('위치 권한이 거부됐어요. 지역을 선택해 찾아볼 수 있어요.') },
      { timeout: 8000 }
    )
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
                <div className="sport-card" key={c.name} onClick={() => setPage('discover')}>
                  {i === 0 && <span className="tag">TRY NEW</span>}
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

            <div className="section-head"><h2>SPORTY는 이렇게 시작해요</h2></div>
            <div className="panel">
              <div className="type-row"><b>01&nbsp; DISCOVER</b><span>다양한 스포츠 종목 발견</span></div>
              <div className="type-row"><b>02&nbsp; FIND MY SPORT</b><span>성향과 조건에 맞는 운동 추천</span></div>
              <div className="type-row"><b>03&nbsp; EXPERIENCE</b><span>시설·강습·원데이 클래스 탐색</span></div>
              <div className="type-row"><b>04&nbsp; CONNECT</b><span>공식 예약 및 체험 페이지 연결</span></div>
            </div>
          </section>
        )}

        {/* DISCOVER 종목 탐색 */}
        {page === 'discover' && (
          <section className="page active">
            <div className="eyebrow">DISCOVER</div>
            <h1>다양한 스포츠<br />종목 둘러보기</h1>
            <p>관심 가는 종목을 눌러 난이도·칼로리·장비를 확인해 보세요.</p>
            {selectedSport ? (
              <div className="panel" style={{ marginTop: 14 }}>
                <div className="row">
                  <h2 style={{ margin: 0 }}>{selectedSport.name}</h2>
                  <button className="secondary" style={{ padding: '7px 9px' }} onClick={() => setSelectedSport(null)}>← 목록</button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '10px 0' }}>
                  <span className="pill">{selectedSport.category}</span>
                  <span className="pill">{selectedSport.indoorOutdoor}</span>
                </div>
                <div className="type-row"><b>난이도</b><span>{'★'.repeat(selectedSport.difficulty)}{'☆'.repeat(5 - selectedSport.difficulty)}</span></div>
                <div className="type-row"><b>시간당 칼로리</b><span>{selectedSport.caloriesPerHour} kcal</span></div>
                <div className="type-row"><b>필요 장비</b><span>{(selectedSport.equipment || []).join(', ')}</span></div>
              </div>
            ) : (
              <div className="grid2" style={{ marginTop: 14 }}>
                {sports.map((s) => (
                  <div className="sport-card" key={s.id} onClick={() => setSelectedSport(s)}>
                    <strong>{s.name}</strong>
                    <small>{s.category} · {s.indoorOutdoor}</small>
                    <small style={{ color: '#9abf4b', marginTop: 6 }}>난이도 {'★'.repeat(s.difficulty)}</small>
                  </div>
                ))}
                {sports.length === 0 && <div className="panel saved-empty" style={{ gridColumn: '1 / -1' }}>종목 정보를 불러오는 중이에요...</div>}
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
            <div className="progress"><span style={{ width: `${(qIndex / allQuestions.length) * 100}%` }} /></div>
            <div className="row">
              <span className="pill">QUESTION {qIndex + 1} / {allQuestions.length}</span>
              <span className="pill">{qIndex < questions.length ? '성향' : '생활 조건'}</span>
            </div>
            <div className="question">{allQuestions[qIndex].q}</div>
            <div className="options">
              {allQuestions[qIndex].a.map(([t, v]) => (
                <button key={String(v)} className={`option ${answers[qIndex] === v ? 'selected' : ''}`} onClick={() => choose(v)}>{t}</button>
              ))}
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
            <div className="sport-list">
              {profile.sports.map(([emoji, name, sub], i) => (
                <div className="recommend" key={name} style={{ alignItems: 'flex-start' }}>
                  <div className="emoji">{emoji}</div>
                  <div>
                    <strong>{i + 1}순위 · {name}</strong>
                    <small>{sub}</small>
                    <small style={{ color: '#5f6b50', marginTop: 6, display: 'block' }}>
                      💡 {recommendReason(profileKey, sub)}
                    </small>
                  </div>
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

            {/* 추천 종목을 실제로 해볼 수 있는 공공 체육시설 */}
            <div className="section-head"><h2>이 종목, 공공시설에서 시작하세요</h2><span>국가·지자체 운영</span></div>
            {recommendedPlaces.length ? (
              <div className="sport-list">
                {recommendedPlaces.map((p) => (
                  <div className="recommend" key={p.id}>
                    <div className="emoji">{p.emoji}</div>
                    <div>
                      <strong>{p.name}</strong>
                      <small>{p.operator} · {p.sport}</small>
                    </div>
                    <a className="link-btn" style={{ marginLeft: 'auto', textDecoration: 'none' }} href={p.link} target="_blank" rel="noreferrer">공식 ↗</a>
                  </div>
                ))}
              </div>
            ) : (
              <div className="panel saved-empty">
                추천 종목과 연결된 공공시설을 준비 중이에요.<br />체험 찾기에서 전체 공공시설을 둘러보세요.
              </div>
            )}

            <div className="promo">
              <div><strong>더 많은 공공 체육시설을 볼까요?</strong><p>전국 국민체육센터·청소년수련관을 둘러보세요.</p></div>
              <button className="secondary" onClick={() => setPage('experience')}>전체 보기</button>
            </div>
            <button className="secondary" style={{ width: '100%', marginTop: 12 }} onClick={() => startQuiz(true)}>진단 다시 하기</button>
          </section>
        )}

        {/* 체험 */}
        {page === 'experience' && (
          <section className="page active">
            <div className="eyebrow">EXPERIENCE</div>
            <h1>내 주변에서<br />직접 경험하기</h1>
            <p>지역을 선택해 공공 체육시설을 보거나, "내 주변 찾기"로 현재 위치 근처의 공공·민간 시설을 네이버 지도에서 찾아보세요. 위치는 버튼을 누를 때만 1회 사용하고 저장하지 않아요.</p>
            <button className="primary" style={{ width: '100%', margin: '4px 0 8px' }} onClick={findNearby} disabled={locating}>
              {locating ? '📍 위치 확인 중...' : '📍 내 주변 찾기'}
            </button>
            {myLocation && (
              <div className="panel" style={{ padding: '12px 14px', margin: '0 0 12px' }}>
                <span className="pill">현재 위치</span>
                <span style={{ marginLeft: 8, fontWeight: 700 }}>📍 {myLocation}</span>
                <p style={{ marginTop: 6 }}>이 위치를 기준으로 아래 시설을 찾았어요. (위치는 저장하지 않아요)</p>
              </div>
            )}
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
            <div className="section-head"><h2>저장한 체험</h2><span>{saved.length} SAVED</span></div>
            {savedPlaces.length ? (
              savedPlaces.map((p) => (
                <div className="recommend" style={{ marginBottom: 8 }} key={p.id}>
                  <div className="emoji">{p.emoji}</div>
                  <div><strong>{p.name}</strong><small>{p.region} · {p.price}</small></div>
                  <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
                    {p.link && <a className="link-btn" style={{ textDecoration: 'none' }} href={p.link} target="_blank" rel="noreferrer">공식 ↗</a>}
                    <button className="secondary" style={{ padding: '7px 9px' }} onClick={() => savePlace(p.id)}>해제</button>
                  </div>
                </div>
              ))
            ) : (
              <div className="panel saved-empty">관심 있는 체험을 저장하면 여기에 표시돼요.</div>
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
        <button className={`nav-btn ${page === 'experience' ? 'active' : ''}`} onClick={() => setPage('experience')}><b>⌖</b>체험 찾기</button>
        <button className={`nav-btn ${page === 'mypage' ? 'active' : ''}`} onClick={() => setPage('mypage')}><b>○</b>마이</button>
      </nav>

      <div className={`toast ${toast ? 'show' : ''}`}>{toast}</div>
      <div style={{ display: 'none' }}>{usingBackend ? 'DynamoDB 연결됨' : '로컬 데이터'}</div>
    </div>
  )
}
