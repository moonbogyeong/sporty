# SPORTY — 데이터베이스 설계

## 1. 저장소 전략

- 주 저장소: **DynamoDB** (서버리스 NoSQL).
- 미디어: **S3** (이미지/영상 파일은 DB에 URL만 저장).
- 초보자 이해를 돕기 위해, 아래에는 **개념적 데이터 모델(테이블/필드)** 을 먼저 제시하고,
  이어서 DynamoDB용 설계와 관계형(RDS) 대안을 함께 둡니다.

---

## 2. 개념적 데이터 모델 (엔티티 관계)

```
User ───< UserTestResult >─── Sport
User ───< Bookmark >─── (Sport | Facility | Experience)
Sport ───< Facility (제공 종목) >
Sport ───< Experience (강습/동호회/행사) >
Facility ───< Review
Experience ───< Review
```

주요 엔티티: **User, Sport, Question, TestResult, Facility, Experience, Review, Bookmark**

---

## 3. 테이블별 상세 (논리 설계)

### 3.1 User (회원)
| 필드 | 타입 | 설명 |
|------|------|------|
| userId (PK) | string | Cognito sub 사용 |
| email | string | 이메일 |
| nickname | string | 표시 이름 |
| profileImageUrl | string | S3 URL |
| createdAt | datetime | 가입일 |

### 3.2 Sport (종목)
| 필드 | 타입 | 설명 |
|------|------|------|
| sportId (PK) | string | 종목 ID |
| name | string | 종목명 (예: 클라이밍) |
| category | string | 구기/수상/라켓/격투/아웃도어 |
| description | string | 소개 |
| indoorOutdoor | string | indoor/outdoor/both |
| soloTeam | string | solo/team/both |
| difficulty | number | 1~5 |
| equipment | list | 필요 장비 |
| caloriesPerHour | number | 시간당 칼로리 |
| imageUrls | list | 대표 이미지(S3) |
| tags | list | 추천 매칭용 태그 |

### 3.3 Question (성향 테스트 문항)
| 필드 | 타입 | 설명 |
|------|------|------|
| questionId (PK) | string | 문항 ID |
| order | number | 출제 순서 |
| text | string | 질문 내용 |
| options | list | 선택지 [{label, weights}] |

> `weights`: 선택지가 어떤 태그/성향에 몇 점을 주는지 매핑. 예: `{indoor:+2, solo:+1}`

### 3.4 TestResult (추천 결과)
| 필드 | 타입 | 설명 |
|------|------|------|
| userId (PK) | string | 사용자 |
| resultId (SK) | string | 결과 ID (타임스탬프) |
| scores | map | 성향별 누적 점수 |
| recommendedSportIds | list | 추천 종목 ID 목록 |
| createdAt | datetime | 수행 시각 |

### 3.5 Facility (시설)
| 필드 | 타입 | 설명 |
|------|------|------|
| facilityId (PK) | string | 시설 ID |
| name | string | 시설명 |
| sportIds | list | 제공 종목 |
| address | string | 주소 |
| lat / lng | number | 좌표(주변 검색용) |
| geohash | string | 위치 인덱싱용 |
| phone | string | 연락처 |
| openingHours | map | 영업시간 |

### 3.6 Experience (강습/동호회/행사)
| 필드 | 타입 | 설명 |
|------|------|------|
| experienceId (PK) | string | ID |
| type | string | class / club / event |
| sportId | string | 관련 종목 |
| title | string | 제목 |
| region | string | 지역 |
| startDate / endDate | datetime | 일정 |
| price | number | 비용 |
| externalUrl | string | 신청 링크 |

### 3.7 Review (리뷰)
| 필드 | 타입 | 설명 |
|------|------|------|
| targetId (PK) | string | 대상(facility/experience) ID |
| reviewId (SK) | string | 리뷰 ID |
| userId | string | 작성자 |
| rating | number | 1~5 |
| content | string | 내용 |
| createdAt | datetime | 작성일 |

### 3.8 Bookmark (북마크)
| 필드 | 타입 | 설명 |
|------|------|------|
| userId (PK) | string | 사용자 |
| itemKey (SK) | string | `sport#id` / `facility#id` / `experience#id` |
| createdAt | datetime | 저장일 |

---

## 4. DynamoDB 접근 패턴 설계 (초보자 핵심 개념)

DynamoDB는 "어떻게 조회할지"를 먼저 정하고 테이블을 설계합니다.

| 하고 싶은 조회 | 설계 방법 |
|----------------|-----------|
| 카테고리별 종목 목록 | GSI: PK=category, SK=name |
| 사용자 추천 이력 조회 | PK=userId, SK=resultId (최신순) |
| 사용자 북마크 목록 | PK=userId, SK=itemKey |
| 주변 시설 검색 | geohash 기반 조회(또는 Location Service) |
| 시설 리뷰 목록 | PK=targetId, SK=reviewId |

> 단일 테이블 설계(Single-Table Design)도 가능하지만, 초보자에게는
> **엔티티별 테이블 분리**가 이해하기 쉬우므로 1차에는 테이블을 나눕니다.

---

## 5. 관계형(RDS) 대안

리뷰 통계, 복잡한 조인(예: "이 지역에서 초급 강습이 있는 종목")이 많아지면
**PostgreSQL(RDS)** 로 전환을 고려합니다. 이 경우 위 엔티티는 외래키로 연결되는
정규화 테이블(users, sports, facilities, experiences, reviews, bookmarks ...)이 됩니다.
