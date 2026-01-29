# 📚 나의 시간표 매니저 - 완벽 가이드

## 🎯 프로젝트 소개

대학생을 위한 현대적이고 세련된 시간표 관리 웹페이지입니다. 다크 모드, glassmorphism 효과, 파스텔 색상으로 트렌디하게 디자인되었으며, 강의 추가, 시간표 시각화, 공강 시간 계산, 과제 메모 기능을 모두 포함하고 있습니다.

---

## 🚀 실행 방법 (초보자 가이드)

### 1단계: 파일 준비 확인
다음 3개 파일이 같은 폴더에 있는지 확인하세요:
- `index.html`
- `style.css`
- `script.js`

### 2단계: 브라우저에서 열기
**방법 1) 파일 탐색기 사용**
1. 파일 탐색기를 열어 위 폴더로 이동
2. `index.html` 파일을 더블클릭
3. 기본 브라우저에서 자동으로 열림

**방법 2) VS Code 사용**
1. VS Code에서 `index.html` 파일을 우클릭
2. "Open with Live Server" 선택 (Live Server 확장 필요)
3. 또는 `index.html`을 드래그해서 브라우저 주소창에 놓기

**방법 3) 직접 주소 입력**
1. 브라우저를 열기
2. 주소창에 다음 입력: `file:///C:/Users/정태우/Desktop/vibe/index.html`
3. Enter 키 누르기

### 3단계: 사용하기
✅ 완료! 이제 시간표를 만들 수 있습니다:

1. **왼쪽 폼**에서 강의 정보 입력:
   - 강의명 (예: 데이터베이스)
   - 강의실 (예: 공학관 101호)
   - 요일 선택 (월~금)
   - 시작/종료 시간 선택

2. **"추가하기" 버튼** 클릭

3. **오른쪽 시간표**에 자동으로 표시됨

4. **강의 칸을 클릭**하면 메모 추가 가능

---

## 📝 주요 기능 설명

### 1️⃣ 강의 추가 및 시간표 표시
- 9시~18시 범위에서 30분 단위로 강의 입력 가능
- 자동으로 파스텔 색상 할당
- 추가된 강의 목록 왼쪽에 표시
- 브라우저 종료 후에도 자동 저장 (로컬 스토리지)

### 2️⃣ 메모 기능
- 각 강의 칸을 클릭하면 메모 모달 팝업
- 과제, 시험 일정 등 작성 가능
- 브라우저 종료 후에도 자동 저장

### 3️⃣ 공강 시간 계산
- "공강 시간 보기" 버튼 클릭
- 요일별 빈 시간 자동 계산 및 표시
- 최소 30분 이상의 연속 공강만 표시

### 4️⃣ 기타 기능
- **초기화**: 모든 강의 삭제 (확인 후 진행)
- **이미지 저장**: 브라우저 스크린샷 또는 PDF 인쇄로 저장
- **반응형**: 모바일, 태블릿, PC 모두 지원

---

## ✏️ 수정 포인트 3가지

### 🔧 포인트 1: 디자인 색상 변경 (쉬움)

**위치**: `style.css` 파일, 맨 위 `:root` 섹션

**현재 코드**:
```css
:root {
    --bg-dark: #0f0f1e;           /* 배경색 */
    --primary: #667eea;           /* 포인트 색상 (보라색) */
    --text-primary: #e0e0ff;      /* 텍스트 색상 */
}
```

**수정 방법** (예: 파란색 테마로 변경):
```css
:root {
    --bg-dark: #0a0e27;           /* 더 어두운 파란색 */
    --primary: #3b82f6;           /* 파란색 포인트 */
    --text-primary: #dbeafe;      /* 밝은 파란 톤 텍스트 */
}
```

**다른 색상 제안**:
- 🟢 초록색: `#10b981` (포인트)
- 🔴 빨강색: `#ef4444` (포인트)
- 🟡 노랑색: `#f59e0b` (포인트)

---

### 🔧 포인트 2: 시간 범위 변경 (중간)

**위치**: `script.js` 파일, 맨 위 상수 정의 부분

**현재 코드**:
```javascript
const START_HOUR = 9;    // 9시 시작
const END_HOUR = 18;     // 18시(오후 6시) 종료
```

**수정 방법** (예: 8시~20시로 변경):
```javascript
const START_HOUR = 8;    // 8시 시작
const END_HOUR = 20;     // 20시 종료
```

