// 닉네임 치환 후의 화면 글자 단위로 진행합니다. 한글, 결합 문자, 이모지를 나누지 않습니다.
const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('ko', { granularity: 'grapheme' })
    : null;

export class AeroLiveReplyReveal {
    constructor(secondsPerCharacter) {
        this.cue = Symbol('hero-reply');
        this.interval = secondsPerCharacter;
        this.wait = 0;
        this.target = '';
        this.text = '';
        this.count = 0;
        this.ends = [];
    }

    /** 현재까지 받은 본문 전체입니다. 최종 응답이 도착해도 진행 위치를 유지합니다. */
    receive(text) {
        if (!text || text === this.target) return;
        this.target = text;
        this.ends = [];
        let end = 0;
        for (const part of segmenter ? segmenter.segment(text) : text) {
            end += (part.segment ?? part).length;
            this.ends.push(end);
        }
        this.count = Math.min(this.count, this.ends.length);
        this.text = text.slice(0, this.ends[this.count - 1] ?? 0);
        this.update(0);
    }

    get typing() {
        return this.count < this.ends.length;
    }

    update(seconds) {
        // 네트워크가 느린 동안에는 다음 한 글자를 위한 시간까지만 쌓습니다.
        if (!this.typing) {
            this.wait = Math.max(0, this.wait - seconds);
            return;
        }
        this.wait -= seconds;
        if (this.wait > 1e-8) return;
        const due = 1 + Math.floor((1e-8 - this.wait) / this.interval);
        this.count = Math.min(this.ends.length, this.count + due);
        this.wait += due * this.interval;
        this.text = this.target.slice(0, this.ends[this.count - 1]);
    }
}
