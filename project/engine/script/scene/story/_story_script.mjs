import { greeting, left, attended, canShowFilm } from './_story_state.mjs';

const firstReply = s => {
    const show = s.first;
    if (show?.end === 'emergency') return ['아쿠아', '화면을 끄니까 이제야 숨이 좀 쉬어져. 오늘은 여기까지 하자.', 'sad'];
    if (show?.end !== 'normal') return ['아쿠아', '일찍 끄길 잘했어. 손에 땀이 나서 마우스가 자꾸 미끄러졌거든.', 'embarrassed'];
    if (show.good === 2) return ['아쿠아', '후원 두 번 다, 네가 신호 준 덕에 웃으면서 넘겼어. 우리 제법 잘 맞지 않아?', 'happy'];
    return ['아쿠아', '끝났다아… 나, 후원 읽다가 입을 뻐끔거렸어. 책상 위 금붕어랑 똑같았지?', 'embarrassed'];
};

function lastMessage(s) {
    if (!s.show) return [
        ['아쿠아', '오늘은 방송 쉬자. 바람이 시원해서 창문을 닫기 싫거든.', 'neutral'],
        ['나', '좋아. 헤드폰을 벗으니 우리 집에도 똑같은 파도 소리가 들린다.']
    ];
    if (s.show.end === 'emergency') return [
        ['나', '지금은 아무 말 안 해도 돼. 옆에 있을게.'],
        ['아쿠아', '응. 소리를 줄여 놓으니까 이제야 네 목소리가 들린다.', 'sad']
    ];
    if (s.show.end === 'early') return [
        ['아쿠아', '아까 남겨 둔 얘기, 다 끝내고 자려니까 꽤 길어질 것 같아.', 'embarrassed'],
        ['나', '일찍 끈 보람이 있어야지. 내일 마저 들려줘.']
    ];
    if (s.show.topic === 'movie') return [
        ['아쿠아', '닥터 노멀이 마지막에 돌아서던 장면, 자꾸 생각나. 너도 영화관에서 울었지?', 'neutral'],
        ['나', '들켰네. 같이 볼 땐 네가 먼저 울어서 꾹 참았어.']
    ];
    return [
        ['아쿠아', '오늘은 게임 소리보다 내 심장 소리가 더 컸어. 내일 다시 보기, 같이 확인해 줄래?', 'neutral'],
        ['나', '응. 잘한 부분도 꼭 찾아서 보내 줄게.']
    ];
}

const mornings = {
    thanks: [
        ['아쿠아', '좋은 아침! 어제 후원 두 개, 내가 말문이 막힐 때마다 네가 딱 맞게 알려줬잖아.', 'happy'],
        ['아쿠아', '나중에 다시 돌려 봤는데, 내가 저렇게 편하게 웃는 거 처음 봤어.', 'neutral'],
        ['아쿠아', '오늘은 내가 먼저 켤게. 네가 들어오면 알아볼 수 있어.', 'happy']
    ],
    miss: [
        ['아쿠아', '어제 후원 왔을 때 내가 얼어붙은 거, 다시 보니까 티가 좀 나더라.', 'sad'],
        ['나', '다음엔 네가 대답하기 싫은 말부터 내가 먼저 걸러 줄게.'],
        ['아쿠아', '응. 그럼 연습 삼아… 오늘도 같이 해 줄 거지?', 'embarrassed']
    ],
    early: [
        ['아쿠아', '어제 조금 일찍 끝냈잖아. 덕분에 밤에 푹 잤어.', 'neutral'],
        ['아쿠아', '못다 한 얘기는 메모해 뒀어. 다음에는 첫 줄부터 네가 골라 줘.', 'happy']
    ],
    care: [
        ['아쿠아', '어제는 소리가 전부 한꺼번에 들렸어. 오늘은 조금 쉬고 싶어.', 'sad'],
        ['나', '그래. 방송은 나중에 해도 돼. 바다나 보러 가자.']
    ],
    rest: [
        ['아쿠아', '잘 잤어? 어제 방송 쉬면서 오래된 녹음 파일을 하나 찾았어.', 'neutral'],
        ['아쿠아', '파도 소리만 삼십 분이야. 그런데 끝에 네가 하품하는 소리가 나.', 'happy'],
        ['나', '그건 제발 방송에 틀지 마.']
    ]
};

export const END_TITLES = {
    thanks: '둘만의 신호', miss: '한 번 더, 천천히', early: '남겨 둔 이야기',
    care: '오늘은 쉬어 가자', rest: '파도 소리 삼십 분'
};

