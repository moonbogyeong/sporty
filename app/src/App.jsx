import { useEffect, useMemo, useState } from 'react'
import { fetchSports, usingBackend } from './api.js'
import { questions, recommend } from './data/sports.js'

function difficultyStars(level) {
  return '★'.repeat(level) + '☆'.repeat(5 - level)
}

// 종목 카드 (설명 없이 핵심 정보만)
function SportCard({ sport, rank }) {
  return (
    <div className={`rec-card ${rank === 1 ? 'rec-card--top' : ''}`}>
      {rank && <span className="rec-rank">{rank}순위</span>}
      <h3 className="rec-name">{sport.name}</h3>
      <p className="rec-meta">
        {sport.category} · {sport.indoorOutdoor}
      </p>
      <dl className="rec-info">
        <div><dt>난이도</dt><dd className="stars">{difficultyStars(sport.difficulty)}</dd></div>
        <div><dt>칼로리</dt><dd>{sport.caloriesPerHour} kcal/h</dd></div>
        <div><dt>장비</dt><dd>{sport.equipment.join(', ')}</dd></div>
      </dl>
    </div>
  )
}

export default function App() {
  const [allSports, setAllSports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // 테스트 상태
  const [step, setStep] = useState(0) // 0~4 질문, 5 결과
  const [answers, setAnswers] = useState({})

  useEffect(() => {
    let active = true
    setLoading(true)
    fetchSports()
      .then((data) => active && (setAllSports(data), setError(null)))
      .catch(() => active && setError('종목 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [])

  const isResult = step >= questions.length
  const currentQ = questions[step]

  // 추천 결과 (답변 완료 시 계산)
  const recommended = useMemo(() => {
    if (!isResult || allSports.length === 0) return []
    return recommend(allSports, answers, 3)
  }, [isResult, allSports, answers])

  function choose(value) {
    setAnswers((prev) => ({ ...prev, [currentQ.id]: value }))
    setStep((s) => s + 1)
  }
  function restart() {
    setAnswers({})
    setStep(0)
  }

  const progress = Math.round((step / questions.length) * 100)

  return (
    <div className="app">
      <nav className="topbar">
        <span className="brand">SPORTY</span>
        <span className="brand-tag">FIND MY SPORT</span>
      </nav>

      <header className="hero">
        <div className="hero-text">
          <p className="hero-eyebrow">FIND MY SPORT</p>
          <h1 className="hero-title">
            나에게 맞는 운동을<br /><span className="hl">추천</span>해 드려요.
          </h1>
          <p className="hero-sub">
            {questions.length}개의 질문에 답하면, 성향에 맞는 스포츠 3가지를 골라 드립니다.
          </p>
        </div>
        <div className="hero-logo" aria-hidden="true">S</div>
      </header>

      {error && <p className="empty" role="alert">{error}</p>}

      {/* 성향 테스트 / 결과 */}
      <section className="quiz">
        {loading ? (
          <p className="empty">불러오는 중...</p>
        ) : !isResult ? (
          <div className="quiz-card">
            <div className="quiz-progress">
              <span>QUESTION {step + 1} / {questions.length}</span>
              <div className="bar"><div className="bar-fill" style={{ width: `${progress}%` }} /></div>
            </div>
            <h2 className="quiz-question">{currentQ.text}</h2>
            <div className="quiz-options">
              {currentQ.options.map((opt) => (
                <button key={String(opt.value)} className="quiz-option" onClick={() => choose(opt.value)}>
                  {opt.label}
                </button>
              ))}
            </div>
            {step > 0 && (
              <button className="quiz-back" onClick={() => setStep((s) => s - 1)}>← 이전</button>
            )}
          </div>
        ) : (
          <div className="result">
            <h2 className="result-heading">이런 스포츠를 추천해요</h2>
            <p className="result-sub">당신의 성향에 가장 잘 맞는 3가지입니다.</p>
            <div className="rec-list">
              {recommended.map((s, i) => (
                <SportCard key={s.id} sport={s} rank={i + 1} />
              ))}
            </div>
            <button className="retry-btn" onClick={restart}>다시 테스트하기</button>
          </div>
        )}
      </section>

      {/* 보조: 전체 종목 둘러보기 */}
      <h2 className="section-heading">전체 종목 둘러보기</h2>
      <div className="browse">
        {allSports.map((s) => (
          <div className="browse-item" key={s.id}>
            <span className="browse-name">{s.name}</span>
            <span className="browse-meta">{s.category} · {s.indoorOutdoor} · {difficultyStars(s.difficulty)}</span>
          </div>
        ))}
      </div>

      <footer className="footer">
        <small>
          SPORTY · 팀 뭐조 (문보경, 장유진) · Sprint 1
          {usingBackend ? ' · DynamoDB 연결됨' : ' · 로컬 데이터'}
        </small>
      </footer>
    </div>
  )
}
