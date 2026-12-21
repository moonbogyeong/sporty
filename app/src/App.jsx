import { useEffect, useMemo, useState } from 'react'
import { fetchPlaces, fetchSaves, putSave, deleteSave, fetchVotes, voteFor, usingBackend } from './api.js'
import { questions, conditionQuestions, answersToAxes, SCALE_LABELS } from './data/quiz.js'
import { sports as sportsCatalog, categories as sportCategories, recommendByAxes, axesToType, typeInfo, sportVideoUrl, SEASON_THEMES, currentSeason, themeSports, weatherSuggestion } from './data/sports.js'
import { fetchWeather } from './weather.js'
import { seasonSpots } from './data/spots.js'

const SPORT_CATEGORIES = [
  { icon: '🏀', name: '구기 스포츠', sub: '축구 · 농구 · 배구', cat: '구기' },
  { icon: '🎾', name: '라켓 스포츠', sub: '테니스 · 배드민턴 · 스쿼시', cat: '라켓' },
  { icon: '🥊', name: '투기·무술', sub: '복싱 · 유도 · 태권도', cat: '투기' },
  { icon: '🧗', name: '아웃도어', sub: '수영 · 클라이밍 · 사이클', cat: '아웃도어' },
  { icon: '🏋️', name: '피트니스', sub: '헬스 · 필라테스 · 요가', cat: '피트니스' },
]
const FILTERS = ['전체', '강습', '원데이 클래스', '대관']

// 내 주변 탭: 종목 버튼 한 번으로 "내 위치 중심" 네이버 지도를 여는 바로가기 목록.
// 입력 0 — 누르면 내 좌표가 박힌 지도에 그 종목 시설이 핀으로 뜬다.
const NEARBY_SHORTCUTS = [
  { emoji: '🏋️', label: '헬스장', q: '헬스장' },
  { emoji: '🧘', label: '요가·필라테스', q: '요가 필라테스' },
  { emoji: '🥊', label: '복싱·격투', q: '복싱장' },
  { emoji: '🏊', label: '수영장', q: '수영장' },
  { emoji: '🧗', label: '클라이밍', q: '클라이밍' },
  { emoji: '🥋', label: '태권도·무도', q: '태권도 주짓수' },
  { emoji: '🎾', label: '테니스', q: '테니스장' },
  { emoji: '🏸', label: '배드민턴', q: '배드민턴장' },
  { emoji: '🏓', label: '탁구', q: '탁구장' },
  { emoji: '⚽', label: '풋살·축구', q: '풋살장' },
  { emoji: '🏀', label: '농구', q: '농구장' },
  { emoji: '💃', label: '댄스·발레', q: '댄스학원' },
  { emoji: '🚴', label: '자전거', q: '자전거길' },
  { emoji: '🎳', label: '볼링', q: '볼링장' },
  { emoji: '⛳', label: '골프', q: '골프연습장' },
]

// 내 좌표 중심 네이버 지도 검색 URL (입력 없이 내 위치에서 해당 종목이 바로 보임)
function naverNearbyUrl(query, coords) {
  const q = encodeURIComponent(query)
  if (coords) return `https://map.naver.com/p/search/${q}?c=${coords.lng},${coords.lat},14,0,0,0,dh`
  return `https://map.naver.com/p/search/${q}`
}

// 카테고리별 색상 체계 (종목 아이콘을 색 블록으로 구분 — 종목마다 다른 그림 대신)
const CAT_STYLE = {
  피트니스: { bg: '#eaf6d6', fg: '#5a8a00', label: '피트' },
  구기:     { bg: '#ffe6d6', fg: '#c2561f', label: '구기' },
  라켓:     { bg: '#e0f0ff', fg: '#2b5fb3', label: '라켓' },
  투기:     { bg: '#ffe0e6', fg: '#c2325a', label: '투기' },
  아웃도어: { bg: '#e0f3ec', fg: '#1f8a66', label: '아웃' },
}
const catStyle = (cat) => CAT_STYLE[cat] || { bg: '#eee', fg: '#666', label: cat?.[0] || '?' }

