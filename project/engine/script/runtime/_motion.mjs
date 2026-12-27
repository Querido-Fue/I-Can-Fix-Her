// 게임의 설정만 반영합니다. JS와 CSS 모두 초기값은 애니메이션 재생입니다.
export let reducedMotion = false;

export function applyReducedMotion(value) {
    reducedMotion = value === true;
    globalThis.document?.documentElement?.toggleAttribute('data-reduced-motion', reducedMotion);
}
