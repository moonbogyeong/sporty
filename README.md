# SPORTY

스포츠 탐색·추천 플랫폼. 팀 **뭐조** (문보경, 장유진).

## 구성 (AWS)

브라우저 → Amplify(화면) → API Gateway → Lambda → DynamoDB

| 역할 | AWS 서비스 | 폴더 |
|------|-----------|------|
| 웹사이트 제공 | Amplify Hosting | `app/` |
| 요청 받기 | API Gateway | `backend/template.yaml` |
| 서버 처리 | Lambda | `backend/src/` |
| 데이터 저장 | DynamoDB | `backend/` |

## 폴더

- `app/` — React(Vite) 프런트엔드
- `backend/` — SAM 템플릿 + Lambda + DynamoDB 시드
- `docs/` — 요구사항·설계·Sprint 계획·배포 가이드

## 작업 기록

개선 작업 전체 내역(진단 MBTI식 재설계, 추천 로직, 디자인, 내 주변 등)은 Notion에 정리되어 있습니다.

- [SPORTY 앱 개선 작업 기록 (Notion)](https://app.notion.com/p/43cc12f04b8281a497cbfcd16e6d986f?pvs=204)

## 배포

`docs/06-aws-deploy-guide.md` 참고.

## 로컬 실행

```bash
cd app
npm install
npm run dev
```
