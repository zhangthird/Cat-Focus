import React from "react";
import { Droplets, Minus, Plus, RotateCcw } from "lucide-react";

export const DRINK_TYPES = [
  {
    id: "water",
    emoji: "💧",
    nameZh: "白开水",
    nameEn: "Water",
    ratio: 1.0,
    color: "#5BB6FA",
    wave: "#8AD0FF",
  },
  {
    id: "tea",
    emoji: "🍵",
    nameZh: "清茶",
    nameEn: "Tea",
    ratio: 0.95,
    color: "#6FD195",
    wave: "#9DE5B8",
  },
  {
    id: "sparkling",
    emoji: "🫧",
    nameZh: "气泡水",
    nameEn: "Sparkling",
    ratio: 1.0,
    color: "#69D5E8",
    wave: "#A3EAF5",
  },
  {
    id: "milk",
    emoji: "🥛",
    nameZh: "牛奶",
    nameEn: "Milk",
    ratio: 1.0,
    color: "#F3DFB8",
    wave: "#FFF2D6",
  },
  {
    id: "coffee",
    emoji: "☕",
    nameZh: "咖啡",
    nameEn: "Coffee",
    ratio: 0.8,
    color: "#C98E62",
    wave: "#E3B088",
  },
];

export default function WaterModal({
  theme,
  themeId,
  language,
  todayWater,
  waterGoal,
  waterLogs,
  onAddWater,
  onUndoLast,
  onChangeGoal,
}) {
  const [selectedDrink, setSelectedDrink] = React.useState(DRINK_TYPES[0]);
  const [splashKey, setSplashKey] = React.useState(0);

  const pct = Math.min(100, Math.round((todayWater / Math.max(waterGoal, 1)) * 100));
  // Cat silhouette spans y=16..118 inside viewBox 0..128
  const fillTopY = 118 - (pct / 100) * 102;
  const activeColor = selectedDrink.color;
  const activeWave = selectedDrink.wave;

  const handleSip = (ml) => {
    setSplashKey((k) => k + 1);
    onAddWater(ml, selectedDrink);
  };

  return (
    <div className={"space-y-4"}>
      {/* Waterllama-style Liquid-Fill Cat Silhouette Stage */}
      <div
        className={"relative flex flex-col items-center justify-center rounded-3xl py-4 px-3"}
        style={{
          backgroundColor:
            themeId === "dark" ? "rgba(255,255,255,0.05)" : "#FAF7F2",
          border: `1px solid ${theme.surfaceBorder}`,
        }}
      >
        <div
          key={splashKey}
          className={splashKey > 0 ? "cf-pet-jelly" : ""}
          style={{ width: "148px", height: "148px", position: "relative" }}
        >
          <svg viewBox="0 0 128 128" className="w-full h-full overflow-visible">
            <defs>
              <clipPath id="cf-water-cat-clip">
                {/* Unified graceful feline silhouette (ears + head + seated body + plush tail) */}
                <path d="M36,36 C33,27 31,18 33,14 C35,11 40,13 48,22 C54,20 70,20 76,22 C84,13 89,11 91,14 C93,18 91,27 88,36 C92,43 91,53 84,59 C81,62 78,63 75,64 C85,72 91,86 90,98 C98,96 103,90 104,84 C106,77 105,72 102,72 C98,72 96,67 99,64 C104,59 113,65 114,76 C115,93 102,106 87,106 C84,114 78,118 70,118 L52,118 C41,118 33,113 30,104 C27,86 34,70 47,63 C44,62 42,61 40,59 C33,53 32,43 36,36 Z" />
              </clipPath>
            </defs>

            {/* Empty translucent glass cat vessel */}
            <path
              d="M36,36 C33,27 31,18 33,14 C35,11 40,13 48,22 C54,20 70,20 76,22 C84,13 89,11 91,14 C93,18 91,27 88,36 C92,43 91,53 84,59 C81,62 78,63 75,64 C85,72 91,86 90,98 C98,96 103,90 104,84 C106,77 105,72 102,72 C98,72 96,67 99,64 C104,59 113,65 114,76 C115,93 102,106 87,106 C84,114 78,118 70,118 L52,118 C41,118 33,113 30,104 C27,86 34,70 47,63 C44,62 42,61 40,59 C33,53 32,43 36,36 Z"
              fill={themeId === "dark" ? "rgba(255,255,255,0.08)" : "#E9E4DC"}
            />

            {/* Animated wavy liquid rising inside the cat silhouette */}
            <g clipPath="url(#cf-water-cat-clip)">
              <g
                style={{
                  transform: `translateY(${fillTopY}px)`,
                  transition: "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                {/* Back slower wave */}
                <path
                  className="cf-water-wave-slow"
                  d="M0,4 Q30,-4 60,4 T120,4 T180,4 T240,4 L240,140 L0,140 Z"
                  fill={activeWave}
                  opacity="0.7"
                />
                {/* Front primary liquid wave */}
                <path
                  className="cf-water-wave"
                  d="M0,6 Q30,13 60,6 T120,6 T180,6 T240,6 L240,140 L0,140 Z"
                  fill={activeColor}
                />
                {/* Subtle rising bubbles */}
                {pct > 15 && (
                  <g fill="#FFFFFF" opacity="0.45">
                    <circle cx="52" cy="28" r="2.2" />
                    <circle cx="72" cy="40" r="1.6" />
                    <circle cx="62" cy="18" r="1.4" />
                  </g>
                )}
              </g>
            </g>

            {/* Minimal expressive cat face floating softly on the vessel */}
            {pct >= 100 ? (
              <g stroke={themeId === "dark" ? "#FFFFFF" : "#24201D"} strokeWidth="2.2" fill="none" strokeLinecap="round">
                <path d="M44,45 Q49,39 54,45" />
                <path d="M70,45 Q75,39 80,45" />
              </g>
            ) : (
              <g fill={themeId === "dark" ? "#FFFFFF" : "#24201D"}>
                <circle cx="49" cy="45" r="3.4" />
                <circle cx="75" cy="45" r="3.4" />
                <circle cx="47.8" cy="43.8" r="1.1" fill="#FFFFFF" />
                <circle cx="73.8" cy="43.8" r="1.1" fill="#FFFFFF" />
              </g>
            )}
            <path d="M59.8,49.5 Q62,48.8 64.2,49.5 L62,52 Z" fill="#FF8C9E" />
            <path
              d="M62,52 Q59.8,55 57,53.5 M62,52 Q64.2,55 67,53.5"
              fill="none"
              stroke={themeId === "dark" ? "#FFFFFF" : "#24201D"}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Hydration progress headline */}
        <div className={"font-hand text-center mt-1"}>
          <div className={"text-3xl font-bold"} style={{ color: themeId === "dark" ? theme.text : "#2A361C" }}>
            {todayWater}
            <span className={"text-base font-normal opacity-60"}>
              {" "}
              / {waterGoal} ml
            </span>
          </div>
          <div className={"text-sm mt-0.5"} style={{ color: theme.mutedText }}>
            {pct >= 100
              ? language === "zh"
                ? "🎉 今日满水达成！猫猫为你骄傲~"
                : "🎉 Daily hydration goal reached!"
              : language === "zh"
                ? `已完成 ${pct}% · 喝一口水，脑子更清醒`
                : `${pct}% hydrated · A tiny sip keeps focus sharp`}
          </div>
        </div>
      </div>

      {/* Drink Type Pills (Waterllama-inspired) */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "6px",
          justifyContent: "center",
        }}
      >
        {DRINK_TYPES.map((drink) => {
          const isSelected = selectedDrink.id === drink.id;
          return (
            <button
              key={drink.id}
              type="button"
              onClick={() => setSelectedDrink(drink)}
              className={"cf-chip font-hand"}
              style={{
                backgroundColor: isSelected ? theme.accent : theme.surface,
                color: isSelected ? theme.accentText : theme.text,
                borderColor: "transparent",
                fontWeight: isSelected ? 700 : 400,
              }}
            >
              <span>{drink.emoji}</span>
              <span>{language === "zh" ? drink.nameZh : drink.nameEn}</span>
            </button>
          );
        })}
      </div>

      {/* Tactile 1-Tap Sip Buttons */}
      <div className={"grid grid-cols-3 gap-2.5"}>
        {[150, 250, 350].map((ml) => (
          <button
            key={ml}
            type="button"
            onClick={() => handleSip(ml)}
            className={"font-hand font-bold py-3 rounded-2xl transition-transform active:scale-95 flex flex-col items-center justify-center"}
            style={{
              backgroundColor: ml === 250 ? theme.accent : theme.surface,
              color: ml === 250 ? theme.accentText : theme.text,
              border: ml === 250 ? "none" : `1px solid ${theme.surfaceBorder}`,
              boxShadow:
                ml === 250 ? "0 8px 18px rgba(20,20,20,0.16)" : "none",
            }}
          >
            <span className={"text-lg"}>{`+${ml}ml`}</span>
            <span className={"text-[11px] opacity-75"}>
              {ml === 150
                ? language === "zh"
                  ? "一小口"
                  : "Tiny sip"
                : ml === 250
                  ? language === "zh"
                    ? "标准一杯"
                    : "1 cup"
                  : language === "zh"
                    ? "大杯畅饮"
                    : "Big glass"}
            </span>
          </button>
        ))}
      </div>

      {/* Daily Goal Control & Undo */}
      <div
        className={"flex items-center justify-between px-3 py-2.5 rounded-2xl font-hand text-sm"}
        style={{
          backgroundColor: theme.surface,
          border: `1px solid ${theme.surfaceBorder}`,
        }}
      >
        <div className={"flex items-center gap-2"}>
          <Droplets size={15} style={{ color: activeColor }} />
          <span>{language === "zh" ? "每日目标" : "Daily goal"}</span>
        </div>
        <div className={"flex items-center gap-2"}>
          <button
            type="button"
            onClick={() => onChangeGoal(Math.max(1000, waterGoal - 200))}
            className={"w-7 h-7 rounded-full flex items-center justify-center"}
            style={{ backgroundColor: "rgba(128,128,128,0.14)" }}
            aria-label="Decrease goal"
          >
            <Minus size={14} />
          </button>
          <span className={"font-bold min-w-[54px] text-center"}>
            {`${waterGoal}ml`}
          </span>
          <button
            type="button"
            onClick={() => onChangeGoal(Math.min(3600, waterGoal + 200))}
            className={"w-7 h-7 rounded-full flex items-center justify-center"}
            style={{ backgroundColor: "rgba(128,128,128,0.14)" }}
            aria-label="Increase goal"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      {/* Today's Recent Sips with Undo */}
      {waterLogs.length > 0 && (
        <div className={"flex items-center justify-between px-1 font-hand text-xs opacity-75"}>
          <div className={"truncate pr-2"}>
            {waterLogs
              .slice(-4)
              .map((l) => `${l.emoji}${l.ml}ml`)
              .join(" · ")}
          </div>
          <button
            type="button"
            onClick={onUndoLast}
            className={"flex items-center gap-1 underline flex-none"}
          >
            <RotateCcw size={12} />
            {language === "zh" ? "撤销" : "Undo"}
          </button>
        </div>
      )}
    </div>
  );
}
