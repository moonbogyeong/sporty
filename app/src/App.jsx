import { useEffect, useMemo, useState } from 'react'
import { fetchPlaces, fetchSaves, putSave, deleteSave, usingBackend } from './api.js'
import { questions, profiles } from './data/quiz.js'

const SPORT_CATEGORIES = [
  { icon: '🏄', name: '수상 스포츠', sub: '서핑 · 패들보드 · 카약' },
  { icon: '🎾', name: '라켓 스포츠', sub: '테니스 · 배드민턴 · 스쿼시' },
  { icon: '🧗', name: '아웃도어', sub: '클라이밍 · 등산 · 러닝' },
  { icon: '🏋️', name: '피트니스', sub: '헬스 · 필라테스 · 요가' },
]
const FILTERS = ['전체', '공공시설', '민간시설', '원데이 클래스', '강습']

export default function App() {
  const [page, setPage] = useState('home')
  const [places, setPlaces] = useState([])

  // 진단 상태
  const [qIndex, setQIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [profileKey, setProfileKey] = useState(null)

  // 체험 검색/필터/저장
  const [filter, setFilter] = useState('전체')
  const [term, setTerm] = useState('')
  const [saved, setSaved] = useState([]) // 저장된 체험 id 목록
  const [toast, setToast] = useState('')

  // 처음 로드: 체험 목록 + 내 저장(진단결과/관심체험) 불러오기
  useEffect(() => {
    fetchPlaces().then(setPlaces).catch(() => setToast('체험 정보를 불러오지 못했습니다.'))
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
    if (qIndex < questions.length - 1) setQIndex(qIndex + 1)
    else {
      const counts = { A: 0, B: 0, C: 0, D: 0, E: 0 }
      answers.forEach((a) => (counts[a] += 1))
      const top = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0]
      setProfileKey(top)
      // 진단 결과를 DynamoDB(또는 로컬)에 저장
      putSave('profile', { key: top }).catch(() => {})
      setPage('result')
    }
  }
  function prevQuestion() {
    if (qIndex > 0) setQIndex(qIndex - 1)
    else setPage('home')
  }

  // --- 체험 ---
  const visiblePlaces = useMemo(() => {
    const t = term.toLowerCase()
    return places.filter(
      (p) =>
        (filter === '전체' || p.kind === filter || p.type === filter) &&
        [p.name, p.sport, p.area, p.kind, p.type].join(' ').toLowerCase().includes(t)
    )
  }, [places, filter, term])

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
  function exploreCat(cat) {
    setTerm(cat.includes('라켓') ? '라켓' : cat.includes('수상') ? '수상' : cat.includes('아웃') ? '클라이밍' : '필라테스')
    setFilter('전체')
    setPage('experience')
  }

  const profile = profileKey ? profiles[profileKey] : null
  const savedPlaces = places.filter((p) => saved.includes(p.id))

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

            <div className="section-head"><h2>새로운 스포츠 발견</h2><span>EXPLORE MORE ↗</span></div>
            <div className="grid2">
              {SPORT_CATEGORIES.map((c, i) => (
                <div className="sport-card" key={c.name} onClick={() => exploreCat(c.name)}>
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

        {/* 진단 */}
        {page === 'test' && (
          <section className="page active">
            <div className="eyebrow">FIND MY SPORT</div>
            <h1>나의 운동 성향을<br />알아볼까요?</h1>
            <p>평소 나의 취향과 가까운 답을 선택해 주세요.</p>
            <div className="progress"><span style={{ width: `${(qIndex / questions.length) * 100}%` }} /></div>
            <div className="row">
              <span className="pill">QUESTION {qIndex + 1} / {questions.length}</span>
              <span className="pill">약 1분</span>
            </div>
            <div className="question">{questions[qIndex].q}</div>
            <div className="options">
              {questions[qIndex].a.map(([t, v]) => (
                <button key={v} className={`option ${answers[qIndex] === v ? 'selected' : ''}`} onClick={() => choose(v)}>{t}</button>
              ))}
            </div>
            <div className="row" style={{ marginTop: 22 }}>
              <button className="secondary" onClick={prevQuestion}>이전</button>
              <button className="primary" onClick={nextQuestion}>
                {qIndex === questions.length - 1 ? '결과 확인하기 ↗' : '다음 질문 →'}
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
            <div className="section-head"><h2>이런 스포츠를 추천해요</h2><span>FOR YOU</span></div>
            <div className="sport-list">
              {profile.sports.map(([emoji, name, sub]) => (
                <div className="recommend" key={name}>
                  <div className="emoji">{emoji}</div>
                  <div><strong>{name}</strong><small>{sub}</small></div>
                  <span style={{ marginLeft: 'auto', color: '#9abf4b' }}>↗</span>
                </div>
              ))}
            </div>
            <div className="promo">
              <div><strong>이제 직접 경험해 볼까요?</strong><p>주변 시설과 클래스를 찾아보세요.</p></div>
              <button className="secondary" onClick={() => setPage('experience')}>찾아보기</button>
            </div>
            <button className="secondary" style={{ width: '100%', marginTop: 12 }} onClick={() => startQuiz(true)}>진단 다시 하기</button>
          </section>
        )}

        {/* 체험 */}
        {page === 'experience' && (
          <section className="page active">
            <div className="eyebrow">EXPERIENCE</div>
            <h1>내 주변에서<br />직접 경험하기</h1>
            <p>민간·공공 체육시설, 강습, 원데이 클래스를 한곳에서 탐색해 보세요.</p>
            <input className="search" placeholder="종목, 시설명 또는 지역 검색" value={term} onChange={(e) => setTerm(e.target.value)} />
            <div className="filters">
              {FILTERS.map((f) => (
                <button key={f} className={`filter ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
              ))}
            </div>
            <div className="row" style={{ margin: '4px 0 12px' }}>
              <b style={{ fontSize: 12 }}>추천 체험 정보</b><span className="pill">예시 데이터</span>
            </div>
            {visiblePlaces.length ? (
              visiblePlaces.map((p) => (
                <div className="place" key={p.id}>
                  <div className="place-top">
                    <div><strong>{p.emoji} {p.name}</strong><p>{p.area} · {p.sport}</p></div>
                    <button className="secondary" style={{ padding: '7px 9px' }} onClick={() => savePlace(p.id)}>{saved.includes(p.id) ? '♥ 저장됨' : '♡ 저장'}</button>
                  </div>
                  <div className="place-meta"><span>{p.kind}</span><span>{p.type}</span><span>입문 가능 여부 확인 필요</span></div>
                  <div className="place-actions">
                    <div><div className="price">{p.price}</div><p>{p.desc}</p></div>
                    <button className="link-btn" onClick={() => showToast('샘플 화면입니다. 실제 예약 기능은 연결되지 않았어요.')}>정보 보기 ↗</button>
                  </div>
                </div>
              ))
            ) : (
              <div className="panel saved-empty">검색 결과가 없어요.<br />다른 종목이나 지역으로 검색해 보세요.</div>
            )}
            <p className="note">표시된 시설명·가격·지역은 화면 흐름을 보여주기 위한 샘플입니다. 실제 입점 시설이나 예약 가능 정보가 아닙니다. 공공시설은 공식 홈페이지·예약 페이지 연결을 우선하는 구조입니다.</p>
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
                  <div><strong>{p.name}</strong><small>{p.area} · {p.price}</small></div>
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
