# Privacy Policy

앱별 개인정보 처리방침(한국어 / English / 日本語 / 中文)을 GitHub Pages로 호스팅합니다.

## 구조

```
index.html          # 앱 목록
assets/style.css    # 공통 스타일 (다크 모드 지원)
assets/lang.js      # 언어 전환 (?lang=ko|en|ja|zh, 브라우저 언어 자동 감지)
sample-app/         # 앱 하나 = 폴더 하나 (템플릿)
  index.html
.nojekyll           # Jekyll 처리 비활성화
```

## 새 앱 추가

1. `sample-app` 폴더를 복사해 앱 이름으로 변경 (예: `my-app`, 영문 소문자·하이픈 권장)
2. 새 폴더의 `index.html`에서 아래 값을 모두 바꾸기
   - `{{APP_NAME}}` — 앱 이름
   - `{{DEVELOPER_NAME}}` — 개발자/회사명
   - `{{CONTACT_EMAIL}}` — 문의 이메일
   - `{{EFFECTIVE_DATE}}` — 시행일 (예: 2026-11-29)
3. 루트 `index.html`의 `app-list`에 링크 추가
4. 앱이 광고·분석 SDK·로그인 등을 도입하면 해당 내용에 맞게 본문 수정 필요
   (현재 템플릿은 **개인정보를 전혀 수집하지 않는 앱** 기준)

## 배포

```bash
git init
git add .
git commit -m "Add privacy policy pages"
git branch -M main
git remote add origin https://github.com/<USERNAME>/privacy-policy.git
git push -u origin main
```

GitHub 저장소 → **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`** 저장.

배포 후 주소:

- 목록: `https://<USERNAME>.github.io/privacy-policy/`
- 앱별: `https://<USERNAME>.github.io/privacy-policy/my-app/`
- 언어 지정: `.../my-app/?lang=en` (스토어별로 언어 고정 링크가 필요할 때)
