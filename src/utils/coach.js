// Actionable, playful, ADHD-friendly Cat Coach & dynamic petting dialogue engine

export const QUICK_PROMPTS = {
  zh: [
    "有点累了，好困",
    "拖延症犯了，不想开始",
    "事情太多不知道先做哪个",
    "写代码 / 改 Bug",
    "复习刷题 15 分钟",
  ],
  en: [
    "I am tired",
    "Feeling stuck / procrastinating",
    "Too many things to do",
    "Coding & debugging",
    "Study for 15 min",
  ],
};

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function detectReplyLang(text, uiLanguage) {
  const hasCjk = /[\u4e00-\u9fff]/.test(text);
  const hasLatin = /[a-zA-Z]{2,}/.test(text);
  if (hasCjk && !hasLatin) return "zh";
  if (hasLatin && !hasCjk) return "en";
  return uiLanguage === "en" ? "en" : "zh";
}

function extractRequestedMinutes(text) {
  const match = text.match(/(\d{1,3})\s*(?:分钟|分|min|mins|minutes|m\b)/i);
  if (!match) return null;
  const n = parseInt(match[1], 10);
  return n >= 1 && n <= 180 ? n : null;
}

function cleanGoalLabel(text) {
  return text
    .replace(/(\d{1,3})\s*(?:分钟|分|min|mins|minutes|m\b)/gi, "")
    .replace(/^(我想|我要|准备|打算|帮我|想专注|专注|i want to|let's|focus on|do)\s*/i, "")
    .trim()
    .slice(0, 24);
}

export function getSmartCatMessage({
  running,
  mode,
  streakDays,
  todayMinutes,
  focusProgress,
  language,
}) {
  const hour = new Date().getHours();
  const isZh = language === "zh";

  const pool = isZh
    ? [
        "喵~ *轻轻蹭蹭你的手* ❤️",
        "呼噜呼噜... 好舒服喵~",
        "小鱼干正在向我们游来 🐟",
        "爪爪给你加满元气！🐾",
      ]
    : [
        "Meow~ *nuzzles your hand* ❤️",
        "Purr purr... paw-some pets!",
        "Fish treats incoming 🐟",
        "Sending purrfect energy! 🐾",
      ];

  if (mode === "break") {
    pool.push(
      ...(isZh
        ? ["伸个大大的猫猫懒腰吧 ☕", "眯一会儿眼睛，充充电喵~", "喝口温水，下轮更精神 ✨"]
        : ["Big cat stretch time! ☕", "Quick catnap & hydrate, meow~", "Purrfect recharge ✨"]),
    );
  } else if (running) {
    if (focusProgress >= 75) {
      pool.push(
        ...(isZh
          ? ["快到终点啦，最后冲刺喵！🔥", "胜利的小鱼干就在眼前 ✨"]
          : ["Almost there—paw-some final push! 🔥", "Victory fish is so close, meow~ ✨"]),
      );
    } else {
      pool.push(
        ...(isZh
          ? ["嘘，我乖乖蹲着陪你变强 ✨", "专注的铲屎官最帅啦喵！", "别分心，本喵在监督你哦 🐾"]
          : ["Shh, leveling up together ✨", "You're doing fur-midable work!", "Stay claws-trated, meow! 🐾"]),
      );
    }
  }

  if (hour >= 23 || hour < 5) {
    pool.push(
      isZh ? "夜深啦，做完这轮早点钻被窝喵 🌙" : "Late night! Catch a real catnap after this 🌙",
    );
  } else if (hour >= 6 && hour < 10) {
    pool.push(
      isZh ? "早安喵！今天也要元气满满 ☀️" : "Good meow-ning! Fresh pawsitive start ☀️",
    );
  }

  if (streakDays >= 2) {
    pool.push(
      isZh
        ? `已经连续打卡 ${streakDays} 天啦，太强了喵 🔥`
        : `${streakDays}-day streak—absolutely paw-some! 🔥`,
    );
  }
  if (todayMinutes >= 60) {
    pool.push(
      isZh
        ? `今天已经专注 ${todayMinutes} 分钟啦，奖励摸肚皮！`
        : `${todayMinutes} mins focused today—purrfect effort!`,
    );
  }

  return pick(pool);
}

/**
 * Returns { text: string, actions: Array<{ type, label, minutes?, goal? }> }
 */
export function generateOfflineCoachReply({
  task,
  duration,
  todayMinutes,
  streakDays,
  language,
}) {
  const clean = task.trim().slice(0, 120);
  const lower = clean.toLowerCase();
  const replyLang = detectReplyLang(clean, language);
  const isZh = replyLang === "zh";
  const reqMin = extractRequestedMinutes(clean);
  const targetMin = reqMin || duration;
  const goalText = cleanGoalLabel(clean);

  const tailNote =
    streakDays >= 2
      ? isZh
        ? `（你已经连续打卡 ${streakDays} 天啦，超了不起喵 🔥）`
        : ` (You're on a ${streakDays}-day streak—paw-some! 🔥)`
      : todayMinutes >= 25
        ? isZh
          ? `（今天已经专注 ${todayMinutes} 分钟，给自己比个心 🐾）`
          : ` (${todayMinutes} min logged today—purrfect pace! 🐾)`
        : "";

  // 1. Tired / sleepy / exhausted -> offer 1-tap 5m break
  if (/累|困|疲惫|没电|撑不住|想睡|tired|sleepy|exhausted|drained|fatigue|burnout/.test(lower)) {
    return {
      text:
        (isZh
          ? pick([
              `哎呀，发现一只电量告急的铲屎官！先去打个小小猫盹、闭眼歇 5 分钟吧喵~ *轻轻蹭蹭你* 充完电就能元气满满拿下下一个目标！🐾`,
              `喵呜，累了就别硬扛呀！像猫猫一样伸个大懒腰、喝口温水，歇够了我们再轻轻松松出发，你已经做得很好啦~`,
            ])
          : pick([
              `Oh no, a tired human! Just take a quick *catnap*—you've got this, meow! A little rest will give you the purrfect energy boost to tackle your next goal! 🐾`,
              `Aww, low-battery hooman! *kneads your shoulder gently* Stretch like a kitty, sip some water, and rest for 5 minutes—you'll bounce back fur-midable! ✨`,
            ])) + tailNote,
      actions: [
        {
          type: "break",
          label: isZh ? "☕ 立刻开始 5 分钟猫盹休息" : "☕ Start 5m catnap break",
        },
      ],
    };
  }

  // 2. Too many things / overwhelmed / anxious -> offer Brain Dump + 5m micro-start
  if (/太多|好乱|不知道先|焦虑|压力|紧张|崩|烦|too many|too much|anxious|stress|overwhelm|nervous/.test(lower)) {
    return {
      text:
        (isZh
          ? pick([
              `*呼噜呼噜贴贴你* 脑袋里装太多事会卡壳的喵！先把脑子里乱飞的念头全倒进「杂念暂存纸条」，然后只挑最容易的一件试 5 分钟，天塌下来有本喵陪着你 ❤️`,
              `别慌张喵！把毛线团全倒出来放纸条里排好队，眼前我们只管啃最小的一口小鱼干~ 🐾`,
            ])
          : pick([
              `*purrs softly beside you* Brain feeling overcrowded? Dump every swirling thought into the Parking Lot first, then pick just one tiny 5-minute paw-step. You've got this, meow! ❤️`,
              `Take a paws and breathe! Park the extra tasks on the sticky note so your mind can focus on just one tiny nibble right now, meow! 🐟`,
            ])) + tailNote,
      actions: [
        {
          type: "dump",
          label: isZh ? "📝 打开杂念暂存纸条" : "📝 Open Thought Parking Lot",
        },
        {
          type: "micro",
          label: isZh ? "⚡ 挑一件先试 5 分钟" : "⚡ Try just 5 min",
        },
      ],
    };
  }

  // 3. Procrastinating / stuck -> offer 1-tap 5m micro-start
  if (/拖延|不想|懒|没动力|卡住|动不了|stuck|procrastinat|lazy|unmotivated|boring/.test(lower)) {
    return {
      text:
        (isZh
          ? pick([
              `抓到一只想偷懒的小人类！咱俩做个猫猫约定：先只专注 5 分钟、打开页面写第一行就好，5 分钟后想停我绝不拦你——快点下面按钮打败拖延怪喵！🐾`,
              `喵呜，万事开头难！把目标缩成“像舔一口罐头那么小”的一步，点下面直接开始 5 分钟，本喵在沙发上给你当啦啦队 ✨`,
            ])
          : pick([
              `Caught a procrastinating hooman! Let's make a kitty deal: just do 5 tiny minutes to get your paws moving. Starting is the hardest paw-rt—tap below, meow! 🐾`,
              `Meow! Shrink the task down to one tiny nibble of kibble and try just 5 minutes—I'll be cheering from my armchair! ✨`,
            ])) + tailNote,
      actions: [
        {
          type: "micro",
          label: isZh ? "⚡ 立刻先试 5 分钟" : "⚡ Start 5m micro-focus",
        },
      ],
    };
  }

  // 4. Celebrations / finished / happy
  if (/做完|完成|搞定|开心|棒|考完|finished|done|did it|completed|yay|happy/.test(lower)) {
    return {
      text:
        (isZh
          ? `哇塞太厉害啦！！*疯狂摇尾巴庆祝* 🎉 给超棒的铲屎官送上大大的抱抱，快去喝口水歇一歇或者去商店逛逛奖励自己喵~ 🐟`
          : `PAW-SOME JOB!! *happy tail wags* 🎉 I'm so proud of you, hooman! Take a cozy breather or treat yourself in the shop, meow~ 🐟`) +
        tailNote,
      actions: [
        {
          type: "break",
          label: isZh ? "☕ 休息 5 分钟庆祝" : "☕ 5m celebration break",
        },
      ],
    };
  }

  // 5. Coding / debugging
  if (/代码|bug|开发|编程|程序|算法|code|coding|debug|dev|program/.test(lower)) {
    return {
      text:
        (isZh
          ? `收到喵 💻！这 ${targetMin} 分钟专心捉这一只 Bug：先复现问题、写完最小改动并跑通验证，别同时切十几个窗口哦~ 本喵保证不踩你键盘！`
          : `Bug-hunting time, meow! 💻 Lock onto one single fix or function for ${targetMin} min—no tab-hopping! I promise not to walk on your keyboard. 🐟`) +
        tailNote,
      actions: [
        {
          type: "startTask",
          minutes: targetMin,
          goal: goalText || (isZh ? "写代码 / 改 Bug" : "Coding & debugging"),
          label: isZh
            ? `🎯 设为目标 · 开始 ${targetMin} 分钟`
            : `🎯 Pin task & start ${targetMin}m`,
        },
      ],
    };
  }

  // 6. Writing / report / essay
  if (/论文|报告|写作|文章|ppt|文档|write|writing|report|essay|doc|paper/.test(lower)) {
    return {
      text:
        (isZh
          ? `写“${goalText || clean}”时先别和完美主义较劲喵 ✍️！这 ${targetMin} 分钟只管畅快写出草稿或大纲，润色留给下一轮——先落笔你就赢了一大半！`
          : `Don't chase purrfection on the first draft, meow! ✍️ Spend ${targetMin} min getting rough thoughts onto the page—polishing comes next!`) +
        tailNote,
      actions: [
        {
          type: "startTask",
          minutes: targetMin,
          goal: goalText || clean.slice(0, 22),
          label: isZh
            ? `🎯 设为目标 · 开始 ${targetMin} 分钟`
            : `🎯 Pin task & start ${targetMin}m`,
        },
      ],
    };
  }

  // 7. Study / exam / reading
  if (/复习|刷题|考试|背单词|学习|作业|看书|阅读|读书|英语|study|exam|review|math|homework|read|book/.test(lower)) {
    return {
      text:
        (isZh
          ? `学霸模式启动喵 📖！这 ${targetMin} 分钟采用“主动回忆”：先自己做题或默写要点，卡壳的地方做个记号结束再查，还可以顺手开点雨声白噪音沉浸学习 ✨`
          : `Smart-cat study mode activated, meow! 📖 Try active recall for ${targetMin} min—test yourself first, mark tricky spots, and sink into cozy focus! ✨`) +
        tailNote,
      actions: [
        {
          type: "startTask",
          minutes: targetMin,
          goal: goalText || clean.slice(0, 22),
          label: isZh
            ? `🎯 设为目标 · 开始 ${targetMin} 分钟`
            : `🎯 Pin task & start ${targetMin}m`,
        },
        {
          type: "rain",
          label: isZh ? "🌧️ 开启雨声白噪音" : "🌧️ Turn on rain sound",
        },
      ],
    };
  }

  // 8. Greetings / casual chat
  if (/^(hi|hello|hey|meow|你好|哈喽|早安|晚安|喵|在吗)/i.test(lower)) {
    return {
      text:
        (isZh
          ? `喵呜~ 我一直在沙发上等你呢！告诉我你想搞定什么小事（或者直接说“想学 15 分钟背单词”），本喵一键帮你定好目标和闹钟 🐾`
          : `Meow there, hooman! *waves tiny paw* Tell me what you want to tackle (e.g. "study for 15 min") and I'll set up your focus session in one tap! 🐾`) +
        tailNote,
      actions: [],
    };
  }

  // 9. Default warm actionable response
  return {
    text:
      (isZh
        ? `好耶喵！我们把“${goalText || clean}”拆成现在立刻能动手的第一个小步骤，接下来 ${targetMin} 分钟只专心推进这一步，完成就能收获香喷喷的小鱼干 🐟！`
        : `Paw-some goal! Let's focus purely on the first tiny step of "${goalText || clean}" for ${targetMin} min—fish treats await at the finish line, meow! 🐟`) +
      tailNote,
    actions: [
      {
        type: "startTask",
        minutes: targetMin,
        goal: goalText || clean.slice(0, 22),
        label: isZh
          ? `🎯 设为目标 · 开始 ${targetMin} 分钟`
          : `🎯 Pin task & start ${targetMin}m`,
      },
    ],
  };
}
