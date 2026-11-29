import { useEffect, useMemo, useState } from 'react'
import { fetchSports, fetchSport, usingBackend } from './api.js'

// 난이도 숫자를 별 표시로 변환
function difficultyStars(level) {
  return '★'.repeat(level) + '☆'.repeat(5 - level)
}

export default function App() {
  const [allSports, setAllSports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [selectedCategory, setSelectedCategory] = useState('전체')
  const [selectedSport, setSelectedSport] = useState(null)

  // 처음 로드 시 종목 목록 가져오기 (API Gateway → Lambda → DynamoDB)
  useEffect(() => {
    let active = true
    setLoading(true)
    fetchSports()
      .then((data) => {
        if (active) {
          setAllSports(data)
          setError(null)
        }
      })
      .catch(() => active && setError('종목 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  // 카테고리 목록(데이터에서 추출)
  const categories = useMemo(
    () => ['전체', ...new Set(allSports.map((s) => s.category))],
    [allSports]
  )

  // 카테고리 필터 적용
  const visibleSports = useMemo(() => {
    if (selectedCategory === '전체') return allSports
    return allSports.filter((s) => s.category === selectedCategory)
  }, [allSports, selectedCategory])

  // 종목 선택 시 상세 가져오기
  async function handleSelect(id) {
    try {
      const detail = await fetchSport(id)
      setSelectedSport(detail)
    } catch {
      setError('종목 정보를 불러오지 못했습니다.')
    }
  }

  return (
    <div className="app">
      {/* 상단 네비게이션 */}
      <nav className="topbar">
        <span className="brand">SPORTY</span>
        <span className="brand-tag">DISCOVER · FIND · EXPERIENCE</span>
      </nav>

      {/* 히어로 섹션 (기획안 톤) */}
      <header className="hero">
        <div className="hero-text">
          <p className="hero-eyebrow">DISCOVER · FIND MY SPORT · EXPERIENCE</p>
          <h1 className="hero-title">
            운동을 찾는 시간은 줄이고,<br />
            <span className="hl">나에게 맞는 스포츠</span>를.
          </h1>
          <p className="hero-sub">
            무엇을 해야 할지 막막하다면, SPORTY와 함께 나에게 맞는 운동을 발견해 보세요.
          </p>
        </div>
        <div className="hero-logo" aria-hidden="true">S</div>
      </header>

      {/* 4단계 소개 */}
      <section className="steps">
        {[
          ['01', 'DISCOVER', '다양한 종목 발견'],
          ['02', 'FIND MY SPORT', '성향·조건 맞춤 추천'],
          ['03', 'EXPERIENCE', '시설·강습·체험 탐색'],
          ['04', 'CONNECT', '공식 예약 페이지 연결'],
        ].map(([no, title, desc]) => (
          <div className="step" key={no}>
            <span className="step-no">{no}</span>
            <strong className="step-title">{title}</strong>
            <span className="step-desc">{desc}</span>
          </div>
        ))}
      </section>

      <h2 className="section-heading">새로운 스포츠 발견</h2>

      {error && <p className="empty" role="alert">{error}</p>}

      <main className="layout">
        {/* 왼쪽: 종목 목록 */}
        <section className="list-panel">
          <div className="filters">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`chip ${selectedCategory === cat ? 'chip--active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="empty">불러오는 중...</p>
          ) : visibleSports.length === 0 ? (
            <p className="empty">해당 카테고리에 종목이 없습니다.</p>
          ) : (
            <ul className="sport-list">
              {visibleSports.map((sport) => (
                <li key={sport.id}>
                  <button
                    className={`sport-card ${selectedSport?.id === sport.id ? 'sport-card--active' : ''}`}
                    onClick={() => handleSelect(sport.id)}
                  >
                    <span className="sport-name">{sport.name}</span>
                    <span className="sport-meta">
                      {sport.category} · {sport.indoorOutdoor}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 오른쪽: 상세 */}
        <section className="detail-panel">
          {selectedSport ? (
            <article className="detail">
              <h2 className="detail-title">{selectedSport.name}</h2>
              <div className="badges">
                <span className="badge">{selectedSport.category}</span>
                <span className="badge">{selectedSport.indoorOutdoor}</span>
              </div>

              <dl className="info">
                <div className="info-row">
                  <dt>난이도</dt>
                  <dd className="stars">{difficultyStars(selectedSport.difficulty)}</dd>
                </div>
                <div className="info-row">
                  <dt>시간당 칼로리</dt>
                  <dd>{selectedSport.caloriesPerHour} kcal</dd>
                </div>
                <div className="info-row">
                  <dt>필요 장비</dt>
                  <dd>{selectedSport.equipment.join(', ')}</dd>
                </div>
              </dl>

              <p className="detail-desc">{selectedSport.description}</p>
            </article>
          ) : (
            <div className="placeholder">
              <p>왼쪽에서 종목을 선택하면</p>
              <p>상세 정보가 여기에 표시됩니다.</p>
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <small>
          SPORTY · 팀 뭐조 (문보경, 장유진) · Sprint 1
          {usingBackend ? ' · DynamoDB 연결됨' : ' · 로컬 데이터'}
        </small>
      </footer>
    </div>
  )
}