// 유형(A~E)별 성향 키워드 (추천 이유 앞부분에 쓰임)
const COST_PHRASE = { low: '장비·비용 부담이 적어 입문하기 좋고', mid: '비용 부담이 보통 수준이고', high: '비용은 다소 들지만 그만큼 몰입감이 있고' }

// 유형 코드(4글자)의 축 성격을 한국어 조각으로
function typeTraitPhrase(code) {
  if (!code || code.length !== 4) return '당신의 취향'
  const parts = []
  parts.push(code[0] === 'T' ? '함께' : '혼자')
  parts.push(code[1] === 'P' ? '활동적으로' : '차분하게')
  parts.push(code[2] === 'O' ? '야외에서' : '실내에서')
  if (code[3] === 'N') parts.push('색다르게')
  return parts.join(' ') + ' 즐기는 취향'
}

// 종목마다 다른 추천 이유 (유형 성격 + 종목 난이도·비용·칼로리·실내외 조합)
function recommendReason(typeCode, sport, conditions = {}) {
  const base = typeTraitPhrase(typeCode)
  if (!sport) return `${base}과 잘 맞아요`

  const parts = []
  const diffWord = ['', '아주 쉬운', '쉬운', '보통 난이도의', '다소 어려운', '전문적인'][sport.difficulty]
  if (conditions.skill === 'beginner' && sport.difficulty <= 2) {
    parts.push(`${diffWord} 입문 종목이라 처음 시작하기 좋고`)
  } else {
    parts.push(`${diffWord} 편이고`)
  }
  parts.push(`${COST_PHRASE[sport.cost] || '비용은 보통이고'} 시간당 약 ${sport.caloriesPerHour}kcal를 쓰는 ${sport.indoorOutdoor} 운동이에요`)
  return `${base}과 잘 맞고, ${parts.join(' ')}`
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
  const [discoverTerm, setDiscoverTerm] = useState('')      // DISCOVER 종목 검색어
  const [recommendedSports, setRecommendedSports] = useState([]) // 진단 추천 종목(카탈로그 기반)
  const [recRelaxed, setRecRelaxed] = useState(false)            // 조건을 일부 완화해 추천했는지
  const [sharedView, setSharedView] = useState(false)           // 공유 링크로 진입(조건 없이 성향만)
  const [placeSport, setPlaceSport] = useState(null)            // '추천 종목 하러 가기'에서 선택한 종목
  const [votes, setVotes] = useState({})                          // 종목별 투표 수 { sportId: count }
  const [weather, setWeather] = useState(null)                    // 현재 날씨 { tempC, isRain } (날씨 테마용)

  // 진단: 축 척도 8문항 + 실력 택1 1문항
  const allQuestions = useMemo(
    () => [
      ...questions, // 축 척도 { q, axis, dir, scale:true }
      ...conditionQuestions.map((c) => ({ q: c.q, a: c.a, cond: c.id })), // 실력 택1
    ],
    []
  )
  const [qIndex, setQIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [typeCode, setTypeCode] = useState(null) // 4글자 유형 코드(예: SCIF)
  const [conditions, setConditions] = useState({}) // { skill }
  const [axes, setAxes] = useState(null)           // 4축 벡터 { social, power, outdoor, novel }

  // 체험 검색/필터/저장
  const [filter, setFilter] = useState('전체')
  const [region, setRegion] = useState('지역 선택') // 사용자가 직접 선택
  const [myCoords, setMyCoords] = useState(null)    // GPS 현재 위치 {lat, lng} (허용 시에만)
  const [locating, setLocating] = useState(false)   // 위치 요청 중 표시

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


    // 공유 링크(?result=SCIF)로 들어온 경우 해당 유형 결과를 바로 연다
    const shared = new URLSearchParams(window.location.search).get('result')
    if (shared && typeInfo(shared) && SEASON_THEMES && /^[ST][CP][IO][FN]$/.test(shared)) {
      // 유형 코드 → 대표 축 벡터(각 글자의 전형값)로 추천
      const v = {
        social: shared[0] === 'T' ? 0.85 : 0.15,
        power: shared[1] === 'P' ? 0.85 : 0.15,
        outdoor: shared[2] === 'O' ? 0.85 : 0.15,
        novel: shared[3] === 'N' ? 0.85 : 0.15,
      }
      setAxes(v)
      setTypeCode(shared)
      const rec = recommendByAxes(v, {}, 3)
      setRecommendedSports(rec.list)
      setPlaceSport(rec.list[0] || null)
      setSharedView(true)
      setPage('result')
    }

    fetchVotes().then(setVotes).catch(() => {})
    // 날씨 기반 테마용: 좌표 없으면 서울 기본값. 실패하면 계절 테마로 폴백.
    fetchWeather(null).then(setWeather).catch(() => {})
    fetchSaves()
      .then((items) => {
        const profileItem = items.find((x) => x.sk === 'profile')
        if (profileItem) {
          const saved = profileItem.payload || profileItem.data
          const v = saved?.axes || null
          const code = saved?.code || null
          const savedConditions = saved?.conditions || {}
          setConditions(savedConditions)
          if (v && code) {
            setAxes(v)
            setTypeCode(code)
            const rec = recommendByAxes(v, savedConditions, 3)
            setRecommendedSports(rec.list)
            setRecRelaxed(rec.relaxed)
            setPlaceSport(rec.list[0] || null)
          }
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
    setSharedView(false) // 직접 진단을 시작하면 공유 안내 해제
    setPage('test')
  }
  function choose(v) {
    const next = [...answers]; next[qIndex] = v; setAnswers(next)
  }
  function nextQuestion() {
    if (answers[qIndex] == null || answers[qIndex] === '') { showToast('답변을 선택해 주세요.'); return }
    if (qIndex < allQuestions.length - 1) { setQIndex(qIndex + 1); return }

    // 마지막 문항 → 결과 계산
    // 1) 축 척도 8문항 → 4축 벡터 → 유형 코드
    const v = answersToAxes(answers)
    const code = axesToType(v)
    // 2) 실력 조건 (척도 문항 뒤의 택1)
    const cond = {}
    conditionQuestions.forEach((c, i) => { cond[c.id] = answers[questions.length + i] })
    setAxes(v)
    setTypeCode(code)
    setConditions(cond)
    const rec = recommendByAxes(v, cond, 3)
    setRecommendedSports(rec.list)
    setRecRelaxed(rec.relaxed)
    setPlaceSport(rec.list[0] || null)
    putSave('profile', { axes: v, code, conditions: cond })
      .then(() => showToast('진단 결과를 저장했어요. 마이페이지에서 다시 볼 수 있어요.'))
      .catch(() => {})
    setPage('result')
  }
  function prevQuestion() {
    if (qIndex > 0) setQIndex(qIndex - 1)
    else setPage('home')
  }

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

  // 좌표 → 가장 가까운 시·도 이름 (드롭다운 자동 선택용)
  function nearestRegionName(coords) {
    let best = null
    let bestDist = Infinity
    for (const [name, c] of Object.entries(REGION_COORDS)) {
      const d = distanceKm(coords, c)
      if (d < bestDist) { bestDist = d; best = name }
    }
    return best
  }

  // GPS 현재 위치 요청. 허용하면 내 정확한 좌표를 저장하고, 곧바로 주변 실제 시설을 검색한다.
  // 거부·실패·미지원이면 토스트로 안내하고 기존 '지역 선택' 방식을 폴백으로 둔다.
  function useMyLocation() {
    if (!('geolocation' in navigator)) {
      showToast('이 브라우저는 위치 기능을 지원하지 않아요. 지역을 직접 선택해 주세요.')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setMyCoords(coords)
        const near = nearestRegionName(coords)
        if (near) setRegion(near)
        setLocating(false)
        showToast('현재 위치를 확인했어요. 종목을 눌러 주변 시설을 찾아보세요.')
      },
      (err) => {
        setLocating(false)
        const msg =
          err.code === err.PERMISSION_DENIED
            ? '위치 권한이 거부됐어요. 지역을 직접 선택해 주세요.'
            : '위치를 가져오지 못했어요. 지역을 직접 선택해 주세요.'
        showToast(msg)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    )
  }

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
    if (!typeCode) return
    const url = `${window.location.origin}${window.location.pathname}?result=${typeCode}`
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(
        () => showToast('결과 링크를 복사했어요. 친구에게 공유해 보세요!'),
        () => showToast(url)
      )
    } else {
      showToast(url)
    }
  }
  // 계절 테마(월 자동) + 날씨 보정 테마 + 한국 명소 큐레이션
  const season = useMemo(() => SEASON_THEMES[currentSeason()], [])
  const seasonSports = useMemo(() => themeSports(season.key), [season])
  const spots = useMemo(() => seasonSpots(season.key), [season])
  const weatherTheme = useMemo(() => {
    if (!weather) return null
    const sug = weatherSuggestion(weather)
    return { ...sug, sports: sug.ids.map((id) => sportsCatalog.find((s) => s.id === id)).filter(Boolean) }
  }, [weather])

  const profile = typeCode ? typeInfo(typeCode) : null

  // 결과 화면: '선택한 종목(placeSport)'을 선택한 도(道)에서 할 수 있는 시설을 찾는다.
  const recommendedPlaces = useMemo(() => {
    if (!placeSport || places.length === 0) return []
    const name = placeSport.name
    // 1) 선택 종목과 일치하는 시설
    let matching = places.filter((p) => name.includes(p.sport) || p.sport.includes(name))
    // 2) 도(道)를 골랐으면 그 도의 시설만
    if (region !== '지역 선택') matching = matching.filter((p) => p.region === region)
    if (matching.length === 0) return []
    // 3) 조건 가점 정렬
    return matching
      .map((p) => {
        let score = 0
        if (!conditions.place || conditions.place === 'any' || p.place === conditions.place) score += 1
        if (!conditions.budget || conditions.budget === 'any' || p.budget === conditions.budget) score += 1
        return { ...p, _score: score }
      })
      .sort((a, b) => b._score - a._score)
      .slice(0, 4)
  }, [placeSport, places, conditions, region])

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
            {/* 히어로: 핵심 약속 — 뭐 할지 모르는 사람을 위한 시작 가이드 */}
            <div className="hero">
              <div className="eyebrow">FIND · DECIDE · START</div>
              <h1>운동 뭐 할지 모르겠다면,<br />여기서 시작하세요.</h1>
              <p>성향으로 찾고, 비교로 정하고, 내 주변에서 바로 시작까지. SPORTY가 처음 한 걸음을 안내해요.</p>
              <button className="primary" onClick={() => startQuiz()}>내 스포츠 찾기 <span>↗</span></button>
              <div className="hero-mark">S</div>
            </div>

            {/* 여정 3단계: 이 앱을 어떻게 쓰는지 먼저 보여줘 맥락을 잡는다 */}
            <div className="journey">
              <button className="journey-step" onClick={() => startQuiz()}>
                <span className="journey-no">1</span>
                <div><strong>찾기</strong><small>성향 진단으로 나에게 맞는 종목</small></div>
              </button>
              <button className="journey-step" onClick={() => { setSelectedSport(null); setPage('discover') }}>
                <span className="journey-no">2</span>
                <div><strong>정하기</strong><small>난이도·비용·영상으로 비교</small></div>
              </button>
              <button className="journey-step" onClick={() => setPage('nearby')}>
                <span className="journey-no">3</span>
                <div><strong>시작하기</strong><small>내 주변에서 할 곳 찾기</small></div>
              </button>
            </div>

            {/* 오늘의 추천: 날씨 + 계절을 한 블록으로 묶음 (흩어짐 방지) */}
            <div className="section-head"><h2>오늘의 추천</h2><span>{season.emoji} {season.label}{weather?.tempC != null ? ` · ${weather.tempC}°C` : ''}</span></div>
            {weatherTheme && weatherTheme.sports.length > 0 && (
              <div className="panel" style={{ padding: 14, marginBottom: 10 }}>
                <p style={{ marginBottom: 10, fontWeight: 700, color: '#2f6b43' }}>{weatherTheme.emoji} {weatherTheme.title}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                  {weatherTheme.sports.map((s) => (
                    <button key={s.id} className="secondary" style={{ padding: '8px 12px' }} onClick={() => { setSelectedSport(s); setPage('discover') }}>
                      {s.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="theme-scroll">
              {seasonSports.map((s) => (
                <button className="theme-card" key={s.id} style={{ '--cat-color': catStyle(s.category).fg }} onClick={() => { setSelectedSport(s); setPage('discover') }}>
                  <span className="theme-badge" style={{ background: catStyle(s.category).bg, color: catStyle(s.category).fg }}>{catStyle(s.category).label}</span>
                  <strong className="theme-name">{s.name}</strong>
                  <span className="theme-meta">{s.indoorOutdoor} · {['', '입문', '초급', '중급', '상급', '전문'][s.difficulty]}</span>
                </button>
              ))}
            </div>
            {/* 명소는 "양념" — 접어두고 원할 때만 펼침 (앱 정체성이 여행으로 흐르지 않게) */}
            {spots && (
              <details className="spots-fold">
                <summary>{spots.emoji} {spots.activity} 하러 가볼 만한 곳 (전국 명소)</summary>
                <div style={{ marginTop: 10 }}>
                  {spots.spots.map((p) => (
                    <a className="spot-card" key={p.name} href={p.link} target="_blank" rel="noreferrer">
                      <div className="spot-emoji">{spots.emoji}</div>
                      <div className="spot-body">
                        <strong className="spot-name">{p.name}</strong>
                        <span className="spot-desc">{p.desc}</span>
                      </div>
                      <div className="spot-side">
                        <span className="spot-region">{p.region}</span>
                        <span className="spot-go">지도 ↗</span>
                      </div>
                    </a>
                  ))}
                </div>
              </details>
            )}

            {/* 종목 둘러보기 (발견) */}
            <div className="section-head"><h2>종목 둘러보기</h2><span onClick={() => setPage('discover')} style={{ cursor: 'pointer' }}>전체 보기 ↗</span></div>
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

            {/* 인기 순위 (남들은 뭐 하나 — 결정 보조, 작게) */}
            {popularRanking.length > 0 && (
              <>
                <div className="section-head"><h2>🔥 인기 종목</h2><span>사용자 투표</span></div>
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
              </>
            )}
          </section>
        )}

        {/* DISCOVER 종목 탐색 */}
        {page === 'discover' && (
          <section className="page active">
            <div className="eyebrow">DISCOVER</div>
            <h1>다양한 스포츠<br />종목 둘러보기</h1>
            <p>100가지 종목을 검색하거나 카테고리별로 둘러보고, 눌러서 입문 난이도·장비·비용을 확인해 보세요.</p>
            {!selectedSport && (
              <>
                <input
                  className="search"
                  placeholder="🔍 종목 검색 (예: 수영, 복싱, 요가, 클라이밍)"
                  value={discoverTerm}
                  onChange={(e) => setDiscoverTerm(e.target.value)}
                />
                <div className="filters">
                  {sportCategories.map((c) => (
                    <button key={c} className={`filter ${discoverCat === c ? 'active' : ''}`} onClick={() => setDiscoverCat(c)}>{c}</button>
                  ))}
                </div>
              </>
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
                    <b>💰 {{ low: '낮음', mid: '보통', high: '다소 높음' }[selectedSport.cost] || '보통'}</b>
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

                {/* 종목 소개 영상 (유튜브 "〇〇 입문 방법" 검색으로 연결) */}
                <a
                  className="link-btn"
                  style={{ display: 'block', textAlign: 'center', textDecoration: 'none', marginTop: 16, padding: 14, fontSize: 14, fontWeight: 800 }}
                  href={sportVideoUrl(selectedSport)}
                  target="_blank"
                  rel="noreferrer"
                >
                  ▶️ {selectedSport.name} 소개 영상 보기
                </a>

                {/* 저장 + 투표 버튼 */}
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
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

                <p style={{ marginTop: 12, fontSize: 12, color: '#858b81' }}>입문 난이도·장비·비용은 일반적인 기준이며 시작 방식에 따라 다를 수 있어요. 소개 영상은 유튜브 검색 결과로 연결됩니다.</p>
              </div>
            ) : (
              (() => {
                const t = discoverTerm.trim().toLowerCase()
                const list = sportsCatalog
                  .filter((s) => discoverCat === '전체' || s.category === discoverCat)
                  .filter((s) => t === '' || [s.name, s.category, s.indoorOutdoor].join(' ').toLowerCase().includes(t))
                if (list.length === 0) {
                  return (
                    <div className="panel saved-empty" style={{ marginTop: 14 }}>
                      "{discoverTerm}"에 맞는 종목이 없어요. 다른 검색어나 카테고리를 시도해 보세요.
                      <br />
                      <button className="secondary" style={{ marginTop: 12 }} onClick={() => { setDiscoverTerm(''); setDiscoverCat('전체') }}>검색 초기화</button>
                    </div>
                  )
                }
                return (
                  <div className="grid2" style={{ marginTop: 14 }}>
                    {list.map((s) => (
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
                )
              })()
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
            {(() => {
              const inType = qIndex < questions.length
              const title = inType ? ['어떤 운동이', '나와 맞을까요?'] : ['마지막으로', '경험을 알려주세요']
              const sub = inType ? '나와 가까운 정도를 솔직하게 선택해 주세요.' : '실력에 맞는 종목을 추천해 드려요.'
              const badge = inType ? ['pill--type', '🧭 취향'] : ['pill--cond', '📋 경험']
              return (
                <>
                  <h1>{title[0]}<br />{title[1]}</h1>
                  <p>{sub}</p>
                  <div className="progress progress--big"><span style={{ width: `${((qIndex + 1) / allQuestions.length) * 100}%` }} /></div>
                  <div className="row">
                    <span className="pill">QUESTION {qIndex + 1} / {allQuestions.length} · {Math.round(((qIndex + 1) / allQuestions.length) * 100)}%</span>
                    <span className={`pill ${badge[0]}`}>{badge[1]}</span>
                  </div>
                </>
              )
            })()}

            <div className="quiz-box">
              <div className="quiz-q">{allQuestions[qIndex].q}</div>
              {allQuestions[qIndex].scale ? (
                // 성향 문항: 1~5 리커트 척도 (매우 아니다 ~ 매우 그렇다)
                <>
                  <div className="scale-ends">
                    <span>{SCALE_LABELS[0]}</span>
                    <span>{SCALE_LABELS[4]}</span>
                  </div>
                  <div className="scale-row">
                    {[1, 2, 3, 4, 5].map((v) => (
                      <button
                        key={v}
                        className={`scale-dot ${answers[qIndex] === v ? 'selected' : ''}`}
                        onClick={() => choose(v)}
                        aria-label={SCALE_LABELS[v - 1]}
                        title={SCALE_LABELS[v - 1]}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                  <div className="scale-mid">{answers[qIndex] ? SCALE_LABELS[answers[qIndex] - 1] : '나와 얼마나 맞는지 선택해 주세요'}</div>
                </>
              ) : (
                // 조건 문항: 기존 택1 보기
                <div className="options">
                  {allQuestions[qIndex].a.map(([t, v], i) => (
                    <button key={String(v)} className={`option2 ${answers[qIndex] === v ? 'selected' : ''}`} onClick={() => choose(v)}>
                      <span className="opt-badge">{['①','②','③','④','⑤'][i]}</span>
                      <span className="opt-text">{t}</span>
                      {answers[qIndex] === v && <span className="opt-check">✓</span>}
                    </button>
                  ))}
                </div>
              )}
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
            {typeCode && <div style={{ fontSize: 13, fontWeight: 800, color: '#4a8f5f', letterSpacing: 2, marginBottom: 6 }}>{typeCode}</div>}
            <p>{profile.desc}</p>
            {axes && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
                <span className="pill">✓ {axes.social >= 0.5 ? '함께' : '혼자'}</span>
                <span className="pill">✓ {axes.power >= 0.5 ? '활동적' : '차분'}</span>
                <span className="pill">✓ {axes.outdoor >= 0.5 ? '야외' : '실내'}</span>
                <span className="pill">✓ {axes.novel >= 0.5 ? '이색' : '보편'}</span>
                {conditions.skill === 'beginner' && <span className="pill">✓ 입문</span>}
                {conditions.skill === 'inter' && <span className="pill">✓ 중급</span>}
              </div>
            )}
            <div className="section-head"><h2>이런 스포츠를 추천해요</h2><span>FOR YOU</span></div>
            {sharedView && (
              <p style={{ fontSize: 12, color: '#2b5fb3', background: '#e7f0ff', padding: '9px 12px', borderRadius: 12, margin: '0 0 10px' }}>
                🔗 공유받은 유형 결과예요. 실력 조건 없이 유형만 반영했어요. 직접 진단하면 더 정확해요.
              </p>
            )}
            {recRelaxed && !sharedView && (
              <p style={{ fontSize: 12, color: '#c2561f', background: '#fff0e6', padding: '9px 12px', borderRadius: 12, margin: '0 0 10px' }}>
                ⚠️ 고른 조건에 딱 맞는 종목이 적어, 조건을 조금 넓혀서 추천했어요.
              </p>
            )}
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
                    <p className="rec-why">💡 {recommendReason(typeCode, s, conditions)}</p>
                  </div>
                  <span className="rec-more">자세히 ↗</span>
                </div>
              ))}
            </div>

            {/* 추천 종목 하러 가기: 탑3 중 하나 선택 → 그 종목으로 지역 시설 찾기 */}
            <div className="section-head"><h2>어떤 종목 하러 갈까요?</h2><span>종목 선택</span></div>
            <p style={{ marginBottom: 8 }}>위 추천 중 하나를 고르고 지역을 선택하면, 그 지역에서 할 수 있는 곳을 찾아드려요.</p>
            <div className="filters" style={{ marginBottom: 10 }}>
              {recommendedSports.map((s) => (
                <button
                  key={s.id}
                  className={`filter ${placeSport?.id === s.id ? 'active' : ''}`}
                  onClick={() => setPlaceSport(s)}
                >
                  {s.name}
                </button>
              ))}
            </div>
            <select className="search" value={region} onChange={(e) => setRegion(e.target.value)} style={{ appearance: 'auto' }}>
              {REGIONS.map((r) => <option key={r} value={r}>{r === '지역 선택' ? '📍 지역(시·도) 선택' : r}</option>)}
            </select>

            {placesLoading ? (
              <div className="panel saved-empty">시설 정보를 불러오는 중이에요...</div>
            ) : region === '지역 선택' ? (
              <div className="panel saved-empty">위에서 지역을 고르면 해당 지역의 추천 종목 시설을 보여드려요.</div>
            ) : recommendedPlaces.length ? (
              <>
                {recommendedPlaces.map((p) => (
                  <div className="place" key={p.id}>
                    <div className="place-top">
                      <div><strong>{p.emoji} {p.name}</strong><p>{p.operator} · {p.sport}</p></div>
                      <button className="secondary" style={{ padding: '7px 9px' }} onClick={() => savePlace(p.id)}>{saved.includes(p.id) ? '♥ 저장됨' : '♡ 저장'}</button>
                    </div>
                    <div className="place-meta">
                      <span>{p.kind}</span><span>{p.type}</span><span>{p.region}</span>
                    </div>
                    <div className="place-actions">
                      <div><div className="price">{p.price}</div><p>{p.desc}</p></div>
                      {p.link && (
                        <a className="link-btn" style={{ textDecoration: 'none' }} href={p.link} target="_blank" rel="noreferrer">공식 정보 ↗</a>
                      )}
                    </div>
                  </div>
                ))}
                <p className="note">{region} 지역에서 "{placeSport?.name}"을(를) 할 수 있는 공공 체육시설입니다. 구체적인 지점·요금·예약은 공식 페이지에서 확인하세요.</p>
              </>
            ) : (
              <div className="panel saved-empty">
                {`${region} 지역에 등록된 "${placeSport?.name || '종목'}" 시설이 아직 없어요. 네이버 지도에서 실제 시설(공공·사설)을 찾아보세요.`}
                <a
                  className="link-btn"
                  style={{ display: 'inline-block', marginTop: 12, textDecoration: 'none' }}
                  href={`https://map.naver.com/p/search/${encodeURIComponent((region + ' ' + (placeSport?.name || '체육시설')).trim())}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  🗺️ 네이버 지도에서 "{region} {placeSport?.name || '체육시설'}" 찾기
                </a>
              </div>
            )}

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

        {/* 내 주변 (위치 기반 시설 찾기) */}
        {page === 'nearby' && (
          <section className="page active">
            <div className="eyebrow">NEAR ME</div>
            <h1>내 주변에서<br />운동할 곳 찾기</h1>
            <p>위치를 한 번 잡아두면, 아래 종목을 누르는 순간 내 위치에서 가까운 시설이 지도에 바로 떠요. 따로 검색할 필요 없어요.</p>

            {/* 1) 현재 위치 (한 번만 잡으면 모든 버튼이 내 위치 기준으로 열림) */}
            <button className="primary" style={{ width: '100%', padding: 14, marginTop: 4 }} onClick={useMyLocation} disabled={locating}>
              {locating ? '📍 현재 위치 확인 중…' : myCoords ? '📍 내 위치 적용됨 ✓ (다시 잡기)' : '📍 먼저 내 위치 잡기'}
            </button>
            {!myCoords && (
              <p style={{ fontSize: 12, color: '#858b81', margin: '8px 2px 0' }}>
                위치를 허용하면 더 정확해요. 안 잡아도 아래 버튼은 작동하지만 지역이 넓게 잡혀요.
              </p>
            )}

            {/* 2) 종목 바로가기 — 핵심. 누르면 내 좌표 중심 네이버 지도가 바로 열림(입력 0) */}
            <div className="section-head" style={{ marginTop: 18 }}><h2>종목별로 바로 찾기</h2><span>{myCoords ? '내 위치 기준' : '위치 잡으면 더 정확'}</span></div>
            <div className="shortcut-grid">
              {NEARBY_SHORTCUTS.map((s) => (
                <a
                  key={s.label}
                  className="shortcut"
                  href={naverNearbyUrl(s.q, myCoords)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => showToast(`${s.label} — 네이버 지도에서 열어요`)}
                >
                  <span className="shortcut-emoji">{s.emoji}</span>
                  <span className="shortcut-label">{s.label}</span>
                  <span className="shortcut-go">지도 ↗</span>
                </a>
              ))}
            </div>
            <p className="note">버튼을 누르면 네이버 지도가 열리며 내 위치 주변의 해당 시설이 표시돼요. 사설·공공 모두 네이버 데이터 기준이라 정확합니다.</p>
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

            {/* 진단으로 추천받은 종목 — 유형만 남고 종목을 다시 못 보던 문제 해결 */}
            {profile && recommendedSports.length > 0 && (
              <>
                <div className="section-head"><h2>🎯 추천받은 종목</h2><span>최근 진단</span></div>
                {recommendedSports.map((s, i) => (
                  <div className="recommend" style={{ marginBottom: 8, cursor: 'pointer' }} key={s.id} onClick={() => { setSelectedSport(s); setPage('discover') }}>
                    <div className="emoji">{i + 1}</div>
                    <div><strong>{s.name}</strong><small>{s.category} · {s.indoorOutdoor} · 난이도 {'★'.repeat(s.difficulty)}</small></div>
                    <span className="rec-more" style={{ marginLeft: 'auto' }}>자세히 ↗</span>
                  </div>
                ))}
              </>
            )}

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
        <button className={`nav-btn ${page === 'nearby' ? 'active' : ''}`} onClick={() => setPage('nearby')}><b>📍</b>내 주변</button>
        <button className={`nav-btn ${page === 'mypage' ? 'active' : ''}`} onClick={() => setPage('mypage')}><b>○</b>마이</button>
      </nav>

      <div className={`toast ${toast ? 'show' : ''}`}>{toast}</div>
      <div style={{ display: 'none' }}>{usingBackend ? 'DynamoDB 연결됨' : '로컬 데이터'}</div>
    </div>
  )
}
