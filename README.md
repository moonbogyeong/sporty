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

## 배포

`docs/06-aws-deploy-guide.md` 참고.

## 로컬 실행

```bash
cd app
npm install
npm run dev
```
