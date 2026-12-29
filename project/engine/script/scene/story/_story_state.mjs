import { AeroLiveCampaign, AERO_LIVE_CAMPAIGN_DEFAULT_METRICS } from '../aero_live/_aero_live_campaign.mjs';

export const SLOT = 'icanfixher.story.episode1.v1';
export const DAYS = ['프롤로그', '월요일', '화요일'];
export const DAILY_LIMIT = 4;
export const SHIFT_WAGE = 80000;
export const MOVIE_PRICE = 10000;
export const FATIGUE_COST = 8;
const SCRIPTED_BEAT_SECONDS = 9;
export const ACTIONS = { lesson: '수업', shift: '편의점', film: '영화 관람', live: '방송' };
export const TOPICS = { game: '게임 방송', movie: '영화 방송' };

// 날짜와 남은 행동은 여기서만 변경한다. 결과 화면, 지도 이동, 대화 재생은 무료다.
export function newStory() {
    return {
        version: 1, phase: 'opening', line: 0, day: 0, actions: [],
        cash: 0, fatigue: 0, first: null, show: null, pending: null
    };
}

export function left(state) {
    return DAILY_LIMIT - state.actions.length;
}

export function attended(state) {
    return state.day !== 1 || state.actions.includes('lesson');
}

export function night(state) {
    return ['bed', 'promise', 'sundayNight', 'letter', 'mondayNight'].includes(state.phase)
        || (state.day === 1 && left(state) === 0);
}

export function canShowFilm(state) {
    return state.day === 1 && state.actions.includes('film');
}

export function greeting(state) {
    if (!state.show) return 'rest';
    if (state.show.end === 'emergency') return 'care';
    if (state.show.end === 'early') return 'early';
    return state.show.good === 2 ? 'thanks' : 'miss';
}

export function aqua(state) {
    const last = state.show || state.first;
    if (!last) return { ...AERO_LIVE_CAMPAIGN_DEFAULT_METRICS };
    // 방송을 쉬는 날에도 취침 횟수만큼 회복한다. 다시 불러와도 중복 적용되지 않는다.
    const nights = state.day - (state.show ? 1 : 0);
    return { ...last.metrics, stress: Math.max(0, last.metrics.stress - 10 * nights) };
}

export function whyLocked(state, action) {
    if (state.phase !== 'free') return '지금은 약속한 일을 먼저 마치자.';
    if (state.actions.includes(action)) return {
        lesson: '오늘 수업은 끝났어.', shift: '오늘 근무는 끝났어.',
        film: '오늘 영화는 이미 봤어.', live: '오늘 방송은 이미 마쳤어.'
    }[action];
    if (!left(state)) return '오늘의 행동을 모두 썼어. 이제 집에서 쉬자.';
    if (action !== 'lesson' && !attended(state)) return '월요일 첫 일정은 학교 수업이야.';
    if (action === 'film' && state.cash < MOVIE_PRICE) return '관람료 1만 원이 필요해. 편의점에서 일해 볼까?';
    return '';
}

const phaseDay = {
    opening: 0, visit: 0, meet: 0, setup: 0, guide: 0, first: 0,
    after: 0, close: 0, power: 0, bed: 0, promise: 0, sundayNight: 0,
    monday: 1, free: 1, letter: 1, mondayNight: 1, morning: 2, done: 2
};
const nextChapter = {
    opening: 'visit', visit: 'meet', meet: 'setup', setup: 'guide', guide: 'first',
    after: 'close', close: 'power', power: 'bed', bed: 'promise',
    promise: 'sundayNight', sundayNight: 'monday', monday: 'free', free: 'letter',
    letter: 'mondayNight', mondayNight: 'morning', morning: 'done'
};

function validReport(report) {
    if (typeof report?.topic !== 'string' || !Object.hasOwn(TOPICS, report.topic) ||
        !['normal','early','emergency'].includes(report.end) ||
        !Number.isInteger(report.good) || report.good < 0 || report.good > 2) return false;
    const m = report.metrics;
    return m && Object.keys(AERO_LIVE_CAMPAIGN_DEFAULT_METRICS).every(key => Number.isSafeInteger(m[key]))
        && m.stress >= 0 && m.stress <= 100 && m.affection >= 0 && m.affection <= 100
        && m.revenue >= 0 && m.viewers >= 0 && m.peakViewers >= m.viewers
        && m.positiveViewers >= 0 && m.positiveViewers <= m.viewers
        && m.opinion >= -100 && m.opinion <= 100 && m.engagement >= 0 && m.engagement <= 100;
}

function broadcastAvailable(s, topic) {
    if (s.phase === 'first') return topic === 'game';
    return !whyLocked(s, 'live') && (topic === 'game' || (topic === 'movie' && canShowFilm(s)));
}

