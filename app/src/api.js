// SPORTY 데이터 접근 계층
// VITE_API_URL(.env)이 설정돼 있으면 API Gateway → Lambda → DynamoDB에서 가져오고,
// 없으면(로컬 개발·배포 전) 코드 안의 샘플 데이터를 사용합니다.

import { sports as localSports } from './data/sports.js'

const API_URL = import.meta.env.VITE_API_URL

export async function fetchSports() {
  if (!API_URL) {
    // 백엔드 미연결 상태: 로컬 데이터로 화면이 동작하도록 함
    return localSports
  }
  const res = await fetch(`${API_URL}/sports`)
  if (!res.ok) throw new Error('종목 목록을 불러오지 못했습니다.')
  return res.json()
}

export async function fetchSport(id) {
  if (!API_URL) {
    return localSports.find((s) => s.id === id) || null
  }
  const res = await fetch(`${API_URL}/sports/${id}`)
  if (!res.ok) throw new Error('종목 정보를 불러오지 못했습니다.')
  return res.json()
}

// 체험(시설/강습) 목록. 백엔드 없으면 로컬 샘플 사용.
export async function fetchPlaces() {
  if (!API_URL) {
    const { places } = await import('./data/places.js')
    return places
  }
  const res = await fetch(`${API_URL}/places`)
  if (!res.ok) throw new Error('체험 정보를 불러오지 못했습니다.')
  return res.json()
}

export const usingBackend = Boolean(API_URL)
