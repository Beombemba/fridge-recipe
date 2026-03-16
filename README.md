# 🍳 오늘 뭐 해먹지?

냉장고 재료를 등록하면 AI가 유통기한 임박 재료를 우선 활용하는 레시피를 추천해주는 앱입니다.

## 기능
- 냉장고 재료 등록/삭제 (카테고리, 유통기한, 수량)
- 유통기한 D-day 자동 계산 및 임박 알림
- AI 기반 레시피 추천 (Gemini API 사용, 무료)
- 모바일 최적화 UI

## 배포 방법

### 1. 이 저장소를 GitHub에 올리기

```bash
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/내아이디/fridge-recipe.git
git push -u origin main
```

### 2. Vercel에서 배포하기

1. [vercel.com](https://vercel.com) 접속 → GitHub 계정으로 로그인
2. "Add New Project" 클릭
3. 방금 올린 저장소 선택 → Import
4. **Environment Variables** 섹션에서:
   - Key: `GEMINI_API_KEY`
   - Value: Google AI Studio에서 발급받은 API 키
5. "Deploy" 클릭 → 끝!

### 3. 완성!
`https://내프로젝트.vercel.app` 주소로 어디서든 접속 가능

## 로컬 개발

```bash
npm install
# .env.local 파일 생성 후 GEMINI_API_KEY 입력
npm run dev
```

## 기술 스택
- Next.js 14 (App Router)
- Gemini 2.0 Flash API (무료)
- localStorage (재료 저장)
