/* ============================================
   나의 시간표 매니저 - 스크립트
   강의 추가, 시간표 표시, 메모, 이미지 저장 기능
   ============================================ */

// ============================================
// 상수 및 전역 변수
// ============================================

const DAYS = ['월', '화', '수', '목', '금'];
const START_HOUR = 9;
const END_HOUR = 18;
const PASTEL_COLORS = [
    'pastel-1', 'pastel-2', 'pastel-3', 'pastel-4', 'pastel-5', 'pastel-6'
];
const PASTEL_BG_COLORS = [
    'bg-pastel-1', 'bg-pastel-2', 'bg-pastel-3', 
    'bg-pastel-4', 'bg-pastel-5', 'bg-pastel-6'
];

// 강의 데이터 저장소
let courses = [];
let courseIdCounter = 0;
let courseMemos = {};

// ============================================
// 초기화
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    initializeTimetable();
    attachEventListeners();
    loadFromLocalStorage();
});

// 시간표 초기화
function initializeTimetable() {
    const timetableGrid = document.getElementById('timetableGrid');
    timetableGrid.innerHTML = '';

    // 9시부터 18시까지, 1시간 단위로 행 생성
    // 하지만 내부적으로는 30분 단위 지원
    for (let hour = START_HOUR; hour < END_HOUR; hour++) {
        const timeRow = document.createElement('div');
        timeRow.className = 'time-row';
        timeRow.dataset.hour = hour;

        // 시간 레이블
        const timeSlot = document.createElement('div');
        timeSlot.className = 'time-slot';
        timeSlot.textContent = `${String(hour).padStart(2, '0')}:00`;
        timeRow.appendChild(timeSlot);

        // 각 요일별 칸
        for (let day = 0; day < 5; day++) {
            const daySlot = document.createElement('div');
            daySlot.className = 'day-slot';
            daySlot.dataset.day = day;
            daySlot.dataset.hour = hour;
            daySlot.dataset.type = 'hour-start'; // 1시간 블록의 시작
            daySlot.id = `slot-${day}-${hour}-00`;

            timeRow.appendChild(daySlot);
        }

        timetableGrid.appendChild(timeRow);
    }
}

// 이벤트 리스너 등록
function attachEventListeners() {
    // 폼 제출
    document.getElementById('addClassForm').addEventListener('submit', addCourse);

    // 버튼들
    document.getElementById('clearBtn').addEventListener('click', clearAllCourses);
    document.getElementById('saveImageBtn').addEventListener('click', saveAsImage);
    document.getElementById('freeTimeBtn').addEventListener('click', toggleFreeTime);
    document.getElementById('saveJSONBtn').addEventListener('click', saveToJSON);
    document.getElementById('loadJSONBtn').addEventListener('click', function() {
        document.getElementById('jsonFileInput').click();
    });
    document.getElementById('jsonFileInput').addEventListener('change', loadFromJSON);

    // 모달
    document.querySelector('.modal-close').addEventListener('click', closeModal);
    document.getElementById('closeMemoBtn').addEventListener('click', closeModal);
    document.getElementById('saveMemoBtn').addEventListener('click', saveMemo);
}

// ============================================
// 강의 추가 기능
// ============================================

function addCourse(e) {
    e.preventDefault();

    const courseName = document.getElementById('courseName').value.trim();
    const classroom = document.getElementById('classroom').value.trim();
    const day = parseInt(document.getElementById('day').value);
    const startTime = document.getElementById('startTime').value;
    const endTime = document.getElementById('endTime').value;

    // 유효성 검사
    if (!courseName || !classroom || isNaN(day) || !startTime || !endTime) {
        alert('모든 필드를 입력해주세요!');
        return;
    }

    // 시간 검증
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);
    const startTotalMin = startHour * 60 + startMin;
    const endTotalMin = endHour * 60 + endMin;

    if (startTotalMin >= endTotalMin) {
        alert('종료 시간이 시작 시간보다 빨라야 합니다!');
        return;
    }

    // 강의 객체 생성
    const course = {
        id: courseIdCounter++,
        name: courseName,
        classroom: classroom,
        day: day,
        startTime: startTime,
        endTime: endTime,
        color: PASTEL_BG_COLORS[courses.length % PASTEL_BG_COLORS.length],
        colorClass: PASTEL_COLORS[courses.length % PASTEL_COLORS.length]
    };

    courses.push(course);
    courseMemos[course.id] = '';

    // UI 업데이트
    renderCourseList();
    renderTimetable();
    saveToLocalStorage();

    // 폼 초기화
    document.getElementById('addClassForm').reset();
}

// ============================================
// UI 렌더링 함수
// ============================================

// 강의 목록 렌더링
function renderCourseList() {
    const courseList = document.getElementById('courseList');
    courseList.innerHTML = '';

    courses.forEach(course => {
        const li = document.createElement('li');
        li.className = `course-item ${course.colorClass}`;

        const info = document.createElement('div');
        info.className = 'course-info';
        info.innerHTML = `
            <div class="course-name">${course.name}</div>
            <div class="course-meta">
                ${DAYS[course.day]} | ${course.startTime}-${course.endTime} | ${course.classroom}
            </div>
        `;

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn-delete';
        deleteBtn.textContent = '삭제';
        deleteBtn.addEventListener('click', () => deleteCourse(course.id));

        li.appendChild(info);
        li.appendChild(deleteBtn);
        courseList.appendChild(li);
    });
}

