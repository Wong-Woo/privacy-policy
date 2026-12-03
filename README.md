# 사용법

`apps.yml` 파일 하나만 수정하고 push하면 앱별 개인정보 처리방침 페이지가 자동으로 만들어집니다.

---

## 1. 처음 한 번만 할 일

### 1-1. GitHub Pages 배포 방식 바꾸기

1. https://github.com/Wong-Woo/privacy-policy/settings/pages 접속
2. **Build and deployment** → **Source** 드롭다운에서 **GitHub Actions** 선택
3. 저장 버튼은 따로 없습니다. 선택하면 바로 적용됩니다.

### 1-2. 공통 정보 입력

`apps.yml` 맨 위 세 줄을 본인 정보로 바꿉니다.

```yaml
developer: "우창엽"              # 페이지에 표시될 개발자 / 개인정보 보호책임자 이름
email: "myname@gmail.com"        # 이용자가 문의할 이메일
effective_date: "2026-11-29"     # 시행일 = 이 방침을 공개하는 날 (YYYY-MM-DD)
```

---

## 2. 앱 추가하기

### 2-1. `apps.yml`의 `apps:` 아래에 앱 정보 추가

```yaml
apps:
  - id: my-memo
    name: "MyMemo"
    types: []
```

- 앱 하나는 `- id:`로 시작하는 블록 하나입니다. 앞에 붙는 공백 수(들여쓰기)를 위 예시와 똑같이 맞춰야 합니다.
- `id`: 페이지 주소가 됩니다. **영문 소문자, 숫자, 하이픈(-)**만 쓸 수 있습니다.
  `my-memo` → `https://wong-woo.github.io/privacy-policy/my-memo/`
- `name`: 페이지에 표시되는 앱 이름입니다. 한글도 쓸 수 있습니다.
- `types`: 앱에 들어간 서비스입니다. 아래 2-2에서 고릅니다.

### 2-2. `types` 고르기

앱에 실제로 들어간 SDK만 넣습니다. 여러 개면 쉼표로 구분합니다. 예: `[admob, crashlytics]`

| 앱에 이게 들어 있으면 | 넣을 값 |
|---|---|
| 아무것도 없음 (광고·분석·로그인·서버 전송 없음) | `[]` |
| Google AdMob 광고 | `admob` |
| Firebase Analytics (Google Analytics) | `firebase-analytics` |
| Firebase Crashlytics | `crashlytics` |
| Firebase 로그인/회원가입 | `firebase-auth` |

확인하는 방법: Android는 `build.gradle`의 `dependencies`, iOS는 `Podfile`이나 Swift Package 목록을 봅니다.

| 여기에 이런 이름이 있으면 | 넣을 값 |
|---|---|
| `play-services-ads` / `Google-Mobile-Ads-SDK` | `admob` |
| `firebase-analytics` / `FirebaseAnalytics` | `firebase-analytics` |
| `firebase-crashlytics` / `FirebaseCrashlytics` | `crashlytics` |
| `firebase-auth` / `FirebaseAuth` | `firebase-auth` |

### 2-3. 유료 앱이면 `paid: true`

Google Play에서 유료로 팔거나 인앱 결제가 있으면 `paid: true`를 추가합니다. "결제는 Google이 처리하며 개발자는 결제 정보를 받지 않는다"는 **구매** 조항이 들어갑니다. 무료 앱이면 이 줄을 생략합니다.

```yaml
  - id: mini-games-for-e-reader
    name: "Mini Games for E-Reader"
    types: []
    paid: true
```

### 2-4. 예시: 앱 3개

```yaml
apps:
  - id: my-memo
    name: "MyMemo"
    types: []

  - id: simple-timer
    name: "심플 타이머"
    types: [admob]

  - id: dday
    name: "D-Day 카운터"
    types: [admob, firebase-analytics, crashlytics]
    effective_date: "2027-01-15"
```

