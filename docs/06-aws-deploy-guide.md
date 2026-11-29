# SPORTY — AWS 배포 가이드 (실습 권장 구성)

실습 가이드 표의 구성을 그대로 따릅니다.

| 역할 | AWS 서비스 | 폴더/파일 |
|------|-----------|-----------|
| 웹사이트 제공 | Amplify Hosting | `app/` (React) |
| 요청 받기 | API Gateway | `backend/template.yaml` |
| 서버 처리 | Lambda | `backend/src/index.mjs` |
| 데이터 저장 | DynamoDB | `backend/template.yaml` + `backend/seed/` |
| 로그 확인 | CloudWatch | (Lambda가 자동 기록) |

전체 흐름: **브라우저 → Amplify(화면) → API Gateway → Lambda → DynamoDB**

---

## 0. 준비물 (한 번만)

이 작업들은 **본인이 직접** 해야 합니다 (Kiro는 본인 AWS 계정에 로그인할 수 없음).

1. **AWS CLI 설치**: https://aws.amazon.com/cli/
2. **AWS SAM CLI 설치**: https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html
3. **AWS 자격증명 설정** (터미널 로그인):
   ```powershell
   aws configure
   ```
   - Access Key / Secret Key 입력 (AWS 콘솔 > IAM > 보안 자격 증명에서 발급)
   - region: `ap-southeast-2` (시드니)
   - ⚠️ 키 값은 절대 Notion·GitHub에 올리지 마세요.
4. **예산 알림 설정** (요금폭탄 방지): AWS 콘솔 > Billing > Budgets > 예: $5 초과 시 메일

---

## 1. 백엔드 배포 (DynamoDB + Lambda + API Gateway)

`backend` 폴더에서 실행합니다.

```powershell
# 1-1. Lambda 의존성 설치
cd backend/src
npm install
cd ..

# 1-2. 빌드 & 배포 (처음엔 --guided 로 질문에 답하며 진행)
sam build
sam deploy --guided
```

`sam deploy --guided` 질문 예시 답:
- Stack Name: `sporty-backend`
- AWS Region: `ap-southeast-2`
- Confirm changes before deploy: `N`
- Allow SAM CLI IAM role creation: `Y`
- Disable rollback: `N`
- SportsFunction may not have authorization defined, Is this okay?: `Y` (공개 조회 API라 OK)
- Save arguments to configuration file: `Y`

배포가 끝나면 **Outputs**에 아래가 출력됩니다. ← 이게 그 `execute-api` 주소!
```
ApiUrl   https://xxxxxxxxxx.execute-api.ap-southeast-2.amazonaws.com/prod
```
이 주소를 복사해 두세요.

---

## 2. 종목 데이터 넣기 (DynamoDB 시드)

```powershell
# backend 폴더에서
cd seed
npm init -y            # (최초 1회) 또는 backend/src 의 node_modules 재사용
node seed.mjs
```
> seed.mjs는 `@aws-sdk` 패키지가 필요합니다. `backend/src`에서 `npm install` 했다면
> 그 node_modules를 쓰거나, seed 폴더에서도 `npm install @aws-sdk/client-dynamodb @aws-sdk/lib-dynamodb` 하세요.

확인: 브라우저에서 `위 ApiUrl/sports` 열면 종목 8개가 JSON으로 보여야 합니다.

---

## 3. 프런트엔드를 API에 연결

`app/.env` 파일을 만들고 1번에서 복사한 주소를 넣습니다:

```
VITE_API_URL=https://xxxxxxxxxx.execute-api.ap-southeast-2.amazonaws.com/prod
```

로컬 확인:
```powershell
cd app
npm run dev
```
화면 아래에 "DynamoDB 연결됨"이 보이면 성공입니다.

---

## 4. 프런트엔드 배포 (Amplify Hosting)

### 방법 A — GitHub 연동 (권장, 자동 배포)
1. 코드를 GitHub 저장소에 push
2. AWS 콘솔 > **Amplify** > New app > Host web app > GitHub 연결
3. 저장소/브랜치 선택, 앱 루트를 `app` 으로 지정 (`app/amplify.yml` 사용됨)
4. 환경 변수에 `VITE_API_URL` 추가 (3번과 동일 값)
5. 배포 완료 → `https://main.xxxx.amplifyapp.com` 주소 생성

### 방법 B — 수동 업로드
```powershell
cd app
npm run build          # dist 폴더 생성
```
Amplify 콘솔에서 `dist` 폴더를 드래그 업로드.

---

## 5. 최종 확인 (완료 기준)

- [ ] 배포된 `amplifyapp.com` 주소 접속 → 종목 목록 표시
- [ ] 종목 클릭 → 상세 표시
- [ ] **다른 브라우저/새로고침**에서도 동일하게 조회 (DynamoDB에서 오므로 유지됨)
- [ ] `ApiUrl/sports` 직접 열어 JSON 응답 확인

---

## 6. 요금폭탄 방지 체크

- DynamoDB: `PAY_PER_REQUEST` (쓴 만큼만) ✅
- Lambda/API Gateway: 호출량 적으면 거의 무료
- 실습 종료 후 정리하려면:
  ```powershell
  sam delete --stack-name sporty-backend
  ```
  (DynamoDB 테이블·Lambda·API Gateway가 한 번에 삭제됨)
