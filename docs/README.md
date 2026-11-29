# SPORTY 설계 문서

스포츠 탐색·추천 플랫폼 **SPORTY**의 설계안입니다. (코드 작성 전 단계)

## 문서 목록
1. [서비스 요구사항 정의서](./01-requirements.md)
2. [시스템 아키텍처 (AWS)](./02-architecture.md)
3. [데이터베이스 설계](./03-database.md)
4. [화면 구성 및 사용자 흐름](./04-screens-and-flow.md)
5. [개발 단계별 작업 목록](./05-dev-roadmap.md)

## 4대 핵심 기능
- **DISCOVER** — 스포츠 종목 탐색
- **FIND MY SPORT** — 성향 테스트 기반 맞춤 추천
- **EXPLORE NEARBY** — 주변 시설 탐색
- **EXPERIENCE** — 강습/동호회/행사

## 기술 스택 요약
- 프런트엔드: React (Vite)
- 호스팅: AWS Amplify Hosting (또는 S3 + CloudFront)
- 백엔드: API Gateway + Lambda (Node.js)
- 인증: Amazon Cognito
- 데이터: DynamoDB, S3(미디어)
- 지도: Amazon Location Service (또는 카카오/네이버 지도)
