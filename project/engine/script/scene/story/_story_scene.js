import { BaseScene } from 'scene/_base_scene.js';
import { TITLE_SCENE_CONSTANTS } from 'data/scene/title/title_scene_constants.js';
import { AERO_LIVE_SCENE_CONSTANTS } from 'data/scene/aero_live/aero_live_scene_constants.js';
import { attended, left, whyLocked } from './_story_state.mjs';
import { dialogue } from './_story_script.mjs';
import { storyView } from './_story_view.mjs';

const backgrounds = {
    ...TITLE_SCENE_CONSTANTS.STORY,
    wallpaper: AERO_LIVE_SCENE_CONSTANTS.ASSET.WALLPAPER.BASE_PATH
};

function resumeScreen(s) {
    if (dialogue(s)) return 'talk';
    if (s.phase === 'done') return 'done';
    if (['sundayNight','mondayNight'].includes(s.phase)) return 'overnight';
    if (s.pending) return 'pick';
    if (['first','close','power'].includes(s.phase)) return 'desktop';
    return 'room';
}

const defaultAction = {
    talk:'next', overnight:'sleep', desktop:'pick', reward:'room',
    activity:'confirm', menu:'resume', stale:'reload'
};
const backAction = {
    slot:'title', clear:'slot', map:'room', activity:'map', reward:'room', menu:'resume',
    pick:'backDesk', sleep:'room', retry:'done', done:'title'
};

/** 배경 사물과 대화는 HTML로 표시하고 방송은 기존 런타임에 위임한다. */
export class StoryScene extends BaseScene {
    constructor(sceneSystem, session, resume = false) {
        super(sceneSystem);
        this.session = session;
        this.poses = AERO_LIVE_SCENE_CONSTANTS.ASSET.HERO_POSE_PATHS;
        this.sound = session.sound !== false;
        this.useAI = false;
        this.events = new AbortController();
        const { signal } = this.events;
        this.root = document.createElement('main');
        this.root.className = 'story';
        this.root.setAttribute('aria-label','아쿠아의 첫 방송');
        this.root.innerHTML = '<div class="st-scenery"></div><div class="st-stage"></div>';
        this.stage = this.root.querySelector('.st-stage');
        document.body.append(this.root);
        this.root.addEventListener('click',event => {
            const button = event.target.closest('button[data-do]');
            if (button && !button.disabled) this.activate(button.dataset.do);
        },{ signal });
        window.addEventListener('keydown',event => this.onKey(event),{ signal });
        if (!resume) session.reload();
        this.go(resume && session.state ? resumeScreen(session.state) : 'slot');
    }

    whenReadyForTransition() {
        return this.ready;
    }

    go(screen) {
        if (this.session.stale) screen = 'stale';
        const enter = this.screen !== screen;
        this.screen = screen;
        const {background, html} = storyView(this);
        if (background !== this.background) {
            this.background = background;
            const image = new Image();
            image.src = backgrounds[background];
            this.ready = image.decode().catch(() => {});
            this.root.style.setProperty('--scenery',`url("${image.src}")`);
        }
        this.root.dataset.phase = this.session.state?.phase ?? 'empty';
        this.root.dataset.screen = screen;
        this.root.dataset.time = background;
        this.stage.classList.toggle('st-enter',enter);
        this.stage.innerHTML = html;
        if (screen === 'talk') this.stage.querySelector('.st-talk').focus({preventScroll:true});
    }

    advance() {
        this.session.advance(this.session.state.phase);
        this.go(resumeScreen(this.session.state));
    }

    hint(text) {
        const message = this.stage.querySelector('.st-hint span');
        if (message) {
            message.textContent = text;
            message.parentElement.classList.add('st-notice');
        }
    }

