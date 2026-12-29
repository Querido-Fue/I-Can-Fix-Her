import {
    DAYS, DAILY_LIMIT, ACTIONS, TOPICS, FATIGUE_COST, MOVIE_PRICE, SHIFT_WAGE,
    attended, left, night, aqua, canShowFilm, whyLocked, greeting
} from './_story_state.mjs';
import { dialogue, guidance, END_TITLES } from './_story_script.mjs';

const icons = {
    arrow: 'M9 5l7 7-7 7',
    back: 'M20 12H4m7-7-7 7 7 7',
    down: 'M5 9l7 7 7-7',
    plus: 'M12 4v16M4 12h16',
    menu: 'M4 6h16M4 12h16M4 18h16',
    book: 'M5 3h15v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm3 0v18m4-13h5m-5 4h4',
    sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0',
    moon: 'M20.7 14A9 9 0 1 1 10 3.3 8 8 0 0 0 20.7 14Z',
    wallet: 'M20 9V6H5a2 2 0 0 1 0-4h12v4M3 4v14a2 2 0 0 0 2 2h15v-5m1-5h-5a2.5 2.5 0 0 0 0 5h5Z',
    door: 'M4 21V3h11v18m-11 0h13M8 12h.3M14 12h8m-3-3 3 3-3 3',
    home: 'M2 11 12 3l10 8m-17-2v12h5v-7h4v7h5V9',
    pc: 'M3 4h18v13H3zm9 13v3m-5 1h10',
    bed: 'M2 5v15m20 0v-8H2m0 4h20M6 9h2m4 3V8h7a3 3 0 0 1 3 3v1',
    school: 'M3 21h18M5 21V10m14 11V10M2 11l10-6 10 6M12 5V2h5M10 21v-6h4v6m-2-11v1',
    store: 'M2 9l3-6h14l3 6q0 5-5 2-3 3-5 0-2 3-5 0-5 3-5-2Zm2 4v8h16v-8M9 21v-6h5v6M2 9h20',
    cinema: 'M3 9h18v12H3zm0 0L2 5l18-3 1 4-18 3ZM7 5l2 3m4-4 2 3M7 17h7',
    lock: 'M5 10h14v11H5zm3 0V7a4 4 0 0 1 8 0v3m-4 4v3',
    check: 'M4 12l5 5L20 6',
    live: 'M5 5a10 10 0 0 0 0 14m14 0a10 10 0 0 0 0-14M8 8a5.6 5.6 0 0 0 0 8m8 0a5.6 5.6 0 0 0 0-8m-5 1.5v5l3.5-2.5Z',
    game: 'M9 6h6c4 0 5 4 6 10 0 4-3 4-6 0H9c-3 4-6 4-6 0 1-6 2-10 6-10ZM6.5 11.5h4m-2-2v4m6-1h.1m2-2h.1',
    power: 'M12 2v9m-6-5a9 9 0 1 0 12 0',
    close: 'M5 5l14 14M5 19 19 5',
    sound: 'M3 9h4l5-5v16l-5-5H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
    silent: 'M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6',
    heart: 'M12 21 4 13c-6-7 3-14 8-8 5-6 14 1 8 8Z',
    bubble: 'M21 11c0 4.3-4 8-9 8q-2 0-3-.5L4 21l1-5a7 7 0 0 1-2-5c0-4 4-8 9-8s9 4 9 8ZM8 10h8m-8 4h4'
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`;
const won = n => `${n.toLocaleString('ko-KR')}원`;
const btn = (action, text, symbol, variant = '') =>
    `<button type="button" class="st-btn ${variant}" data-do="${action}">${symbol ? icon(symbol) : ''}${text}</button>`;
const row = (...items) => `<div class="st-row">${items.join('')}</div>`;
const paper = (overline, title, contents, style = '') =>
    `<section class="st-paper ${style}"><div class="st-label">${overline}</div><h1>${title}</h1>${contents}</section>`;
const portrait = (poses, emotion) =>
    `<img class="st-portrait" src="${poses[emotion]}" draggable="false" alt="아쿠아">`;
const saveText = session => session.storage ? '이 브라우저에 자동 저장' : '저장 공간이 없어 창을 닫으면 진행 상황이 사라져요.';
const showName = show => {
    if (!show) return '방송 휴식';
    const outcome = {early: '조기 종료', emergency: '긴급 종료', normal: `후원 대응 ${show.good}/2`};
    return `${TOPICS[show.topic]} · ${outcome[show.end]}`;
};

export const activities = {
    lesson: {
        scene: 'school', icon: 'school', name: '학교', title: '방송 실습 수업', start: '수업 듣기',
        info: '창문을 열자 파도 소리가 교실을 채운다. 오늘은 배경 소음을 줄이고 목소리만 담는 법을 배운다.',
        effect: '월요일 출석 · 이후 자유 행동', result: '출석 완료',
        detail: '녹음한 파일을 재생했다. 바람 소리 사이로 아쿠아가 작게 웃는 소리가 들린다.',
        gain: '이제 자유롭게 일정을 정할 수 있어요.'
    },
    shift: {
        scene: 'store', icon: 'store', name: '편의점', title: '바닷가 편의점', start: '알바하기',
        info: '매미가 울기 시작하면 얼음컵이 제일 잘 팔린다. 오늘도 카운터 옆에 아르바이트 모집 공고가 붙어 있다.',
        effect: `내 지갑 +${won(SHIFT_WAGE)} · 내 피로 +${FATIGUE_COST}`, result: '근무 완료',
        detail: '마지막 손님을 배웅하고 일당을 받았다. 앞치마 주머니에 영화관 전단지 한 장이 들어 있다.',
        gain: `지갑 +${won(SHIFT_WAGE)} · 피로 +${FATIGUE_COST}`
    },
    film: {
        scene: 'cinema', icon: 'cinema', name: '영화관', title: '닥터 노멀', start: '영화 보기',
        info: '단편 애니메이션이 끝나면 「닥터 노멀」 특별 상영이 시작된다. 아쿠아가 좋아하는 마법사 의사의 이야기다.',
        effect: `관람료 ${won(MOVIE_PRICE)} · 오늘 영화 방송 개방`, result: '영화 관람 완료',
        detail: '엔딩 크레딧이 올라가도 한동안 일어날 수 없었다. 꼭 헤어져야 했을까? 아쿠아와 다시 볼 때 물어봐야지.',
        gain: '영화 방송이 열렸어요. 집의 컴퓨터에서 선택하세요.'
    }
};

function slot({session, poses}) {
    const s = session.state;
    const save = s && (s.pending ? `${TOPICS[s.pending]} 시작 직전` :
        s.phase === 'done' ? `완료 · ${END_TITLES[greeting(s)]}` :
        dialogue(s)?.title || ({visit:'학교로 가는 길', setup:'컴퓨터 켜기', first:'첫 방송 준비', close:'방송 창 닫기',
            power:'전원 끄기',bed:'첫날 밤',sundayNight:'잠들기 전',mondayNight:'잠들기 전',
            free: `${night(s) ? '밤' : '자유 시간'} · 행동 ${left(s)}회 남음`})[s.phase]);
    const load = s ? `<button class="st-load" data-do="continue">
        <span>${icon('book')}</span><span><strong>이어하기</strong><small>${DAYS[s.day]} · ${save}</small></span>${icon('arrow')}</button>` : '';
    return portrait(poses,'happy') + paper('STORY &nbsp; / &nbsp; EPISODE 01', '파도 위의 첫 방송', `
        <p>채팅창 너머, 내 목소리를 기다리는 아이.<br>아쿠아의 첫 방송을 함께 준비해 보자.</p>
        ${load}
        ${session.corrupt ? '<p class="st-warning">저장 데이터를 읽을 수 없어요. 새 게임으로 교체할 수 있어요.</p>' : ''}
        ${row(btn('new', '새 게임', 'plus', s ? '' : 'primary'), btn('title', '타이틀', 'back'))}
        <small class="st-save">${saveText(session)} · 슬롯 1</small>`, 'st-slot');
}

function hud(s, screen, talk) {
    const moon = night(s) || ['after','close','power'].includes(s.phase);
    const place = screen === 'map' ? '마을 지도' : screen === 'room' ? '내 방' :
        ['desktop','pick'].includes(screen) ? '내 컴퓨터' : '';
    const chapter = talk ? `<small>${talk.chapter}</small> ${talk.title}` : `${DAYS[s.day]} <small>${place}</small>`;
    const pips = Array.from({length:DAILY_LIMIT}, (_,i) => `<i class="${i < left(s) ? 'lit':''}"></i>`).join('');
    const showActions = s.day && !talk;
    return `<header class="st-hud">
        <div class="st-date st-glass"><span class="st-sky ${moon ? 'moon' : ''}">${icon(moon ? 'moon' : 'sun')}</span>
          <div>${chapter}</div>
          ${showActions ? `<span class="st-actions" aria-label="남은 행동 ${left(s)}회">${pips}<b>${left(s)}/${DAILY_LIMIT}</b></span>` : ''}
        </div>
        <div class="st-tools">
            ${showActions ? `<span class="st-coins st-glass">${icon('wallet')}${won(s.cash)}</span>` : ''}
            ${talk ? btn('skip', '장면 넘기기', 'arrow', 'st-glass st-skip') : ''}
            <button data-do="menu" class="st-glass st-menu" aria-label="일정과 메뉴">${icon('menu')}</button>
        </div>
    </header>`;
}

function conversation(s, poses, talk) {
    const i = Math.min(talk.lines.length - 1, s.line);
    const [speaker, text] = talk.lines[i];
    const pose = talk.lines.slice(0,i+1).reverse().find(line => line[2])?.[2];
    return `${hud(s,'talk',talk)}${pose ? portrait(poses,pose) : ''}
        <button class="st-talk" data-do="next">
            <span class="st-box">
                <strong class="${speaker === '나' ? 'self' : ''}">${icon(speaker === '나' ? 'book' : 'bubble')}${speaker}</strong>
                <span class="st-sentence" aria-live="polite">${text}</span>
                <span class="st-count">${i + 1} / ${talk.lines.length} ${icon('down')}</span>
            </span>
        </button>`;
}

function pin(action, symbol, name, note, x, y, status = '') {
    return `<button class="st-pin ${status}" style="--x:${x};--y:${y}" data-do="${action}">
        <span class="st-tag"><i>${icon(status === 'locked' ? 'lock' : status === 'done' ? 'check' : symbol)}</i>
            <span>${name}${note ? `<small>${note}</small>` : ''}</span>
        </span><span class="st-dot"></span></button>`;
}

function locations(s, map) {
    const free = s.phase === 'free';
    const pins = [];
    let hint = guidance(s);
    if (map) {
        const places = [['lesson', 19, 34],['shift',49,65],['film',82,36]];
        for (const [id,x,y] of places) {
            if (!free && id !== 'lesson') continue;
            const a = activities[id];
            const done = s.actions.includes(id);
            const locked = free && whyLocked(s,id);
            const notes = {lesson: '첫 수업', shift: '알바 +8만 원', film: '관람료 1만 원'};
            pins.push(pin(id,a.icon,a.name, !free ? '방송실' : done ? '완료' : notes[id],x,y,
                done ? 'done' : locked ? 'locked' : 'active'));
        }
        hint = free ? !attended(s) ? '학교에서 수업을 들어야 다른 일정을 시작할 수 있어.' :
            s.show ? '오늘 방송은 끝났어. 남은 시간은 어떻게 보낼까?' :
            canShowFilm(s) ? '영화를 봤으니 집에서 방송을 준비해 보자.' :
            s.cash ? '영화를 보고 나면 오늘 영화 방송을 할 수 있어.' :
            '편의점에서 일하면 영화표 값을 벌 수 있어.' : '시계탑이 보이는 학교로 가자.';
    } else {
        if (s.phase === 'visit' || (free && !night(s))) {
            pins.push(pin('map','door','현관','마을 지도',20,45, !free || !attended(s) ? 'active' : ''));
        }
        if (s.phase === 'setup' || free && !night(s)) {
            const used = Boolean(s.show);
            const label = used ? '방송 완료' : canShowFilm(s) ? '새 주제' : '방송 준비';
            pins.push(pin('pc','pc','컴퓨터',label,47.5,42,used ? 'done' : !attended(s) ? 'locked' : 'active'));
        }
        if (s.phase === 'bed' || free) {
            pins.push(pin('bed','bed','침대',night(s) ? '도착한 문자' : '일찍 자기',80,57,
                night(s) ? 'active' : !attended(s) ? 'locked' : ''));
        }
    }
    return `${hud(s,map ? 'map' : 'room')}<div class="st-map">${pins.join('')}</div>
        <footer class="st-footer">${map ? btn('room','집으로','home','st-glass') : ''}
        <div class="st-hint st-glass" role="status">${icon('bubble')}<span>${hint}</span></div></footer>`;
}

function activity(s, id, reward) {
    const a = activities[id];
    const locked = whyLocked(s,id);
    const filmUsed = id === 'film' && s.show;
    const effect = filmUsed ? `관람료 ${won(MOVIE_PRICE)} · 오늘 방송은 이미 끝났어요.` : a.effect;
    const gain = filmUsed ? '오늘은 혼자 간직할 추억이 생겼어요.' : a.gain;
    const title = reward ? a.result : a.title;
    const buttons = reward ? row(
        btn('room','집으로','home',night(s) || id === 'film' ? 'primary' : ''),
        night(s) ? '' : btn('map','마을 지도','back',id !== 'film' ? 'primary' : '')) :
        row(btn('map','돌아가기','back'),locked ? '' : btn('confirm',a.start,'check','primary'));
    return hud(s,'activity') + paper(`${icon(a.icon)}${a.name} &nbsp; / &nbsp; ${reward ? '완료' : '행동 1회'}`,title,
        `<p>${reward ? a.detail : a.info}</p>
        <div class="st-effect">${reward ? gain : locked || effect}</div>${buttons}`,'st-activity');
}

function desktop(s) {
    const close = s.phase === 'close';
    const power = s.phase === 'power';
    const task = close ? paper('AERO LIVE &nbsp; / &nbsp; OFFLINE','첫 방송을 마쳤어요',`
        <button class="st-close" data-do="close" aria-label="방송 창 닫기">${icon('close')}</button>
        <p>${showName(s.first)}<br>후원 수익 ${won(s.first.metrics.revenue)}</p>
        <div class="st-effect">오른쪽 위 × 를 눌러 방송 창을 닫으세요.</div>`,'st-window') : '';
    const app = `<button class="st-app" data-do="pick">
        <i>${icon('live')}</i><strong>방송</strong>
        ${canShowFilm(s) ? '<span>새 주제</span>' : ''}
    </button>`;
    return `${hud(s,'desktop')}${!close && !power ? app : task}
        <footer class="st-footer st-taskbar">
        ${s.day || power ? btn('power','전원 끄기','power',power ? 'primary' : '') : ''}
        <div class="st-hint">${icon('pc')}<span>${s.day ? '방송 아이콘을 눌러 주제를 고르세요.' : guidance(s)}</span></div>
        </footer>`;
}

function topics(s, useAI) {
    const movie = canShowFilm(s);
    const topic = (id, symbol, note, locked = false) =>
        `<button data-do="${id}" class="st-topic ${id}" ${locked ? 'disabled' : ''}>
            <span>${icon(symbol)}</span><span><strong>${TOPICS[id]}</strong><small>${note}</small></span>
            ${icon(locked ? 'lock' : 'arrow')}</button>`;
    const title = s.pending ? '방송을 다시 시작할까요?' : '오늘의 방송 주제';
    const tip = s.pending ? '아직 결과가 저장되지 않았어요. 처음부터 다시 시작해요.' :
        s.day ? '방송은 하루 한 번이에요. 일찍 종료해도 행동 1회를 써요.' :
            '첫 방송은 연습이에요. 후원에 맞는 반응을 골라 주세요.';
    return paper(`${icon('live')} AERO LIVE &nbsp; / &nbsp; ${s.day ? '행동 1회' : '첫 방송'}`, title, `
        <p>${tip}</p>
        ${topic('game','game',s.day ? '어제와 같은 주제 · 시작 시청자 5% 감소' : '아쿠아의 공포 게임 도전')}
        ${topic('movie','cinema',movie ? '오늘 본 영화를 아쿠아와 이야기해요' :
            s.day ? '오늘 영화관에서 영화를 보면 열려요' : '첫 수업 이후 영화관에서 열 수 있어요', !movie)}
        <div class="st-row st-picker">${btn('backDesk','취소','back')}
            <button data-do="ai" role="switch" aria-checked="${useAI}" class="st-switch"><i></i>
            AI 채팅 ${useAI ? '켜짐' : '꺼짐'}</button></div>
        <small class="st-save">${useAI ? '직접 입력한 채팅을 AI 서비스로 보내요.' : '준비된 대사와 선택지만으로 진행해요.'}</small>`,'st-pick');
}

function logbook(s) {
    const a = aqua(s);
    const revenue = (s.first?.metrics.revenue || 0) + (s.show?.metrics.revenue || 0);
    return `<dl class="st-stats">
        <div><dt>내 지갑</dt><dd>${won(s.cash)}</dd></div>
        <div><dt>내 피로</dt><dd>${s.fatigue}</dd></div>
        <div><dt>아쿠아 호감도</dt><dd>${a.affection}</dd></div>
        <div><dt>아쿠아 스트레스</dt><dd>${a.stress}</dd></div>
        <div><dt>누적 후원 수익</dt><dd>${won(revenue)}</dd></div>
    </dl>`;
}

function menu({session, sound}) {
    const s = session.state;
    const plan = s.day === 1 ? s.actions.map(id => ACTIONS[id]).join(' → ') || '오늘의 첫 일정은 학교 수업이에요.' :
        s.day === 2 ? showName(s.show) : '첫 방송을 준비하는 날';
    return paper(`${icon('book')}${DAYS[s.day]} &nbsp; / &nbsp; 나의 기록`,'일정 수첩',`
        <p>${plan}</p>${logbook(s)}
        ${row(btn('resume','계속하기','arrow','primary'),btn('sound',sound ? '효과음 켬' : '효과음 끔',sound ? 'sound' : 'silent'),
            btn('title','타이틀','home'))}
        <small class="st-save">${saveText(session)}</small>`);
}

function end(s, poses) {
    const reason = {
        thanks: '두 번 모두 어울리는 반응을 골라 아쿠아가 자신감을 얻었어요.',
        miss: '놓친 후원 반응이 마음에 남았어요. 다음엔 어떤 신호를 줄까요?',
        early: '일찍 방송을 마친 덕분에 아쿠아는 푹 잤어요.',
        care: '스트레스가 한계에 닿아 아쿠아에게 휴식이 필요해요.',
        rest: '방송을 쉬고 나니 함께 들을 파도 소리가 남았어요.'
    }[greeting(s)];
    const pose = { thanks: 'happy', care:'sad', miss:'embarrassed' }[greeting(s)] || 'neutral';
    return portrait(poses,pose) + paper('EPISODE 01 &nbsp; / &nbsp; 화요일 아침', END_TITLES[greeting(s)],`
        <div class="st-effect">${showName(s.show)}</div>
        <p>${reason}</p>${logbook(s)}
        ${row(btn('retry','월요일 다시 하기','back','primary'),btn('title','타이틀','home'))}
        <small class="st-save">첫 에피소드 끝 · 다음 날 행동 4/4</small>`,'st-end');
}

function confirm(title, info, action, label, cancel = 'cancel') {
    return paper('STORY &nbsp; / &nbsp; EPISODE 01',title,`<p>${info}</p>${row(
        btn(cancel,'취소','back'),btn(action,label,'check','primary'))}`);
}

// 화면을 이동하거나 메뉴를 열어도 저장 상태와 보상은 바뀌지 않는다.
export function storyView(view) {
    const { session, poses, screen, place, useAI } = view;
    const s = session.state;
    const talk = s && dialogue(s);
    let background = s && night(s) ? 'night' : 'day';
    let html = '';
    switch (screen) {
    case 'slot': html = slot(view); break;
    case 'clear':
        html = confirm('새 게임을 시작할까요?', '이 기기에 저장된 이야기와 방송 기록이 사라져요.', 'start','새로 시작','slot'); break;
    case 'talk': background = talk.scene; html = conversation(s,poses,talk); break;
    case 'map': background = 'town'; html = locations(s,true); break;
    case 'room': html = locations(s,false); break;
    case 'activity': case 'reward':
        background = activities[place].scene;
        html = activity(s,place,screen === 'reward'); break;
    case 'desktop': background = 'wallpaper'; html = desktop(s); break;
    case 'pick': background = 'wallpaper'; html = topics(s,useAI); break;
    case 'sleep':
        html = confirm('오늘은 이만 쉴까요?', `남은 행동 ${left(s)}회는 사라져요. 아쿠아의 문자를 읽고 잠들어요.`,'read','문자 확인','room'); break;
    case 'overnight': {
        const stress = aqua(s).stress;
        html = paper(`${icon('moon')} ${DAYS[s.day]} &nbsp; / &nbsp; 밤`,'잘 자, 아쿠아.',`
            <p>${showName(s.day ? s.show : s.first)}</p>
            <div class="st-effect">아쿠아 스트레스 &nbsp; ${stress} → ${Math.max(0,stress-10)}</div>
            ${row(btn('sleep',`잠들기 · ${DAYS[s.day+1]}로`,'moon','primary'))}`);
        break;
    }
    case 'menu': html = menu(view); background = view.menuBackground; break;
    case 'done': html = end(s,poses); break;
    case 'retry': html = confirm('월요일부터 다시 할까요?', '첫 방송의 결과만 유지하고 월요일의 일정과 후원 기록을 초기화해요.', 'replay','다시 하기','done'); break;
    case 'stale': html = paper('STORY &nbsp; / &nbsp; 저장 안내','저장 기록이 바뀌었어요',`<p>다른 창에서 진행한 기록을 보호했어요. 최신 기록을 불러와 주세요.</p>${row(btn('reload','최신 기록 불러오기','book','primary'))}`); break;
    }
    return { background, html };
}
