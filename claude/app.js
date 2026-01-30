// ============================================
// 날씨 앱 - 기상청 단기예보 API
// ============================================

const API_BASE = 'https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0';

// ── DOM 요소 ──
const $ = (sel) => document.querySelector(sel);

let citySelect, apiKeySection, apiKeyInput, apiKeySaveBtn;
let loadingEl, errorEl, currentWeatherEl, hourlyForecastEl;

// ── 상태 ──
let apiKey = localStorage.getItem('weatherApiKey') || '';

// ── 초기화 ──
document.addEventListener('DOMContentLoaded', init);

function init() {
    // DOM 참조를 DOMContentLoaded 이후에 가져옴
    citySelect = $('#citySelect');
    apiKeySection = $('#apiKeySection');
    apiKeyInput = $('#apiKeyInput');
    apiKeySaveBtn = $('#apiKeySaveBtn');
    loadingEl = $('#loading');
    errorEl = $('#error');
    currentWeatherEl = $('#currentWeather');
    hourlyForecastEl = $('#hourlyForecast');

    populateCitySelect();
    setupEvents();

    if (apiKey) {
        apiKeySection.style.display = 'none';
        fetchWeather();
    }
}

function populateCitySelect() {
    CITIES.forEach((city, i) => {
        const opt = document.createElement('option');
        opt.value = i;
        opt.textContent = city.name;
        citySelect.appendChild(opt);
    });

    const saved = localStorage.getItem('selectedCity');
    if (saved !== null) citySelect.value = saved;
}

function setupEvents() {
    apiKeySaveBtn.addEventListener('click', saveApiKey);
    apiKeyInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') saveApiKey();
    });
    citySelect.addEventListener('change', () => {
        localStorage.setItem('selectedCity', citySelect.value);
        fetchWeather();
    });
    $('#resetApiKeyBtn').addEventListener('click', resetApiKey);
}

function saveApiKey() {
    const key = apiKeyInput.value.trim();
    if (!key) return;
    apiKey = key;
    localStorage.setItem('weatherApiKey', key);
    apiKeySection.style.display = 'none';
    fetchWeather();
}

function resetApiKey() {
    apiKey = '';
    localStorage.removeItem('weatherApiKey');
    apiKeyInput.value = '';
    apiKeySection.style.display = 'block';
    currentWeatherEl.style.display = 'none';
    hourlyForecastEl.style.display = 'none';
    hideError();
}

// ── 날짜/시간 유틸 ──
function getBaseDateTime() {
    const now = new Date();
    // 초단기실황: 매시 정시 발표, API 제공까지 약 10분 소요
    // 안전하게 40분 전 데이터 사용
    now.setMinutes(now.getMinutes() - 40);

    const baseDate = formatDate(now);
    const baseTime = String(now.getHours()).padStart(2, '0') + '00';
    return { baseDate, baseTime };
}

function getForecastBaseDateTime() {
    const now = new Date();
    // 단기예보 발표시각: 0200, 0500, 0800, 1100, 1400, 1700, 2000, 2300
    // API 실제 제공은 발표 후 약 10분
    const hours = [2, 5, 8, 11, 14, 17, 20, 23];
    now.setMinutes(now.getMinutes() - 10);

    let baseHour = hours[0];
    let baseDate = new Date(now);

    for (let i = hours.length - 1; i >= 0; i--) {
        if (now.getHours() >= hours[i]) {
            baseHour = hours[i];
            break;
        }
    }

    // 현재 시각이 02시 이전이면 전날 23시 발표 데이터 사용
    if (now.getHours() < 2) {
        baseDate.setDate(baseDate.getDate() - 1);
        baseHour = 23;
    }

    return {
        baseDate: formatDate(baseDate),
        baseTime: String(baseHour).padStart(2, '0') + '00',
    };
}

function formatDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}${m}${day}`;
}

// ── API 호출 ──
async function fetchWeather() {
    const city = CITIES[citySelect.value];
    if (!city || !apiKey) return;

    showLoading(true);
    hideError();
    currentWeatherEl.style.display = 'none';
    hourlyForecastEl.style.display = 'none';

    try {
        const [current, forecast] = await Promise.all([
            fetchCurrentWeather(city),
            fetchForecast(city),
        ]);

        renderCurrentWeather(current, city);
        renderHourlyForecast(forecast);
    } catch (err) {
        showError(err.message || '날씨 정보를 불러올 수 없습니다.');
    } finally {
        showLoading(false);
    }
}

async function fetchCurrentWeather(city) {
    const { baseDate, baseTime } = getBaseDateTime();
    const url = buildUrl(`${API_BASE}/getUltraSrtNcst`, {
        serviceKey: apiKey,
        numOfRows: 10,
        pageNo: 1,
        dataType: 'JSON',
        base_date: baseDate,
        base_time: baseTime,
        nx: city.nx,
        ny: city.ny,
    });

    const data = await fetchJSON(url);

    if (data.response?.header?.resultCode !== '00') {
        throw new Error(data.response?.header?.resultMsg || 'API 오류');
    }

    const items = data.response.body.items.item;
    const map = {};
    items.forEach((item) => (map[item.category] = item.obsrValue));
    return map;
}

async function fetchForecast(city) {
    const { baseDate, baseTime } = getForecastBaseDateTime();
    const url = buildUrl(`${API_BASE}/getVilageFcst`, {
        serviceKey: apiKey,
        numOfRows: 300,
        pageNo: 1,
        dataType: 'JSON',
        base_date: baseDate,
        base_time: baseTime,
        nx: city.nx,
        ny: city.ny,
    });

    const data = await fetchJSON(url);

    if (data.response?.header?.resultCode !== '00') {
        throw new Error(data.response?.header?.resultMsg || '예보 API 오류');
    }

    return data.response.body.items.item;
}

async function fetchJSON(url) {
    let res;
    try {
        res = await fetch(url);
    } catch (e) {
        throw new Error(
            'API 서버에 연결할 수 없습니다. CORS 문제일 수 있으니 로컬 서버를 통해 실행해 보세요.'
        );
    }

    if (!res.ok) {
        throw new Error(`HTTP 오류: ${res.status}`);
    }

    const text = await res.text();

    // API가 에러 시 XML을 반환하는 경우 처리
    if (text.trim().startsWith('<')) {
        // XML 응답에서 에러 메시지 추출 시도
        const msgMatch = text.match(/<returnAuthMsg>([^<]+)<\/returnAuthMsg>/);
        const reasonMatch = text.match(/<errMsg>([^<]+)<\/errMsg>/);
        const msg =
            msgMatch?.[1] || reasonMatch?.[1] || 'API 인증 오류';
        throw new Error(`${msg} - API 키를 확인해 주세요.`);
    }

    try {
        return JSON.parse(text);
    } catch (e) {
        throw new Error('API 응답을 파싱할 수 없습니다.');
    }
}

function buildUrl(base, params) {
    // serviceKey는 이미 인코딩된 상태로 발급되므로 encodeURIComponent 하지 않음
    const query = Object.entries(params)
        .map(([k, v]) => {
            if (k === 'serviceKey') return `${k}=${v}`;
            return `${encodeURIComponent(k)}=${encodeURIComponent(v)}`;
        })
        .join('&');
    return `${base}?${query}`;
}

// ── 렌더링 ──
function renderCurrentWeather(data, city) {
    const temp = parseFloat(data.T1H || 0);
    const humidity = data.REH || '--';
    const windSpeed = data.WSD || '--';
    const ptyCode = data.PTY || '0';

    $('#temperature').textContent = `${temp.toFixed(1)}°`;
    $('#weatherDesc').textContent = `${city.name} · ${getPtyText(ptyCode)}`;
    $('#humidity').textContent = `${humidity}%`;
    $('#windSpeed').textContent = `${windSpeed}m/s`;
    $('#rainType').textContent = getPtyText(ptyCode);
    $('#weatherIcon').textContent = getWeatherEmoji(ptyCode);

    const now = new Date();
    $('#updateTime').textContent =
        `${now.getFullYear()}.${now.getMonth() + 1}.${now.getDate()} ` +
        `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} 기준`;

    currentWeatherEl.style.display = 'block';
}

function renderHourlyForecast(items) {
    const hourlyList = $('#hourlyList');
    hourlyList.innerHTML = '';

    // 시간별로 그룹핑
    const grouped = {};
    items.forEach((item) => {
        const key = `${item.fcstDate}_${item.fcstTime}`;
        if (!grouped[key]) grouped[key] = {};
        grouped[key][item.category] = item.fcstValue;
        grouped[key]._date = item.fcstDate;
        grouped[key]._time = item.fcstTime;
    });

    // 현재 시각 이후 12개만
    const now = new Date();
    const nowKey =
        formatDate(now) + '_' + String(now.getHours()).padStart(2, '0') + '00';

    const entries = Object.entries(grouped)
        .filter(([key]) => key >= nowKey)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(0, 12);

    entries.forEach(([, data]) => {
        const hour = data._time.substring(0, 2);
        const temp = data.TMP || data.T1H || '--';
        const sky = data.SKY || '1';
        const pty = data.PTY || '0';

        const div = document.createElement('div');
        div.className = 'hourly-item';
        div.innerHTML = `
            <span class="hourly-time">${hour}시</span>
            <span class="hourly-icon">${getHourlyEmoji(sky, pty)}</span>
            <span class="hourly-temp">${temp}°</span>
        `;
        hourlyList.appendChild(div);
    });

    if (entries.length > 0) {
        hourlyForecastEl.style.display = 'block';
    }
}

// ── 날씨 코드 → 텍스트/이모지 ──
function getPtyText(code) {
    const map = {
        '0': '맑음',
        '1': '비',
        '2': '비/눈',
        '3': '눈',
        '4': '소나기',
        '5': '빗방울',
        '6': '빗방울/눈날림',
        '7': '눈날림',
    };
    return map[code] || '맑음';
}

function getWeatherEmoji(ptyCode) {
    const map = {
        '0': '☀️',
        '1': '🌧️',
        '2': '🌨️',
        '3': '❄️',
        '4': '🌦️',
        '5': '💧',
        '6': '🌨️',
        '7': '🌬️',
    };
    return map[ptyCode] || '☀️';
}

function getHourlyEmoji(skyCode, ptyCode) {
    if (ptyCode !== '0') return getWeatherEmoji(ptyCode);
    const map = {
        '1': '☀️',
        '3': '⛅',
        '4': '☁️',
    };
    return map[skyCode] || '☀️';
}

// ── UI 헬퍼 ──
function showLoading(show) {
    loadingEl.style.display = show ? 'block' : 'none';
}

function showError(msg) {
    errorEl.textContent = msg;
    errorEl.style.display = 'block';
}

function hideError() {
    errorEl.style.display = 'none';
}