- `effective_date`를 적은 앱은 그 날짜가 시행일이 되고, 적지 않은 앱은 맨 위의 공통 날짜를 씁니다.
- 특정 앱만 개발자명이나 이메일이 다르면 그 앱 블록에 `developer:`, `email:`을 추가합니다.

---

## 3. 배포하기

VS Code 터미널에서 실행합니다.

```bash
git add apps.yml
git commit -m "Add MyMemo privacy policy"
git push
```

1. https://github.com/Wong-Woo/privacy-policy/actions 접속
2. 맨 위 실행 항목이 **초록색 ✔**가 되면 배포가 끝난 것입니다. 1~2분 걸립니다.
3. https://wong-woo.github.io/privacy-policy/my-memo/ 를 열어서 확인합니다.

**빨간색 ✖**라면 그 항목 → `build` → `Run npm run build` 단계를 열어 보세요. `✖`로 시작하는 줄에 원인이 적혀 있습니다. 실패해도 기존 페이지는 그대로 유지됩니다.

| 오류 메시지 | 고치는 법 |
|---|---|
| `id 는 영문 소문자·숫자·하이픈만…` | `id`에서 대문자·한글·공백 제거 |
| `id 가 중복됩니다` | 다른 앱과 겹치지 않는 `id`로 변경 |
| `알 수 없는 type '…'` | 2-2 표에 있는 값으로 수정 (오타 확인) |
| `email 형식이 올바르지 않습니다` | `email` 값 확인 |
| `effective_date 는 YYYY-MM-DD…` | `"2026-11-29"` 형식으로 수정 |
| `apps.yml 을 읽을 수 없습니다` | 들여쓰기, 콜론(`:`) 뒤 공백, 대괄호 짝 확인 |

---

## 4. 스토어에 주소 등록하기

주소: `https://wong-woo.github.io/privacy-policy/<id>/`

| 스토어 | 입력 위치 |
|---|---|
| Google Play | Play Console → 앱 선택 → **정책 및 프로그램 → 앱 콘텐츠** → **개인정보처리방침** |
| App Store | App Store Connect → 앱 선택 → **앱 정보** → **개인정보 처리방침 URL** |

- 페이지는 방문자의 브라우저 언어(한국어/English/日本語/中文)로 자동 표시됩니다. 언어를 고정하려면 주소 뒤에 `?lang=en`을 붙입니다 (`ko`, `en`, `ja`, `zh`).
- Play Console의 **데이터 보안** 설문과 App Store의 **앱 개인정보 보호** 설문도 `types`와 같은 내용으로 답해야 심사에서 문제가 없습니다.

---

## 5. 수정·삭제하기

| 하고 싶은 것 | 방법 | 시행일 |
|---|---|---|
| 앱에 광고 등 서비스 추가/제거 | 그 앱의 `types` 수정 | 그 앱에 `effective_date: "변경일"` 추가 |
| 앱 이름 변경 | `name`만 수정 | 그대로 |
| 앱 삭제 | 해당 `- id:` 블록 통째로 삭제 | — |
| 이메일 변경 | 맨 위 `email` 수정 | 그대로 |

수정한 뒤에는 **3. 배포하기**를 똑같이 진행합니다.

**`id`는 스토어에 등록한 뒤에는 바꾸지 마세요.** `id`를 바꾸면 주소가 바뀌어서 스토어에 등록한 링크가 깨집니다.

---

## 6. (선택) push 전에 내 PC에서 미리 보기

```bash
npm install      # 처음 한 번만
npm run build
```

`dist/<id>/index.html` 파일을 더블클릭해서 브라우저로 확인합니다. `dist/` 폴더는 git에 올라가지 않습니다.

---

> 이 템플릿은 위 4가지 서비스만 다룹니다. 자체 서버, 결제, 위치정보, 사진 업로드 등을 쓰는 앱은 `templates/` 폴더의 문구를 직접 추가해야 합니다. 법률 자문을 대신하지 않습니다.