    activate(action) {
        if (this.leaving || this.sceneSystem.pendingTransition) return;
        const session = this.session;
        const s = session.state;
        this.chime(action);
        switch (action) {
        case 'title':
            this.leaving = true;
            this.sceneSystem.startInitialScene();
            return;
        case 'reload':
            session.reload();
            return this.go('slot');
        case 'new':
            if (s || session.corrupt) return this.go('clear');
            return this.activate('start');
        case 'start':
            session.start();
            return this.go('talk');
        case 'continue':
            return this.go(resumeScreen(s));
        case 'next': case 'skip': {
            const lines = dialogue(s).lines;
            if (action === 'next' && s.line < lines.length-1) {
                session.commit({...s, line:s.line+1});
                return this.go('talk');
            }
            return this.advance();
        }
        case 'menu':
            this.previous = this.screen;
            this.menuBackground = this.background;
            return this.go('menu');
        case 'resume':
            return this.go(this.previous);
        case 'sound':
            this.sound = session.sound = !this.sound;
            return this.go('menu');
        case 'lesson': case 'film': case 'shift':
            if (s.phase === 'visit' && action === 'lesson') return this.advance();
            this.place = action;
            return this.go('activity');
        case 'confirm':
            if (session.act(this.place)) return this.go(left(session.state) ? 'reward' : 'room');
            return this.go('activity');
        case 'pc': {
            if (s.phase === 'setup') return this.advance();
            const locked = whyLocked(s,'live');
            if (locked) return this.hint(locked);
            return this.go('desktop');
        }
        case 'close': case 'power':
            return s.day ? this.go('room') : this.advance();
        case 'ai':
            this.useAI = !this.useAI;
            this.go('pick');
            this.stage.querySelector('[data-do="ai"]').focus({preventScroll:true});
            return;
        case 'backDesk':
            if (s.pending) session.commit({...s, pending:null});
            return this.go('desktop');
        case 'game': case 'movie': {
            const options = session.prepare(action,this.useAI);
            if (!options) return this.go('pick');
            this.leaving = this.sceneSystem.startScene('aeroLive',options);
            return;
        }
        case 'bed':
            if (!attended(s)) return this.hint('오늘 첫 수업을 마쳐야 쉴 수 있어.');
            if (s.day && left(s)) return this.go('sleep');
            return this.advance();
        case 'read': case 'sleep':
            return this.advance();
        case 'replay':
            session.replayMonday();
            return this.go('talk');
        case 'slot': case 'room': case 'map': case 'pick': case 'retry': case 'done':
            return this.go(action);
        }
    }

    onKey(event) {
        if (event.altKey || event.ctrlKey || event.metaKey || this.leaving) return;
        const buttons = [...this.root.querySelectorAll('button:enabled')];
        const i = buttons.indexOf(document.activeElement);
        const step = {ArrowDown:1,ArrowUp:-1,ArrowRight:1,ArrowLeft:-1}[event.key];
        if (step && buttons.length) {
            event.preventDefault();
            const n = i === -1 ? (step > 0 ? 0 : buttons.length-1) : (i+step+buttons.length)%buttons.length;
            buttons[n].focus({preventScroll:true});
        } else if (event.key === 'Escape' && !event.repeat) {
            event.preventDefault();
            const action = backAction[this.screen] ||
                (this.screen === 'desktop' && this.session.state.day ? 'power' : 'menu');
            this.root.querySelector(`[data-do="${action}"]`)?.click();
        } else if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            if (event.repeat) return;
            const preferred = defaultAction[this.screen];
            const button = buttons[i] || buttons.find(b => b.dataset.do === preferred)
                || buttons.find(b => b.matches('.active, .primary, .st-load'));
            button?.click();
        }
    }

    chime(action) {
        if (!this.sound || !window.AudioContext || action === 'sound' || action === 'new') return;
        try {
            this.audio ??= new AudioContext();
            const ctx = this.audio;
            if (ctx.state === 'suspended') ctx.resume().catch(() => {});
            const notes = ['confirm','sleep','start'].includes(action) ? [523,659,784] : [action === 'next' ? 587 : 740];
            notes.forEach((hz,i) => {
                const oscillator = ctx.createOscillator();
                const volume = ctx.createGain();
                const t = ctx.currentTime+i*.08;
                oscillator.frequency.value = hz;
                volume.gain.setValueAtTime(0,t);
                volume.gain.linearRampToValueAtTime(.033,t+.009);
                volume.gain.exponentialRampToValueAtTime(.0001,t+.23);
                oscillator.connect(volume).connect(ctx.destination);
                oscillator.start(t);
                oscillator.stop(t+.25);
            });
        } catch { this.sound = false; }
    }

    destroy() {
        this.events.abort();
        this.audio?.close().catch(() => {});
        this.root.remove();
    }
}
