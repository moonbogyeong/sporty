// SPORTY 데이터 접근 계층
// VITE_API_URL(.env)이 설정돼 있으면 API Gateway → Lambda → DynamoDB를 쓰고,
// 없으면(로컬 개발·배포 전) 코드 안의 샘플 데이터 + localStorage를 사용합니다.

import { sports as localSports } from './data/sports.js'

// VITE_API_URL(.env)이 설정돼 있으면 백엔드(API Gateway→Lambda→DynamoDB)를 쓰고,
// 없으면 코드 안의 로컬 샘플 데이터(src/data) + localStorage를 사용한다.
// (하드코딩 기본값을 두지 않는다 → .env만 끄면 로컬 데이터로 동작)
const API_URL = import.meta.env.VITE_API_URL || ''
export const usingBackend = Boolean(API_URL)

// 기기별 익명 사용자 ID (로그인 없이 "내 저장"을 구분하기 위함)
export function getUserId() {
  let id = localStorage.getItem('sportyUserId')
  if (!id) {
    id = 'u-' + Math.random().toString(36).slice(2) + Date.now().toString(36)
    localStorage.setItem('sportyUserId', id)
  }
  return id
}

// ---- 종목 ----
export async function fetchSports() {
  if (!API_URL) return localSports
  const res = await fetch(`${API_URL}/sports`)
  if (!res.ok) throw new Error('종목 목록을 불러오지 못했습니다.')
  return res.json()
}

// ---- 체험 ----
export async function fetchPlaces() {
  if (!API_URL) {
    const { places } = await import('./data/places.js')
    return places
  }
  const res = await fetch(`${API_URL}/places`)
  if (!res.ok) throw new Error('체험 정보를 불러오지 못했습니다.')
  return res.json()
}

// ---- 저장(진단 결과 / 관심 체험) ----
// 백엔드가 있으면 DynamoDB에, 없으면 localStorage에 저장한다.

export async function fetchSaves() {
  const userId = getUserId()
  if (!API_URL) {
    return JSON.parse(localStorage.getItem('sportySaves') || '[]')
  }
  const res = await fetch(`${API_URL}/saves/${encodeURIComponent(userId)}`)
  if (!res.ok) throw new Error('저장 목록을 불러오지 못했습니다.')
  return res.json()
}

// sk: "profile" 또는 "place#<id>", data: 임의 객체
export async function putSave(sk, data) {
  const userId = getUserId()
  if (!API_URL) {
    const list = JSON.parse(localStorage.getItem('sportySaves') || '[]')
    const next = [...list.filter((x) => x.sk !== sk), { userId, sk, data, savedAt: new Date().toISOString() }]
    localStorage.setItem('sportySaves', JSON.stringify(next))
    return { userId, sk, data }
  }
  const res = await fetch(`${API_URL}/saves/${encodeURIComponent(userId)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sk, data }),
  })
  if (!res.ok) throw new Error('저장하지 못했습니다.')
  return res.json()
}

export async function deleteSave(sk) {
  const userId = getUserId()
  if (!API_URL) {
    const list = JSON.parse(localStorage.getItem('sportySaves') || '[]')
    localStorage.setItem('sportySaves', JSON.stringify(list.filter((x) => x.sk !== sk)))
    return { deleted: sk }
  }
  const res = await fetch(`${API_URL}/saves/${encodeURIComponent(userId)}/${encodeURIComponent(sk)}`, {
    method: 'DELETE',
  })
  if (!res.ok) throw new Error('삭제하지 못했습니다.')
  return res.json()
}

// ---- 인기 투표 ----
// 백엔드가 있으면 DynamoDB(saves 테이블의 vote# 항목)에 누적, 없으면 localStorage.
// 집계는 전체 사용자 공유를 위해 공용 userId "votes"에 저장한다.
const VOTE_USER = 'public-votes'

export async function fetchVotes() {
  if (!API_URL) {
    return JSON.parse(localStorage.getItem('sportyVotes') || '{}')
  }
  const res = await fetch(`${API_URL}/saves/${VOTE_USER}`)
  if (!res.ok) return {}
  const items = await res.json()
  const map = {}
  items.forEach((it) => {
    if (it.sk?.startsWith('vote#')) {
      map[it.sk.slice('vote#'.length)] = (it.payload || it.data)?.count || 0
    }
  })
  return map
}

// 한 번 누르면 +1 (중복 방지를 위해 내 기기가 이미 누른 종목은 로컬에 기록)
export const VOTE_LIMIT = 5
export async function voteFor(sportId) {
  const votedKey = 'sportyVotedIds'
  const voted = JSON.parse(localStorage.getItem(votedKey) || '[]')
  if (voted.includes(sportId)) return { already: true }
  if (voted.length >= VOTE_LIMIT) return { limit: true }

  if (!API_URL) {
    const map = JSON.parse(localStorage.getItem('sportyVotes') || '{}')
    map[sportId] = (map[sportId] || 0) + 1
    localStorage.setItem('sportyVotes', JSON.stringify(map))
    localStorage.setItem(votedKey, JSON.stringify([...voted, sportId]))
    return { count: map[sportId] }
  }
  // 현재 집계 읽고 +1 하여 저장 (간단한 누적)
  const current = await fetchVotes()
  const next = (current[sportId] || 0) + 1
  await fetch(`${API_URL}/saves/${VOTE_USER}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sk: `vote#${sportId}`, data: { count: next } }),
  })
  localStorage.setItem(votedKey, JSON.stringify([...voted, sportId]))
  return { count: next }
}
