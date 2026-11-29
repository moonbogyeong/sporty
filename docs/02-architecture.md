# SPORTY — 시스템 아키텍처 (AWS 기반)

## 1. 설계 원칙

초보자 친화 + 비용 효율을 위해 **서버리스(Serverless)** 중심으로 설계합니다.
서버를 24시간 켜두지 않고, 요청이 올 때만 실행되어 비용이 적게 들고 운영 부담이 작습니다.

---

## 2. 전체 구성 요약

```
[사용자 브라우저]
      │ HTTPS
      ▼
[CloudFront] ──(정적 파일)──► [S3: React 빌드 결과]
      │
      │ /api/*
      ▼
[API Gateway] ──► [Lambda 함수들] ──► [DynamoDB / RDS]
                      │
                      ├──► [Cognito]        (회원 인증)
                      ├──► [S3]             (이미지 저장)
                      ├──► [OpenSearch]     (종목 검색, 선택)
                      └──► [위치/지도 API]   (EXPLORE NEARBY)
```

---

## 3. 계층별 AWS 서비스

### 3.1 프런트엔드 (화면)
| 역할 | AWS 서비스 | 설명 |
|------|-----------|------|
| 화면 구현 | React (Vite) | 사용자 UI. 정적 파일로 빌드됨 |
| 정적 호스팅 | **S3** | 빌드된 HTML/JS/CSS 저장 |
| CDN/HTTPS | **CloudFront** | 전 세계 빠른 전송, HTTPS 제공 |
| 배포 자동화 | **AWS Amplify Hosting** (대안) | Git 연동 시 빌드·배포 자동화 (초보자 추천) |

> 초보자 추천: **Amplify Hosting**을 쓰면 S3+CloudFront를 직접 구성하지 않아도 Git push만으로 배포됩니다.

### 3.2 백엔드 (API)
| 역할 | AWS 서비스 | 설명 |
|------|-----------|------|
| API 진입점 | **API Gateway** | REST API 엔드포인트 관리 |
| 비즈니스 로직 | **Lambda (Node.js)** | 종목 조회, 추천 계산 등 함수 단위 실행 |
| 인증 | **Cognito** | 회원가입/로그인/토큰 발급 |

### 3.3 데이터
| 데이터 종류 | 저장소 | 이유 |
|-------------|--------|------|
| 종목·시설·강습 등 | **DynamoDB** | 서버리스, 자동 확장, 운영 간편 |
| (관계가 복잡해지면) | **RDS (PostgreSQL)** 대안 | 리뷰·통계 등 조인이 많아지면 전환 고려 |
| 이미지/영상 | **S3** | 미디어 파일 저장 |
| 종목 검색 | **OpenSearch** (선택) | 키워드/필터 검색 고도화 시 |

### 3.4 위치 기능 (EXPLORE NEARBY)
- **Amazon Location Service**: 지도 표시, 좌표 기반 주변 검색.
- 대안: 외부 지도 API(카카오/네이버 지도 — 국내 시설 데이터에 유리).

### 3.5 운영/보안
| 역할 | 서비스 |
|------|--------|
| 로그·모니터링 | CloudWatch |
| 권한 관리 | IAM (최소 권한 원칙) |
| 비밀값 보관 | Secrets Manager / SSM Parameter Store |
| 인프라 코드화 | AWS CDK 또는 SAM (반복 배포 자동화) |

---

## 4. MVP 단계의 최소 아키텍처 (비용 최소화)

처음에는 아래만으로 충분합니다:

```
Amplify Hosting (React)  →  API Gateway  →  Lambda  →  DynamoDB
                                             │
                                          Cognito (로그인)
                                             │
                                            S3 (이미지)
```

지도(Location Service), 검색(OpenSearch)은 2차 기능 개발 시 추가합니다.

---

## 5. 왜 이렇게 설계했나 (초보자 설명)

- **서버리스**: EC2 서버를 직접 관리하면 OS 패치, 확장 설정 등 할 일이 많습니다. Lambda는 코드만 올리면 AWS가 실행·확장을 담당합니다.
- **DynamoDB 우선**: 초기엔 데이터 구조가 단순하고 트래픽 예측이 어렵습니다. DynamoDB는 사용한 만큼만 과금되어 초기 비용이 거의 없습니다.
- **Cognito**: 로그인/비밀번호 보안을 직접 구현하면 위험합니다. 검증된 AWS 인증 서비스를 사용합니다.
