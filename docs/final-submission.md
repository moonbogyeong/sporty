# SPORTY 최종 제출 안내 (15주차)

마감: 2026-12-14(월) 00:00 KST · 2분반 4팀 · 뭐조

---

## 1. 제출 전 체크리스트

- [ ] Notion 페이지 내용 최종 확인 (깨진 글자 수정 완료 ✅)
- [ ] 팀원 역할 분담 맞는지 확인
- [ ] 장유진 학번 채우기
- [ ] 브라우저에서 전체 흐름 직접 시험 (진단 → 추천 → 상세 → 저장 → 투표)
- [ ] (선택) 시연 영상 / 스크린샷
- [ ] Notion 페이지 **Publish** (Share → Publish)
- [ ] 로그아웃한 창에서 Publish 링크 열리는지 확인
- [ ] Slack #5-과제제출 에 글 올리기

---

## 2. Notion Publish 방법

1. Notion 페이지 우측 상단 **Share** 클릭
2. **Publish** 탭 선택 → **Publish** 버튼 클릭
3. 생성된 공개 링크(`*.notion.site`) 복사
4. **시크릿 창(로그아웃 상태)**에서 그 링크를 열어 내용이 다 보이는지 확인

> Publish 링크 = 평가자가 로그인 없이 볼 수 있는 주소. 이걸 Slack에 올립니다.

---

## 3. Slack #5-과제제출 제출 글 (복사용)

```
[팀 최종 제출] 2분반 4팀 · 뭐조 — SPORTY (나에게 맞는 스포츠 찾기, AWS)

팀원
- 20262646 문보경
- (학번) 장유진

① 실행 링크: https://main.d5vasnv3rqsd5.amplifyapp.com
② Notion 제출 문서(Publish): (여기에 Publish 링크 붙여넣기)

요약: 성향·생활조건·실력 10문항 진단으로 100가지 스포츠 중 맞춤 종목을
고정 점수로 추천하고, 종목 상세·관심 저장·인기 투표로 참여하는 서비스입니다.
AWS: Amplify + API Gateway + Lambda + DynamoDB (ap-southeast-2).
```

> 올리기 전에 바꿀 곳 2군데: **장유진 학번**, **Notion Publish 링크**

---

## 4. 발표 당일 시연 순서 (10분)

1. 실행 링크 접속 → 홈 화면
2. "내 스포츠 찾기" → 10문항 진단
3. 고정 점수 추천 결과(스포츠 3개 + 추천 이유)
4. 추천 종목 눌러 상세(난이도·장비·비용) 확인
5. 관심 종목 저장 → 다시 접속해도 유지됨 보여주기
6. 인기 투표 → 홈 인기 순위 TOP3 확인
7. 공유 링크(?result=) 복원 시연
8. 한계 질문 답변: 종목 데이터는 유형 수준(실제 개별 시설·좌표 아님), GPS는 안정성 위해 제거

---

## 5. 주요 링크 모음

- 실행 사이트: https://main.d5vasnv3rqsd5.amplifyapp.com
- GitHub: https://github.com/moonbogyeong/sporty
- Notion 제출 페이지(비공개, Publish 전): https://app.notion.com/p/435c12f04b8281d2885ec86c115eac76
- API Gateway: https://ohvtrklas1.execute-api.ap-southeast-2.amazonaws.com/prod
- AWS 리전: ap-southeast-2 (시드니)
- 최종 커밋: 62689c4
