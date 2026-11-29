# Privacy Policy

앱별 개인정보 처리방침 페이지 생성기입니다. 한국어 · English · 日本語 · 中文 4개 언어를 지원합니다.
**`apps.yml` 한 파일만 수정하고 push하면** 앱마다 페이지가 자동으로 생성되어 배포됩니다.

- 목록: https://wong-woo.github.io/privacy-policy/
- 앱별: https://wong-woo.github.io/privacy-policy/<id>/

---

## 처음 한 번만 설정

1. **GitHub Pages 배포 방식 변경**
   저장소 → Settings → Pages → Build and deployment → **Source: GitHub Actions** 선택
2. **`apps.yml` 공통 정보 입력**
   ```yaml
   developer: "우창엽"          # 개발자 / 개인정보 보호책임자
   email: "me@example.com"     # 문의 이메일
   effective_date: "2026-11-29"
   ```

## 앱 추가하기

`apps.yml`의 `apps:` 아래에 앱을 추가합니다.

```yaml
apps:
  - id: my-memo                 # 주소: /privacy-policy/my-memo/
    name: "MyMemo"
    types: []                   # 아무것도 수집하지 않는 앱

  - id: my-timer
    name: "심플 타이머"
    types: [admob, firebase-analytics]
    effective_date: "2027-01-15"  # (선택) 이 앱만 다른 시행일
```

| 항목 | 설명 |
|---|---|
| `id` | 주소에 쓰이는 이름. 영문 소문자·숫자·하이픈만 가능. **한 번 스토어에 등록한 뒤에는 바꾸지 마세요** (링크가 깨짐) |
| `name` | 페이지에 표시되는 앱 이름 (한글 가능) |
| `types` | 앱이 쓰는 서비스 (아래 표). 없으면 `[]` |
| `effective_date` | (선택) 생략하면 공통 시행일 |
| `developer`, `email` | (선택) 이 앱만 다른 값을 쓸 때 |

### types 종류

| type | 언제 넣나 | 추가되는 내용 |
|---|---|---|
| *(없음)* `[]` | 서버 전송·광고·분석 없음 | "수집하지 않습니다" 방침 |
| `admob` | Google AdMob 광고 | 광고 ID 등 수집 항목, 맞춤형 광고 거부 방법 |
| `firebase-analytics` | Firebase / Google Analytics | 이용 기록·기기 정보 수집 항목 |
| `crashlytics` | Firebase Crashlytics | 오류 로그 수집 항목 |
| `firebase-auth` | Firebase 로그인·회원가입 | 계정 정보, 회원 탈퇴 방법 |

하나라도 넣으면 처리 위탁, 국외 이전(Google LLC), 파기, 안전성 확보 조치, 신고 기관(한국어) 조항이 자동으로 추가됩니다. 조항 번호도 자동으로 매겨집니다.

> Firebase를 넣으면 SDK 종류에 따라 통계가 자동으로 수집되는 경우가 있습니다. 예를 들어 `firebase-analytics`는 다른 Firebase SDK와 함께 들어오는 경우가 많습니다. 실제 앱에 포함된 SDK를 기준으로 `types`를 고르세요.

## 반영하기

```bash
git add apps.yml
git commit -m "Add MyMemo"
git push
```

push하면 GitHub Actions가 자동으로 빌드하고 배포하며, 1~2분 걸립니다. 진행 상황과 오류는 저장소의 **Actions** 탭에서 확인합니다.
`apps.yml`을 잘못 적으면(예: 없는 type, 잘못된 id) 빌드가 실패하고 Actions 로그에 이유가 나옵니다. 이 경우 기존 페이지는 그대로 유지됩니다.

### 내 PC에서 미리 보기 (선택)

```bash
npm install      # 처음 한 번
npm run build    # dist/ 폴더에 생성
```
`dist/<id>/index.html`을 브라우저로 열어서 확인합니다.

## 스토어에 등록

| 스토어 | 위치 |
|---|---|
| Google Play | Play Console → 앱 콘텐츠 → 개인정보처리방침 |
| App Store | App Store Connect → 앱 정보 → 개인정보 처리방침 URL |

주소: `https://wong-woo.github.io/privacy-policy/<id>/`
특정 언어로 고정하려면 주소 끝에 `?lang=en`을 붙입니다 (`ko` `en` `ja` `zh`). 붙이지 않으면 방문자의 브라우저 언어로 표시됩니다.

스토어의 데이터 보안(Play) / 개인정보 라벨(App Store) 설문도 `types`와 같은 내용으로 답해야 심사에서 문제가 없습니다.

## 시행일은 언제 바꾸나

- **새 앱 추가**: 그 앱에 `effective_date`를 적거나 공통 값을 씁니다. 다른 앱은 건드리지 않습니다.
- **앱의 `types` 변경** (예: 광고 추가): 그 앱의 `effective_date`를 바꾼 날로 변경합니다.
- **템플릿 문구 수정**: 모든 앱이 바뀌므로 공통 `effective_date`를 바꾸고, 앱별로 적어 둔 날짜가 있으면 그것도 함께 바꿉니다.

## 문구 수정 (고급)

본문은 `templates/<언어>.html`에 있습니다.

- `{{app}}` `{{developer}}` `{{email}}` `{{date}}` — 값으로 치환
- `{{#if admob}} … {{/if}}` — 해당 type이 있을 때만 표시
- `{{#if collects}} … {{/if}}` — type이 하나라도 있을 때만 표시
- `{{#unless collects}} … {{/unless}}` — type이 하나도 없을 때만 표시

새 type을 추가하려면 [build.js](build.js)의 `TYPES` 목록에 이름을 넣고, 4개 언어 템플릿에 `{{#if 새type}}` 블록을 추가합니다.

## ⚠️ 참고

이 템플릿은 일반적인 개인 개발 앱 기준의 예시이며 법률 자문이 아닙니다. 위 4가지 외의 서비스(자체 서버, 결제, 위치정보, 카메라 사진 업로드 등)를 쓰는 앱은 문구를 따로 추가해야 합니다.

## 폴더 구조

```
apps.yml                     # ← 이것만 수정
templates/{ko,en,ja,zh}.html # 처리방침 본문 템플릿
assets/                      # 스타일, 언어 전환 스크립트
build.js                     # 생성 스크립트
.github/workflows/deploy.yml # push 시 자동 빌드·배포
```