// 시간표 렌더링
function renderTimetable() {
    // 모든 칸 초기화
    const allSlots = document.querySelectorAll('.day-slot');
    allSlots.forEach(slot => {
        slot.innerHTML = '';
        slot.classList.remove('filled');
    });

    // 각 강의를 시간표에 배치
    courses.forEach(course => {
        const [startHour, startMin] = course.startTime.split(':').map(Number);
        const [endHour, endMin] = course.endTime.split(':').map(Number);

        // 시작 시간부터 종료 시간까지의 모든 30분 블록 찾기
        const slots = findSlotsForCourse(course.day, startHour, startMin, endHour, endMin);
        
        // 첫 번째 슬롯만 콘텐츠를 표시 (병합 효과)
        slots.forEach((slot, index) => {
            slot.classList.add('filled');

            if (index === 0) {
                // 첫 슬롯: 강의 정보 표시
                const classBlock = document.createElement('div');
                classBlock.className = `class-block ${course.color}`;
                classBlock.innerHTML = `
                    <div class="class-name">${course.name}</div>
                    <div class="class-time">${course.startTime}-${course.endTime}</div>
                    <div class="class-room">${course.classroom}</div>
                `;

                // 클릭하면 메모 모달 열기
                classBlock.addEventListener('click', () => openModal(course));

                // 높이 설정 (연속된 슬롯 수에 따라)
                classBlock.style.gridRow = `span ${slots.length}`;

                slot.appendChild(classBlock);
            }
        });
    });
}

// 강의가 차지할 슬롯들 찾기
function findSlotsForCourse(day, startHour, startMin, endHour, endMin) {
    const slots = [];
    let currentHour = startHour;
    let currentMin = startMin;

    while (currentHour < endHour || (currentHour === endHour && currentMin < endMin)) {
        // 시간표에서 해당 슬롯 찾기
        const slotId = `slot-${day}-${currentHour}-${String(currentMin).padStart(2, '0')}`;
        const slot = document.getElementById(slotId);

        if (slot) {
            slots.push(slot);
        }

        // 30분 단위로 증가
        currentMin += 30;
        if (currentMin >= 60) {
            currentMin = 0;
            currentHour += 1;
        }
    }

    return slots;
}

// ============================================
// 강의 관리 기능
// ============================================

function deleteCourse(courseId) {
    const courseIndex = courses.findIndex(c => c.id === courseId);
    if (courseIndex > -1) {
        courses.splice(courseIndex, 1);
        delete courseMemos[courseId];
        renderCourseList();
        renderTimetable();
        saveToLocalStorage();
    }
}

function clearAllCourses() {
    if (confirm('정말 모든 강의를 삭제하시겠습니까?')) {
        courses = [];
        courseMemos = {};
        courseIdCounter = 0;
        renderCourseList();
        renderTimetable();
        saveToLocalStorage();
    }
}

// ============================================
// 공강 시간 계산 및 표시
// ============================================

function toggleFreeTime() {
    const display = document.getElementById('freeTimeDisplay');
    
    if (display.style.display === 'none') {
        calculateAndShowFreeTime();
        display.style.display = 'block';
    } else {
        display.style.display = 'none';
    }
}

function calculateAndShowFreeTime() {
    const freeTimeList = document.getElementById('freeTimeList');
    freeTimeList.innerHTML = '';

    for (let day = 0; day < 5; day++) {
        const freeTimes = calculateFreeSlotsForDay(day);
        
        if (freeTimes.length > 0) {
            freeTimes.forEach(timeRange => {
                const slot = document.createElement('div');
                slot.className = 'free-slot';
                slot.textContent = `${DAYS[day]} ${timeRange.start} - ${timeRange.end}`;
                freeTimeList.appendChild(slot);
            });
        }
    }

    if (freeTimeList.children.length === 0) {
        freeTimeList.innerHTML = '<div class="free-slot">공강 시간이 없습니다! 😅</div>';
    }
}