// 대화는 이름, 화면에 보일 문장, 아쿠아 표정 순서다. 진행 보상은 대사와 분리한다.
export function dialogue(s) {
    switch (s.phase) {
    case 'opening': return {
        scene: 'day', chapter: '프롤로그 1', title: '빈 채널에 온 초대장',
        lines: [
            ['나', '일요일 아침 아홉 시. 휴대폰이 책상 위에서 달달 떤다.'],
            ['아쿠아', '지금 학교에 올 수 있어? 방송실 마이크가 내 목소리만 안 받아 줘.', 'embarrassed'],
            ['나', '마이크가 사람을 가리기도 하나? 일단 가 볼게.'],
            ['아쿠아', '시계탑 옆 건물 맨 위층이야. 문 열어 둘게!', 'happy']
        ]
    };
    case 'meet': return {
        scene: 'school', chapter: '프롤로그 2', title: '마이크 테스트',
        lines: [
            ['나', '창가에 놓인 마이크를 살짝 두드렸다. 헤드폰 너머로 탁, 탁. 멀쩡하다.'],
            ['아쿠아', '녹음할 땐 괜찮아. 근데 생방송에 불이 들어오면… 무슨 말을 해야 할지 모르겠어.', 'sad'],
            ['나', '그럼 내가 먼저 들어가 있을게. 채팅도 보고, 곤란한 질문엔 신호를 줄게.'],
            ['아쿠아', '진짜? 그럼 오늘 첫 방송 매니저는 너다. 급여는… 이 금붕어 키링!', 'happy'],
            ['아쿠아', '집에 도착하면 컴퓨터 켜 줘. 첫 게임은 내가 골랐어.', 'neutral']
        ]
    };
    case 'guide': return {
        scene: 'day', chapter: '방송 준비', title: '아쿠아의 연결 안내',
        lines: [
            ['아쿠아', '바탕 화면에 있는 방송 아이콘 보여? 거기서 오늘의 주제를 골라 줘.', 'neutral'],
            ['아쿠아', '오늘은 공포 게임이야. 내가 소리 지르더라도 마이크는 끄지 마. 알았지?', 'embarrassed']
        ]
    };
    case 'after': return {
        scene: 'night', chapter: '프롤로그 3', title: '방송 종료, 통화 중',
        lines: [
            firstReply(s),
            ['나', '이제야 아쿠아의 어깨가 내려간다. 방송 내내 거북이처럼 움츠리고 있었구나.'],
            ['아쿠아', '첫날부터 여기까지 온 게 신기하다. 창 닫고 컴퓨터 끄면 문자 하나만 봐 줘.', 'happy']
        ]
    };
    case 'promise': return {
        scene: 'night', chapter: '프롤로그 4', title: '잘 자라는 말 대신',
        lines: [
            ['아쿠아', '사실 오늘 제일 좋았던 건 시작 버튼 누르기 전에 네가 “들려”라고 해 준 거야.', 'embarrassed'],
            ['아쿠아', '내일은 네가 좋아하는 얘기를 해 볼까? 재밌는 거 발견하면 알려 줘.', 'happy'],
            ['나', '침대 옆에 금붕어를 걸었다. 유리 지느러미에 건너편 다리의 불빛이 일렁인다.']
        ]
    };
    case 'monday': return {
        scene: 'day', chapter: '1-1', title: '오늘은 무슨 얘기 할까?',
        lines: [
            ['아쿠아', '좋은 아침, 매니저님! 오늘 첫 수업 잊은 건 아니지?', 'happy'],
            ['나', '오늘 일정은 네 칸. 수업을 듣고 나면 세 칸이 남는다.'],
            ['아쿠아', '문화 거리에 영화관 열었대. 네가 먼저 보고 오면 같이 영화 방송도 할 수 있겠다!', 'neutral'],
            ['나', '지갑이 비어 있다. 수업이 끝나면 바닷가 편의점에 들러 볼까.']
        ]
    };
    case 'letter': return {
        scene: 'night', chapter: '1-2', title: '잠들기 전 마지막 문자',
        lines: lastMessage(s)
    };
    case 'morning': return {
        scene: 'day', chapter: '다음 날 아침', title: END_TITLES[greeting(s)], lines: mornings[greeting(s)]
    };
    default: return null;
    }
}

export function guidance(s) {
    switch (s.phase) {
    case 'visit': return '현관으로 나가서 학교 방송실의 아쿠아를 만나자.';
    case 'setup': return '컴퓨터를 켜고 아쿠아와 첫 방송을 준비하자.';
    case 'first': return '방송 아이콘을 눌러 첫 게임 방송을 시작하자.';
    case 'close': return '방송 창을 닫고 바탕 화면으로 돌아가자.';
    case 'power': return '컴퓨터 전원을 끄고 아쿠아의 문자를 확인하자.';
    case 'bed': return '침대에서 아쿠아의 문자를 확인하고 쉬자.';
    case 'free':
        if (!attended(s)) return '월요일 첫 일정은 학교 수업이야. 현관으로 나가자.';
        if (!left(s)) return '오늘 일정은 끝났어. 침대에서 문자를 확인하자.';
        if (s.show) return '오늘 방송은 끝났어. 남은 시간을 보내거나 잠자리에 들자.';
        if (canShowFilm(s)) return '영화 방송이 열렸어! 컴퓨터에서 주제를 골라 보자.';
        if (!s.cash) return '편의점에서 영화표 값을 벌거나 집에서 게임 방송을 해 보자.';
        return '영화관에 가면 오늘의 방송 주제가 하나 더 생겨.';
    default: return '';
    }
}