/** 읽을 수 없는 슬롯은 자동으로 덮어쓰지 않는다. UI에서 새 게임 확인을 받는다. */
export function decodeStory(raw) {
    try {
        const s = JSON.parse(raw);
        if (s?.version !== 1 || typeof s.phase !== 'string' || !Object.hasOwn(phaseDay, s.phase) || s.day !== phaseDay[s.phase]
            || !Number.isInteger(s.line) || s.line < 0 || s.line > 99) return null;
        const a = s.actions;
        if (!Array.isArray(a) || a.length > DAILY_LIMIT || new Set(a).size !== a.length
            || a.some(action => typeof action !== 'string' || !Object.hasOwn(ACTIONS, action))
            || (s.day !== 1 && a.length) || (a.length && a[0] !== 'lesson')) return null;
        if (['letter','mondayNight'].includes(s.phase) && !attended(s)) return null;
        if (s.phase === 'monday' && a.length) return null;
        const hasFirst = s.day > 0 || ['after','close','power','bed','promise','sundayNight'].includes(s.phase);
        if (hasFirst ? !validReport(s.first) || s.first.topic !== 'game' : s.first !== null) return null;
        if (s.show !== null && !validReport(s.show)) return null;
        if (s.day < 2 && Boolean(s.show) !== a.includes('live')) return null;
        if (s.day === 1 && a.includes('film') && (a.indexOf('shift') < 0 || a.indexOf('shift') > a.indexOf('film'))) return null;
        if (s.day === 1 && s.show?.topic === 'movie' && (!a.includes('film') || a.indexOf('film') > a.indexOf('live'))) return null;
        if (![0, SHIFT_WAGE, SHIFT_WAGE - MOVIE_PRICE].includes(s.cash) || ![0, FATIGUE_COST].includes(s.fatigue)) return null;
        if (s.day < 2 && (s.cash !== (a.includes('shift') ? SHIFT_WAGE : 0) - (a.includes('film') ? MOVIE_PRICE : 0)
            || s.fatigue !== (a.includes('shift') ? FATIGUE_COST : 0))) return null;
        if (s.day === 2 && (Boolean(s.cash) !== Boolean(s.fatigue) ||
            (s.show?.topic === 'movie' && s.cash !== SHIFT_WAGE - MOVIE_PRICE))) return null;
        if (s.pending !== null && !broadcastAvailable(s, s.pending)) return null;
        return s;
    } catch { return null; }
}

function readSlot() {
    try { return window.localStorage; } catch { return null; }
}

/** 단일 슬롯. 장면 간에는 같은 인스턴스를 사용하고 저장이 막힌 환경에서는 메모리로 진행한다. */
export class StorySession {
    constructor(storage = readSlot()) {
        this.storage = storage;
        this.reload();
    }

    reload() {
        if (!this.storage && this.state) return;
        try {
            this.raw = this.storage?.getItem(SLOT) ?? null;
        } catch {
            this.storage = null;
            this.raw = null;
        }
        this.state = decodeStory(this.raw);
        this.corrupt = this.raw !== null && !this.state;
        this.stale = false;
    }

    commit(next) {
        if (this.stale) return false;
        const raw = JSON.stringify(next);
        if (!decodeStory(raw)) throw new Error('저장할 수 없는 스토리 진행 상태');
        if (this.storage) {
            try {
                if (this.storage.getItem(SLOT) !== this.raw) {
                    this.stale = true;
                    return false;
                }
                this.storage.setItem(SLOT, raw);
            } catch { this.storage = null; }
        }
        this.state = next;
        this.raw = raw;
        this.corrupt = false;
        return true;
    }

    start() { return this.commit(newStory()); }

    replayMonday() {
        if (this.state?.phase !== 'done') return false;
        return this.commit({ ...newStory(), phase: 'monday', day: 1, first: this.state.first });
    }

    // 대화와 취침 경계. 새 아침을 먼저 저장하므로 자동 저장에서 이어도 첫 장면이 남는다.
    advance(from) {
        const s = this.state;
        if (s.phase !== from || !nextChapter[from] || (from === 'free' && !attended(s))) return false;
        const phase = nextChapter[from];
        const day = phaseDay[phase];
        return this.commit({ ...s, phase, day, line: 0, pending: null,
            actions: day !== s.day ? [] : s.actions });
    }

    act(action) {
        const s = this.state;
        if (!['lesson', 'film', 'shift'].includes(action) || whyLocked(s, action)) return false;
        return this.commit({
            ...s, actions: [...s.actions, action], pending: null,
            cash: s.cash + (action === 'shift' ? SHIFT_WAGE : action === 'film' ? -MOVIE_PRICE : 0),
            fatigue: s.fatigue + (action === 'shift' ? FATIGUE_COST : 0)
        });
    }

    // 방송은 시작 직전까지만 저장한다. 완료 이벤트의 지표와 행동 차감을 하나의 저장으로 확정한다.
    prepare(topic, useAI) {
        const s = this.state;
        if (!broadcastAvailable(s, topic) || !this.commit({ ...s, pending: topic })) return null;
        const launch = this.state;
        const campaign = new AeroLiveCampaign({
            day: s.day + 1,
            lastTopicId: s.first?.topic,
            initialMetrics: { ...aqua(s), revenue: 0 }
        });
        return {
            campaign, topicId: topic, playerName: '매니저', tutorial: !s.day,
            scripted: !useAI,
            // 대사를 읽는 구간만 단축하고 핵심 채팅과 후원의 응답 시간은 유지한다.
            runtimeOptions: useAI ? {} : { timing: { beatDurationSeconds: SCRIPTED_BEAT_SECONDS } },
            story: {
                first: !s.day,
                finish: result => this.state === launch && this.finish(result)
            }
        };
    }

    finish(result) {
        const s = this.state;
        if (!s.pending || !broadcastAvailable(s, s.pending) || result?.topic?.id !== s.pending) return false;
        const report = {
            topic: s.pending, end: result.endType, good: result.donations.appropriate,
            metrics: { ...result.finalMetrics }
        };
        if (!validReport(report)) return false;
        return this.commit({
            ...s, line: 0, pending: null,
            ...(s.day === 0 ? { first: report, phase: 'after' }
                : { show: report, actions: [...s.actions, 'live'] })
        });
    }
}