function calculateFreeSlotsForDay(day) {
    // 30분 단위로 시간 체크
    const slots = [];
    for (let hour = START_HOUR; hour <= END_HOUR; hour++) {
        for (let min = 0; min < 60; min += 30) {
            if (hour === END_HOUR && min > 0) break;
            slots.push({ hour, min, occupied: false });
        }
    }

    // 이 날짜의 강의로 점유된 시간 표시
    courses
        .filter(c => c.day === day)
        .forEach(course => {
            const [startHour, startMin] = course.startTime.split(':').map(Number);
            const [endHour, endMin] = course.endTime.split(':').map(Number);

            slots.forEach(slot => {
                const slotTotalMin = slot.hour * 60 + slot.min;
                const startTotalMin = startHour * 60 + startMin;
                const endTotalMin = endHour * 60 + endMin;

                if (slotTotalMin >= startTotalMin && slotTotalMin < endTotalMin) {
                    slot.occupied = true;
                }
            });
        });

    // 공강 구간 찾기
    const freeSlots = slots.filter(s => !s.occupied);
    const timeRanges = [];
    let rangeStart = null;

    freeSlots.forEach((slot, index) => {
        if (rangeStart === null) {
            rangeStart = slot;
        }

        const nextSlot = freeSlots[index + 1];
        const isLastSlot = index === freeSlots.length - 1;
        const isGap = nextSlot && (
            nextSlot.hour > slot.hour || 
            (nextSlot.hour === slot.hour && nextSlot.min > slot.min + 30)
        );

        if (isLastSlot || isGap) {
            const startStr = `${String(rangeStart.hour).padStart(2, '0')}:${String(rangeStart.min).padStart(2, '0')}`;
            const endStr = `${String(slot.hour).padStart(2, '0')}:${String(slot.min + 30).padStart(2, '0')}`;
            
            // 최소 30분 이상만 표시
            if (endStr !== startStr) {
                timeRanges.push({ start: startStr, end: endStr });
            }

            rangeStart = null;
        }
    });

    return timeRanges;
}

// ============================================
// 메모 모달
// ============================================

let currentEditingCourse = null;

function openModal(course) {
    currentEditingCourse = course;
    document.getElementById('modalTitle').textContent = course.name;
    document.getElementById('memoText').value = courseMemos[course.id] || '';
    document.getElementById('memoModal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('memoModal').style.display = 'none';
    currentEditingCourse = null;
}

function saveMemo() {
    if (currentEditingCourse) {
        courseMemos[currentEditingCourse.id] = document.getElementById('memoText').value;
        saveToLocalStorage();
        closeModal();
        alert('메모가 저장되었습니다! ✨');
    }
}

// 모달 외부 클릭 시 닫기
document.addEventListener('click', function(event) {
    const modal = document.getElementById('memoModal');
    if (event.target === modal) {
        closeModal();
    }
});

// ============================================
// 이미지로 저장
// ============================================

function saveAsImage() {
    // canvas를 사용하여 시간표 요소를 이미지로 변환
    const timetableContainer = document.querySelector('.timetable-container');
    
    // HTML2Canvas 대신 canvas API 사용 (외부 라이브러리 없음)
    // 간단한 PNG 생성 방식: 현재는 스크린샷 권장 메시지 대신
    // 브라우저 기본 기능을 활용한 방식 제공
    
    alert('💡 시간표를 이미지로 저장하려면:\n\n1. 프린트 화면으로 이동 (Ctrl+P 또는 Cmd+P)\n2. PDF로 저장 선택\n\n또는\n\n1. 시간표 영역에서 우클릭\n2. "스크린샷 찍기" 선택');
    
    // 향후 추가 기능: html2canvas 라이브러리 없이 canvas 사용 시
    /*
    const canvas = html2canvas(timetableContainer);
    canvas.then(canvas => {
        const link = document.createElement('a');
        link.download = 'timetable.png';
        link.href = canvas.toDataURL();
        link.click();
    });
    */
}

// ============================================
// JSON 파일로 저장/불러오기
// ============================================

function saveToJSON() {
    const data = {
        courses: courses,
        courseMemos: courseMemos,
        courseIdCounter: courseIdCounter,
        savedDate: new Date().toISOString(),
        semester: '2026년 1학기'
    };

    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `timetable_${new Date().getTime()}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    alert('✅ 시간표가 JSON 파일로 저장되었습니다!');
}

function loadFromJSON(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            // 데이터 유효성 검사
            if (!data.courses || !Array.isArray(data.courses)) {
                throw new Error('유효하지 않은 JSON 형식입니다.');
            }

            courses = data.courses || [];
            courseMemos = data.courseMemos || {};
            courseIdCounter = data.courseIdCounter || courses.length;

            renderCourseList();
            renderTimetable();
            
            alert(`✅ JSON 파일이 성공적으로 로드되었습니다!\n저장일: ${new Date(data.savedDate).toLocaleString()}`);
        } catch (error) {
            alert(`❌ 파일 로드 실패: ${error.message}`);
            console.error('JSON 로드 오류:', error);
        }
    };
    reader.readAsText(file);

    // input 초기화 (같은 파일을 다시 선택할 수 있도록)
    event.target.value = '';
}

// ============================================
// 로컬 스토리지 저장/불러오기
// ============================================

function saveToLocalStorage() {
    const data = {
        courses: courses,
        courseMemos: courseMemos,
        courseIdCounter: courseIdCounter
    };
    localStorage.setItem('timetableData', JSON.stringify(data));
}

function loadFromLocalStorage() {
    const data = localStorage.getItem('timetableData');
    if (data) {
        try {
            const parsed = JSON.parse(data);
            courses = parsed.courses || [];
            courseMemos = parsed.courseMemos || {};
            courseIdCounter = parsed.courseIdCounter || courses.length;

            renderCourseList();
            renderTimetable();
        } catch (e) {
            console.error('로컬 스토리지 로드 실패:', e);
        }
    }
}