**추가 수정 필요**: `index.html`의 시간 선택 옵션도 함께 수정
```html
<!-- 현재는 09:00~18:00까지만 있음 -->
<!-- 08:00, 19:00, 20:00 옵션 추가 필요 -->
```

---

### 🔧 포인트 3: 강의 최대 개수 제한 추가 (중간)

**위치**: `script.js` 파일의 `addCourse()` 함수

**현재 코드** (제한 없음):
```javascript
function addCourse(e) {
    e.preventDefault();
    // ... 유효성 검사 ...
    courses.push(course);
}
```

**수정 방법** (최대 20개 강의 제한):
```javascript
function addCourse(e) {
    e.preventDefault();
    
    // 기존 유효성 검사...
    
    // 🆕 강의 개수 검사 추가
    if (courses.length >= 20) {
        alert('강의는 최대 20개까지만 추가할 수 있습니다!');
        return;
    }
    
    courses.push(course);
    // ... 나머지 코드 ...
}
```

---

## 🎨 추가 커스터마이징 아이디어

### 🌙 라이트 모드 추가하기
`style.css`에서 `--bg-dark`와 `--text-primary` 값을 반전시킨 새로운 클래스를 만들고, JavaScript에서 토글 버튼으로 제어:

```javascript
function toggleDarkMode() {
    document.body.classList.toggle('light-mode');
}
```

### 📱 푸시 알림 추가하기
특정 시간에 강의 알림을 받으려면:

```javascript
function setClassReminder(course) {
    const [hour, min] = course.startTime.split(':').map(Number);
    const reminderTime = new Date();
    reminderTime.setHours(hour - 1);  // 1시간 전
    reminderTime.setMinutes(min);
}
```

### 📊 CSV 내보내기
강의 목록을 엑셀 형식으로 내보내기:

```javascript
function exportToCSV() {
    const csvContent = courses.map(c => 
        `${c.name},${c.classroom},${DAYS[c.day]},${c.startTime}-${c.endTime}`
    ).join('\n');
    
    const link = document.createElement('a');
    link.href = 'data:text/csv;charset=utf-8,' + encodeURI(csvContent);
    link.download = 'timetable.csv';
    link.click();
}
```

---

## 🐛 자주 묻는 질문 (FAQ)

**Q1: 강의를 수정하려면?**
A: 현재는 삭제 후 다시 추가해야 합니다. 추후 업데이트로 편집 기능 추가 예정입니다.

**Q2: 여러 브라우저에서 공유하려면?**
A: 각 브라우저는 독립적인 로컬 스토리지를 사용합니다. 시간표를 다른 기기로 옮기려면:
- 현재는 메모장에 필사하거나
- 향후 JSON 파일 내보내기/가져오기 기능 추가 예정

**Q3: 모바일에서도 잘 작동합니까?**
A: 네! 반응형 디자인으로 모든 크기의 기기에서 최적화됩니다.

**Q4: 저장된 데이터는 어디에?**
A: 브라우저의 로컬 스토리지에 저장됩니다. 브라우저 캐시 삭제 시 사라집니다.

---

## 📋 기술 스택

- **HTML5**: 시맨틱 구조
- **CSS3**: Glassmorphism, Grid, Flexbox, 애니메이션
- **Vanilla JavaScript**: 순수 JS, 외부 라이브러리 없음
- **로컬 스토리지**: 데이터 영속성

---

## 💡 팁 & 트릭

1. **단축키**: `Ctrl+P` (또는 `Cmd+P`)로 인쇄하면 PDF로 시간표 저장 가능
2. **공강 최대화**: "공강 시간 보기" 버튼으로 수강 신청 전 확인
3. **그룹 공부**: 시간표를 PDF로 저장해 친구들과 공유
4. **저장 자동화**: 매번 "저장"을 클릭하지 않아도 자동 저장됨

---

## 🤝 피드백 & 개선 사항

이 프로젝트는 계속 발전 중입니다. 다음 기능들을 추가할 계획입니다:

- ✅ 강의 편집 기능
- ✅ 캘린더 통합 (Google Calendar)
- ✅ 강의별 커스텀 색상 선택
- ✅ 시간표 공유 링크
- ✅ 다크/라이트 모드 토글
- ✅ 시간표 템플릿 (미리 만들어진 조합)

---

## 📄 라이선스

이 프로젝트는 개인 학습 목적으로 자유롭게 사용할 수 있습니다.

---

**작성일**: 2026년 1월 29일
**버전**: 1.0.0
**작성자**: 숙련된 웹 개발자 🚀
