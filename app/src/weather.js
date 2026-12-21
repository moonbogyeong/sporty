// 현재 날씨 조회 (Open-Meteo, API 키 불필요·무료).
// 좌표를 주면 현재 기온과 강수 여부를 반환한다. 실패해도 앱은 계절 테마로 폴백한다.
// 참고: https://open-meteo.com/ (무료, 비상업·상업 모두 키 없이 사용)

// weathercode(WMO): 51~67 이슬비/비, 80~82 소나기, 95~99 뇌우 → 비로 간주
function isRainCode(code) {
  return (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || (code >= 95 && code <= 99)
}

// 서울 기본 좌표 (좌표 미제공 시 폴백)
const DEFAULT = { lat: 37.5665, lng: 126.978 }

export async function fetchWeather(coords) {
  const { lat, lng } = coords || DEFAULT
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    `&current=temperature_2m,weather_code&timezone=auto`
  const res = await fetch(url)
  if (!res.ok) throw new Error('weather ' + res.status)
  const data = await res.json()
  const cur = data.current || {}
  return {
    tempC: typeof cur.temperature_2m === 'number' ? Math.round(cur.temperature_2m) : null,
    code: cur.weather_code,
    isRain: isRainCode(cur.weather_code),
  }
}
