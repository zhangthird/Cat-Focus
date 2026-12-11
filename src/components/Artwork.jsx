export const Artwork = {
  window: (themeId, rainOn = false, anyAmbientOn = false) => {
    const skyTop =
      themeId === "dark"
        ? "#141C33"
        : themeId === "retro"
          ? "#D66853"
          : "#64B5F6";
    const skyMid =
      themeId === "dark"
        ? "#223055"
        : themeId === "retro"
          ? "#EE9B72"
          : "#B3E5FC";
    const skyBottom =
      themeId === "dark"
        ? "#35446E"
        : themeId === "retro"
          ? "#F8D5A3"
          : "#FFF9E6";
    const frameDark =
      themeId === "dark"
        ? "#3D2E27"
        : themeId === "retro"
          ? "#543B32"
          : "#6D4C41";
    const frameLight =
      themeId === "dark"
        ? "#5D463B"
        : themeId === "retro"
          ? "#7C5848"
          : "#9E7866";
    const curtainMain =
      themeId === "dark"
        ? "#5C6898"
        : themeId === "retro"
          ? "#F3C69F"
          : "#FFE0B2";
    const curtainShade =
      themeId === "dark"
        ? "#3F4975"
        : themeId === "retro"
          ? "#D9A37C"
          : "#F2C58E";

    return (
      <svg viewBox="0 0 200 156" className="w-full h-full drop-shadow-md">
        <defs>
          <linearGradient id={`sky-wc-${themeId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="58%" stopColor={skyMid} />
            <stop offset="100%" stopColor={skyBottom} />
          </linearGradient>
          <linearGradient id={`curtain-l-${themeId}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={curtainShade} />
            <stop offset="60%" stopColor={curtainMain} />
            <stop offset="100%" stopColor={curtainShade} />
          </linearGradient>
          <radialGradient id="moon-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF59D" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FFF59D" stopOpacity="0" />
          </radialGradient>
          <clipPath id="win-clip-v2">
            <rect x="28" y="20" width="144" height="104" rx="10" />
          </clipPath>
        </defs>

        <line x1="10" y1="12" x2="190" y2="12" stroke={frameDark} strokeWidth="5" strokeLinecap="round" />
        <line x1="14" y1="10.5" x2="186" y2="10.5" stroke={frameLight} strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
        <circle cx="10" cy="12" r="4.5" fill={frameLight} stroke={frameDark} strokeWidth="1.5" />
        <circle cx="190" cy="12" r="4.5" fill={frameLight} stroke={frameDark} strokeWidth="1.5" />

        <rect x="28" y="20" width="144" height="104" rx="10" fill={`url(#sky-wc-${themeId})`} />

        <g clipPath="url(#win-clip-v2)">
          {themeId === "dark" && (
            <>
              <circle cx="136" cy="48" r="32" fill="url(#moon-glow)" />
              <path d="M135,34 A14,14 0 1,0 149,53 A11,11 0 1,1 135,34 Z" fill="#FFF59D" />
              <g fill="#FFFDE7" className="cf-twinkle">
                <path d="M54,36 L55.5,40 L59.5,41.5 L55.5,43 L54,47 L52.5,43 L48.5,41.5 L52.5,40 Z" />
                <circle cx="86" cy="34" r="1.6" />
              </g>
              <g fill="#FFF9C4" className="cf-twinkle-delay">
                <path d="M104,52 L105,55 L108,56 L105,57 L104,60 L103,57 L100,56 L103,55 Z" />
                <circle cx="64" cy="64" r="1.4" />
                <circle cx="154" cy="70" r="1.3" />
              </g>
              <g className="cf-shooting-star">
                <line x1="154" y1="28" x2="128" y2="40" stroke="#FFF9C4" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
                <circle cx="128" cy="40" r="2.2" fill="#FFFFFF" />
              </g>
              <path d="M24,124 Q65,92 108,108 Q144,94 176,124 Z" fill="#1D2742" opacity="0.7" />
              <path d="M24,124 Q58,102 96,114 Q138,100 176,124 Z" fill="#12182B" opacity="0.9" />
            </>
          )}
          {themeId === "light" && (
            <>
              <circle cx="138" cy="44" r="28" fill="url(#moon-glow)" />
              <circle cx="138" cy="44" r="14" fill="#FFF176" />
              <g className="cf-cloud-drift" opacity="0.92">
                <path d="M42,58 Q42,46 54,46 Q59,37 70,39 Q79,40 81,48 Q90,49 90,58 Z" fill="#FFFFFF" />
                <path d="M104,78 Q104,70 113,70 Q118,64 126,66 Q134,67 135,78 Z" fill="#FFFFFF" opacity="0.82" />
              </g>
              <path d="M24,124 Q68,94 114,110 Q148,98 176,124 Z" fill="#AED581" opacity="0.75" />
              <path d="M24,124 Q60,104 102,114 Q142,104 176,124 Z" fill="#81C784" />
            </>
          )}
          {themeId === "retro" && (
            <>
              <circle cx="100" cy="84" r="34" fill="url(#moon-glow)" />
              <circle cx="100" cy="84" r="20" fill="#FFE082" opacity="0.92" />
              <g className="cf-cloud-drift" opacity="0.72">
                <path d="M36,52 Q48,43 62,47 Q72,45 76,52 Z" fill="#FFF3E0" />
                <path d="M120,46 Q132,38 146,42 Q154,41 158,46 Z" fill="#FFF3E0" />
              </g>
              <path d="M24,124 Q68,92 110,108 Q146,94 176,124 Z" fill="#5B6E2C" opacity="0.82" />
              <path d="M24,124 Q62,106 104,116 Q142,104 176,124 Z" fill="#3E4E1F" />
            </>
          )}
          <path d="M36,24 L62,24 L36,70 Z M72,24 L82,24 L36,102 L36,86 Z" fill="#FFFFFF" opacity="0.06" />
          {rainOn && (
            <>
              {/* Soft rainy-dusk atmospheric veil */}
              <rect x="28" y="20" width="144" height="104" fill="#1E3552" opacity="0.34" />
              {/* Cozy drifting rain clouds tucked at the top of the window sky */}
              <g className="cf-cloud-drift" opacity="0.88">
                <path
                  d="M32,44 Q32,33 44,33 Q50,24 63,27 Q74,28 76,36 Q84,37 84,44 Z"
                  fill="#B0C4DE"
                />
                <path
                  d="M112,42 Q112,33 122,33 Q128,26 140,29 Q150,30 151,37 Q159,38 159,42 Z"
                  fill="#9BB2CE"
                />
              </g>
              {/* Silky diagonal raindrops falling across the glass */}
              <g stroke="#E1F5FE" strokeWidth="1.6" strokeLinecap="round" opacity="0.82" className="cf-rain-fall">
                <line x1="44" y1="36" x2="36" y2="54" />
                <line x1="72" y1="44" x2="64" y2="64" />
                <line x1="102" y1="34" x2="94" y2="52" />
                <line x1="130" y1="42" x2="122" y2="62" />
                <line x1="156" y1="38" x2="148" y2="56" />
                <line x1="56" y1="74" x2="48" y2="94" />
                <line x1="88" y1="70" x2="80" y2="90" />
                <line x1="118" y1="78" x2="110" y2="98" />
                <line x1="146" y1="72" x2="138" y2="92" />
              </g>
            </>
          )}
          {!rainOn && anyAmbientOn && (
            <g stroke="#FFF8E1" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity="0.65" className="cf-cloud-drift">
              <path d="M44,58 Q56,52 68,57 Q78,61 88,55" />
              <path d="M114,66 Q128,60 142,65 Q150,68 158,63" />
            </g>
          )}
        </g>

        <rect x="28" y="20" width="144" height="104" rx="10" fill="none" stroke={frameDark} strokeWidth="6.5" />
        <rect x="28" y="20" width="144" height="104" rx="10" fill="none" stroke={frameLight} strokeWidth="1.5" opacity="0.55" />
        <line x1="100" y1="20" x2="100" y2="124" stroke={frameDark} strokeWidth="4.2" />
        <line x1="28" y1="74" x2="172" y2="74" stroke={frameDark} strokeWidth="4.2" />

        <g className="cf-curtain-l">
          <path d="M20,14 L46,14 Q43,48 31,74 Q40,94 34,118 L18,118 Q16,66 20,14 Z" fill={`url(#curtain-l-${themeId})`} stroke={frameDark} strokeWidth="2" strokeLinejoin="round" />
          <path d="M22,74 Q28,77 33,73" fill="none" stroke="#FFE082" strokeWidth="2.6" strokeLinecap="round" />
        </g>
        <g className="cf-curtain-r">
          <path d="M180,14 L154,14 Q157,48 169,74 Q160,94 166,118 L182,118 Q184,66 180,14 Z" fill={`url(#curtain-l-${themeId})`} stroke={frameDark} strokeWidth="2" strokeLinejoin="round" />
          <path d="M178,74 Q172,77 167,73" fill="none" stroke="#FFE082" strokeWidth="2.6" strokeLinecap="round" />
        </g>

        <rect x="16" y="122" width="168" height="12" rx="5" fill={frameLight} stroke={frameDark} strokeWidth="2.6" />
        <line x1="22" y1="125" x2="178" y2="125" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.22" strokeLinecap="round" />

        <g transform="translate(136, 102)">
          <path d="M6,10 Q2,2 8,4 Q10,-2 13,4 Q18,2 14,10 Z" fill="#81C784" stroke={frameDark} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M4,10 L16,10 L14,20 L6,20 Z" fill="#E07A5F" stroke={frameDark} strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      </svg>
    );
  },

  stickyNote: (count = 0) => (
    <svg viewBox="0 0 68 74" className="w-full h-full overflow-visible drop-shadow-sm">
      <g transform="rotate(11 34 38)">
        <rect x="24" y="2" width="20" height="9" rx="1.5" fill="#B9CEB0" opacity="0.82" />
        <rect x="8" y="9" width="52" height="52" rx="2.5" fill="#F2F3BE" />
        <path
          d="M23,28 L25,21 L30,26 Q34,25 38,26 L43,21 L45,28 C47,33 45,41 34,42 C23,41 21,33 23,28 Z"
          fill="none"
          stroke="#5F8D4E"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <circle cx="30" cy="33" r="1.2" fill="#5F8D4E" />
        <circle cx="38" cy="33" r="1.2" fill="#5F8D4E" />
        <path d="M32,36 Q34,38 36,36" fill="none" stroke="#5F8D4E" strokeWidth="1.4" strokeLinecap="round" />
      </g>
      {count > 0 && (
        <g>
          <circle cx="57" cy="14" r="9.5" fill="#EF6C57" />
          <text x="57" y="18" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="700">
            {count > 9 ? "9+" : count}
          </text>
        </g>
      )}
    </svg>
  ),

  startLoop: (color = "#5C6BC0") => (
    <svg
      viewBox="0 0 160 60"
      className="w-full h-full overflow-visible pointer-events-none"
    >
      <path
        d="M10,30 Q40,5 80,5 T150,30 T80,55 T10,30 M12,28 Q40,8 80,8 T148,28 T80,52 T12,28"
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  ),

  rug: (themeId, rugSpec = null) => {
    const outer =
      rugSpec?.outer ||
      (themeId === "dark" ? "#5B4C7C" : themeId === "retro" ? "#5A7D66" : "#C5B4E3");
    const mid =
      rugSpec?.mid ||
      (themeId === "dark" ? "#736298" : themeId === "retro" ? "#6F947C" : "#DDD1F0");
    const center =
      rugSpec?.center ||
      (themeId === "dark" ? "#8372AA" : themeId === "retro" ? "#7FA48C" : "#ECE4F7");
    const stitch =
      rugSpec?.stitch ||
      (themeId === "dark" ? "#C5B6E8" : themeId === "retro" ? "#DCEEE0" : "#8E72C4");
    return (
      <svg viewBox="0 0 320 116" className="w-full h-full">
        <ellipse cx="160" cy="62" rx="146" ry="45" fill="rgba(0,0,0,0.18)" />
        <g stroke={stitch} strokeWidth="2.4" strokeLinecap="round" opacity="0.65">
          <line x1="8" y1="50" x2="18" y2="51" />
          <line x1="6" y1="58" x2="17" y2="58" />
          <line x1="9" y1="66" x2="19" y2="65" />
          <line x1="302" y1="51" x2="312" y2="50" />
          <line x1="303" y1="58" x2="314" y2="58" />
          <line x1="301" y1="65" x2="311" y2="66" />
        </g>
        <ellipse cx="160" cy="57" rx="144" ry="43" fill={outer} stroke={stitch} strokeWidth="2.4" />
        <ellipse cx="160" cy="57" rx="124" ry="35" fill={mid} stroke={stitch} strokeWidth="1.8" strokeDasharray="7 6" />
        <ellipse cx="160" cy="57" rx="94" ry="25" fill={center} opacity="0.7" />
        <g fill={stitch} opacity="0.55" transform="translate(242, 60) scale(0.72)">
          <ellipse cx="0" cy="6" rx="7" ry="5" />
          <circle cx="-7" cy="-2" r="2.5" />
          <circle cx="-2" cy="-5" r="2.5" />
          <circle cx="4" cy="-5" r="2.5" />
          <circle cx="8" cy="-1" r="2.5" />
        </g>
      </svg>
    );
  },

  plant: (stroke, rustling = false) => (
    <svg viewBox="0 0 96 116" className="w-full h-full drop-shadow-sm">
      <defs>
        <linearGradient id="pot-wc" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#CC664B" />
          <stop offset="42%" stopColor="#E98A6F" />
          <stop offset="100%" stopColor="#C45C42" />
        </linearGradient>
        <linearGradient id="leaf-wc-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9CCC65" />
          <stop offset="100%" stopColor="#43A047" />
        </linearGradient>
        <linearGradient id="leaf-wc-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A5D6A7" />
          <stop offset="100%" stopColor="#388E3C" />
        </linearGradient>
      </defs>
      <ellipse cx="48" cy="106" rx="22" ry="5" fill="rgba(0,0,0,0.2)" />
      <g className={rustling ? "cf-plant-rustle" : "cf-plant-sway"}>
        <path d="M48,68 Q26,48 16,26 Q36,30 48,58 Z" fill="url(#leaf-wc-a)" stroke="#2E4A2C" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M46,62 Q32,46 22,32" fill="none" stroke="#C8E6C9" strokeWidth="1.2" opacity="0.65" />
        <path d="M48,68 Q70,46 80,24 Q60,29 48,58 Z" fill="url(#leaf-wc-b)" stroke="#2E4A2C" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M50,62 Q64,45 74,31" fill="none" stroke="#DCEDC8" strokeWidth="1.2" opacity="0.65" />
        <path d="M48,66 Q43,36 48,12 Q57,34 48,66 Z" fill="url(#leaf-wc-a)" stroke="#2E4A2C" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M48,60 Q47,36 48,20" fill="none" stroke="#DCEDC8" strokeWidth="1.2" opacity="0.6" />
        <path d="M48,68 Q26,58 14,54 Q30,45 48,62 Z" fill="#4CAF50" stroke="#2E4A2C" strokeWidth="2" strokeLinejoin="round" />
        <path d="M48,68 Q70,58 82,54 Q66,46 48,62 Z" fill="#66BB6A" stroke="#2E4A2C" strokeWidth="2" strokeLinejoin="round" />
      </g>
      <path d="M28,68 L68,68 L61,102 Q48,108 35,102 Z" fill="url(#pot-wc)" stroke="#4E342E" strokeWidth="2.4" strokeLinejoin="round" />
      <rect x="24" y="61" width="48" height="10" rx="4.5" fill="url(#pot-wc)" stroke="#4E342E" strokeWidth="2.4" />
      <line x1="30" y1="64" x2="54" y2="64" stroke="#FFF3E0" strokeWidth="1.5" opacity="0.4" strokeLinecap="round" />
      <circle cx="41" cy="84" r="1.8" fill="#3E2723" />
      <circle cx="55" cy="84" r="1.8" fill="#3E2723" />
      <ellipse cx="36" cy="87" rx="3" ry="1.6" fill="#FFAB91" opacity="0.7" />
      <ellipse cx="60" cy="87" rx="3" ry="1.6" fill="#FFAB91" opacity="0.7" />
      <path d="M45,87 Q48,90 51,87" fill="none" stroke="#3E2723" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  ),

  shop: (stroke) => (
    <svg viewBox="0 0 104 104" className="w-full h-full drop-shadow-md">
      <defs>
        <linearGradient id="shop-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF8EC" />
          <stop offset="100%" stopColor="#F2DFC4" />
        </linearGradient>
      </defs>
      <ellipse cx="52" cy="94" rx="34" ry="5" fill="rgba(0,0,0,0.22)" />
      <rect x="18" y="44" width="68" height="48" rx="10" fill="url(#shop-body)" stroke="#4E342E" strokeWidth="2.6" />
      <rect x="26" y="52" width="52" height="25" rx="6" fill="#E0D2C3" stroke="#4E342E" strokeWidth="2" />
      <path d="M39,65 Q50,56 61,65 Q50,74 39,65 Z M60,65 L68,58 L68,72 Z" fill="#64B5F6" stroke="#37474F" strokeWidth="1.7" strokeLinejoin="round" />
      <circle cx="46" cy="64" r="1.6" fill="#1F2937" />
      <path d="M12,45 L20,22 Q52,17 84,22 L92,45 Z" fill="#EF7B5A" stroke="#4E342E" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M33,20 L29,45 L45,45 L47,19 Z" fill="#FFF8E1" />
      <path d="M57,19 L59,45 L75,45 L71,20 Z" fill="#FFF8E1" />
      <path d="M12,45 Q22,53 32,45 Q42,53 52,45 Q62,53 72,45 Q82,53 92,45" fill="none" stroke="#4E342E" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  ),

  bag: (stroke) => (
    <svg viewBox="0 0 104 104" className="w-full h-full drop-shadow-md">
      <defs>
        <linearGradient id="bag-wc" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF9EF" />
          <stop offset="100%" stopColor="#EFE0C9" />
        </linearGradient>
      </defs>
      <ellipse cx="52" cy="95" rx="30" ry="5" fill="rgba(0,0,0,0.22)" />
      <path d="M34,37 Q34,16 52,16 Q70,16 70,37" fill="none" stroke="#5D4037" strokeWidth="3.8" strokeLinecap="round" />
      <path d="M21,39 Q21,33 52,33 Q83,33 83,39 L87,83 Q87,95 52,95 Q17,95 17,83 Z" fill="url(#bag-wc)" stroke="#4E342E" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M31,55 L35,44 L43,53 L61,53 L69,44 L73,55 L73,79 Q52,86 31,79 Z" fill="#FFCC80" stroke="#4E342E" strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="39" y="67" width="6" height="10" rx="2.5" fill="#66BB6A" />
      <rect x="49" y="60" width="6" height="17" rx="2.5" fill="#42A5F5" />
      <rect x="59" y="64" width="6" height="13" rx="2.5" fill="#FF7043" />
      <circle cx="25" cy="45" r="4.2" fill="#64B5F6" stroke="#4E342E" strokeWidth="1.6" />
    </svg>
  ),

  lamp: (stroke, isLit = false, pulling = false) => (
    <svg viewBox="0 0 120 216" className="w-full h-full drop-shadow-md">
      <defs>
        <linearGradient id="lamp-cone-v2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE082" stopOpacity={isLit ? "0.48" : "0.08"} />
          <stop offset="65%" stopColor="#FFE082" stopOpacity={isLit ? "0.14" : "0"} />
          <stop offset="100%" stopColor="#FFE082" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="shade-wc" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={isLit ? "#FFF8DC" : "#E6D7B8"} />
          <stop offset="55%" stopColor={isLit ? "#FFE8A3" : "#D6C5A2"} />
          <stop offset="100%" stopColor={isLit ? "#F5CF76" : "#BFB091"} />
        </linearGradient>
        <linearGradient id="brass-pole" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8D6E63" />
          <stop offset="50%" stopColor="#E6C99C" />
          <stop offset="100%" stopColor="#795548" />
        </linearGradient>
      </defs>
      <polygon points="26,68 94,68 118,202 2,202" fill="url(#lamp-cone-v2)" />
      <ellipse cx="60" cy="197" rx="28" ry="6" fill="rgba(0,0,0,0.22)" />
      <rect x="57.5" y="68" width="5" height="124" rx="2.5" fill="url(#brass-pole)" stroke="#4E342E" strokeWidth="1.5" />
      <ellipse cx="60" cy="194" rx="25" ry="7.5" fill="url(#brass-pole)" stroke="#4E342E" strokeWidth="2.4" />
      <ellipse cx="56" cy="192" rx="12" ry="2.2" fill="#FFF8E1" opacity="0.35" />
      <g className={pulling ? "cf-chain-pull" : ""}>
        <line x1="73" y1="68" x2="73" y2="94" stroke="#5D4037" strokeWidth="1.8" />
        <circle cx="73" cy="96" r="3.6" fill="#FFD54F" stroke="#4E342E" strokeWidth="1.6" />
      </g>
      <ellipse cx="60" cy="69" rx="14" ry="5.5" fill={isLit ? "#FFF9C4" : "#D7CCC8"} />
      <path d="M24,66 L37,24 Q60,17 83,24 L96,66 Q60,75 24,66 Z" fill="url(#shade-wc)" stroke="#4E342E" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M41,23 L35,68 M53,20 L51,70 M67,20 L69,70 M79,23 L85,68" stroke="#8D6E63" strokeWidth="1.2" opacity="0.32" />
      <path d="M25,65 Q60,73 95,65" fill="none" stroke="#E6A94D" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="60" cy="18" r="4.2" fill="#E6C99C" stroke="#4E342E" strokeWidth="2" />
    </svg>
  ),

  table: (stroke, running = false, steamBoost = false) => (
    <svg viewBox="0 0 128 120" className="w-full h-full drop-shadow-sm">
      <defs>
        <linearGradient id="wood-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E6C9A8" />
          <stop offset="55%" stopColor="#CFA780" />
          <stop offset="100%" stopColor="#B0845E" />
        </linearGradient>
      </defs>
      <ellipse cx="64" cy="108" rx="40" ry="7" fill="rgba(0,0,0,0.2)" />
      {/* Table legs */}
      <path d="M36,57 L27,106 M92,57 L101,106 M64,59 L64,101" stroke="#6D4C41" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M36,57 L27,106 M92,57 L101,106" stroke="#3E2723" strokeWidth="1.6" strokeLinecap="round" />
      {/* Tabletop thickness + wood surface */}
      <ellipse cx="64" cy="51" rx="50" ry="10.5" fill="#9E7352" stroke="#3E2723" strokeWidth="2.4" />
      <ellipse cx="64" cy="48" rx="50" ry="10" fill="url(#wood-top)" stroke="#3E2723" strokeWidth="2.4" />
      <path d="M26,47 Q64,53 102,47" fill="none" stroke="#FFF3E0" strokeWidth="1.4" opacity="0.35" strokeLinecap="round" />
      {/* Soft contact shadows ON TOP of the wood tabletop */}
      <ellipse cx="38" cy="47.5" rx="19" ry="3.2" fill="rgba(62,39,35,0.22)" />
      <ellipse cx="82" cy="48" rx="11.5" ry="2.8" fill="rgba(62,39,35,0.24)" />
      {/* Books resting accurately ON the tabletop */}
      <rect x="20" y="38" width="36" height="8.5" rx="2.5" fill="#70B8B0" stroke="#3E2723" strokeWidth="2" />
      <line x1="25" y1="42.2" x2="49" y2="42.2" stroke="#E0F2F1" strokeWidth="1.2" opacity="0.7" />
      <rect x="23" y="29.5" width="31" height="8.5" rx="2.5" fill="#F29E85" stroke="#3E2723" strokeWidth="2" />
      <path d="M47,38 L47,50 L44,47.5 L41,50 L41,38 Z" fill="#EF5350" />
      {/* Steaming cat mug sitting accurately ON the tabletop */}
      <g>
        <path d="M71,29 L93,29 L91,46 Q82,50 73,46 Z" fill="#FFFDF5" stroke="#4E342E" strokeWidth="2.1" strokeLinejoin="round" />
        <ellipse cx="82" cy="29.5" rx="10.5" ry="2.4" fill="#A67652" stroke="#4E342E" strokeWidth="1.4" />
        <path d="M93,32.5 Q100,32.5 100,38 Q100,43.5 92,42.5" fill="none" stroke="#4E342E" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="79" cy="38.5" r="1.2" fill="#4E342E" />
        <circle cx="86" cy="38.5" r="1.2" fill="#4E342E" />
        <path d="M81,41 Q82.5,42.5 84,41" fill="none" stroke="#4E342E" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M78,24 Q75,18 79,12" fill="none" stroke="#FFF8E1" strokeWidth={steamBoost ? "2.4" : "1.8"} strokeLinecap="round" className="cf-steam" opacity={running || steamBoost ? "0.85" : "0.45"} />
        <path d="M86,25 Q89,18 85,11" fill="none" stroke="#FFF8E1" strokeWidth={steamBoost ? "2.4" : "1.8"} strokeLinecap="round" className="cf-steam-delay" opacity={running || steamBoost ? "0.85" : "0.45"} />
      </g>
    </svg>
  ),

  chair: (stroke, fill) => {
    const c = fill || "#8FC96E";
    return (
      <svg viewBox="0 0 230 218" className="w-full h-full drop-shadow-lg">
        <defs>
          <linearGradient id={`chair-back-${c.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id={`chair-seat-${c.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.24" />
          </linearGradient>
        </defs>
        <ellipse cx="115" cy="196" rx="78" ry="13" fill="rgba(0,0,0,0.22)" />
        <path d="M68,158 L54,193 M162,158 L176,193 M86,162 L81,189 M144,162 L149,189" stroke="#6D4C41" strokeWidth="8" strokeLinecap="round" />
        <path d="M68,158 L54,193 M162,158 L176,193" stroke="#3E2723" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M52,136 Q42,66 64,40 Q115,20 166,40 Q188,66 178,136 Z" fill={c} stroke="#3E2723" strokeWidth="3.2" strokeLinejoin="round" />
        <path d="M52,136 Q42,66 64,40 Q115,20 166,40 Q188,66 178,136 Z" fill={`url(#chair-back-${c.replace("#", "")})`} />
        <path d="M68,46 Q115,32 162,46" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.34" />
        <circle cx="94" cy="78" r="3.4" fill="#3E2723" opacity="0.26" />
        <circle cx="136" cy="78" r="3.4" fill="#3E2723" opacity="0.26" />
        <path d="M46,132 Q115,116 184,132 Q192,160 170,168 Q115,178 60,168 Q38,160 46,132 Z" fill={c} stroke="#3E2723" strokeWidth="3.2" strokeLinejoin="round" />
        <path d="M46,132 Q115,116 184,132 Q192,160 170,168 Q115,178 60,168 Q38,160 46,132 Z" fill={`url(#chair-seat-${c.replace("#", "")})`} />
        <path d="M58,150 Q115,160 172,150" fill="none" stroke="#3E2723" strokeWidth="2.4" strokeLinecap="round" opacity="0.2" />
        <path d="M35,108 Q31,90 48,90 Q64,90 62,118 L60,150 Q42,154 35,142 Z" fill={c} stroke="#3E2723" strokeWidth="3" strokeLinejoin="round" />
        <path d="M33,106 Q46,96 60,104 L57,140 Q45,146 31,138 Z" fill="#FFF3E0" stroke="#5D4037" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M36,115 Q47,111 58,116 M35,126 Q46,122 57,127" fill="none" stroke="#E59866" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
        <path d="M195,108 Q199,90 182,90 Q166,90 168,118 L170,150 Q188,154 195,142 Z" fill={c} stroke="#3E2723" strokeWidth="3" strokeLinejoin="round" />
        <path d="M195,108 Q199,90 182,90 Q166,90 168,118 L170,150 Q188,154 195,142 Z" fill={`url(#chair-seat-${c.replace("#", "")})`} />
      </svg>
    );
  },

  hat: (hatId) => {
    if (!hatId || hatId === "none") return null;
    if (hatId === "sprout") {
      return (
        <svg viewBox="0 0 80 56" className="w-full h-full drop-shadow-sm">
          <path d="M40,50 Q40,34 40,26" fill="none" stroke="#33691E" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M40,28 Q20,24 18,10 Q34,8 40,24 Z" fill="#81C784" stroke="#2E4A2C" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M40,28 Q60,22 62,8 Q46,7 40,24 Z" fill="#AED581" stroke="#2E4A2C" strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );
    }
    if (hatId === "flower") {
      return (
        <svg viewBox="0 0 80 56" className="w-full h-full drop-shadow-sm">
          <g transform="translate(40,30)">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <ellipse key={deg} cx="0" cy="-11" rx="6.5" ry="9" fill="#FFFDF5" stroke="#5D4037" strokeWidth="2" transform={`rotate(${deg})`} />
            ))}
            <circle cx="0" cy="0" r="7.5" fill="#FFD54F" stroke="#5D4037" strokeWidth="2" />
          </g>
        </svg>
      );
    }
    if (hatId === "beret") {
      return (
        <svg viewBox="0 0 90 56" className="w-full h-full drop-shadow-sm">
          <path d="M45,14 Q47,6 52,8" fill="none" stroke="#4E342E" strokeWidth="3" strokeLinecap="round" />
          <path d="M16,38 Q12,16 45,14 Q78,16 74,38 Q45,46 16,38 Z" fill="#E57373" stroke="#4E342E" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M26,22 Q45,17 62,22" fill="none" stroke="#FFCDD2" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
        </svg>
      );
    }
    if (hatId === "crown") {
      return (
        <svg viewBox="0 0 80 56" className="w-full h-full drop-shadow-sm">
          <path d="M18,44 L14,18 L30,30 L40,12 L50,30 L66,18 L62,44 Q40,49 18,44 Z" fill="#FFD54F" stroke="#5D4037" strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="40" cy="34" r="3.5" fill="#EF5350" stroke="#5D4037" strokeWidth="1.4" />
        </svg>
      );
    }
    if (hatId === "headphones") {
      return (
        <svg viewBox="0 0 110 72" className="w-full h-full drop-shadow-sm">
          <path d="M16,52 Q16,12 55,12 Q94,12 94,52" fill="none" stroke="#5C9CE6" strokeWidth="7" strokeLinecap="round" />
          <rect x="8" y="42" width="15" height="24" rx="7" fill="#FFF8E1" stroke="#37474F" strokeWidth="2.6" />
          <rect x="87" y="42" width="15" height="24" rx="7" fill="#FFF8E1" stroke="#37474F" strokeWidth="2.6" />
        </svg>
      );
    }
    return null;
  },

  cat: (stroke, fill, options = {}) => {
    const {
      catId = "",
      hatId = "none",
      mood = "idle",
      action = null,
      preview = false,
    } = options;
    const resolvedId =
      catId ||
      (fill === "#FAFAFA"
        ? "white"
        : fill === "#FFB74D"
          ? "orange"
          : fill === "#F5CBA7"
            ? "calico"
            : fill === "#90A4AE"
              ? "blue"
              : "black");

    const spriteMap = {
      black: "./cats/black.png",
      white: "./cats/white.png",
      orange: "./cats/orange.png",
      calico: "./cats/calico.png",
      blue: "./cats/blue.png",
    };
    const imgSrc = spriteMap[resolvedId] || spriteMap.white;
    const isHappy = mood === "happy";
    const isBreak = mood === "break";
    const isFocus = mood === "focus";

    const animClass = preview
      ? ""
      : isHappy
        ? "cf-pet-jelly"
        : action === "curious"
          ? "cf-cat-curious"
          : action === "stretch"
            ? "cf-cat-stretch"
            : action === "purr"
              ? "cf-cat-purr"
              : isFocus
                ? "cf-cat-focus"
                : "cf-cat-idle";

    return (
      <div className="relative w-full h-full flex items-center justify-center select-none">
        {!preview && (
          <div
            style={{
              position: "absolute",
              bottom: "2px",
              left: "50%",
              transform: "translateX(-50%)",
              width: "66%",
              height: "12px",
              borderRadius: "9999px",
              background: "rgba(0,0,0,0.2)",
              filter: "blur(5px)",
              pointerEvents: "none",
            }}
          />
        )}
        <div
          className={`relative w-full h-full flex items-center justify-center ${animClass}`}
          style={{ transformOrigin: "50% 90%" }}
        >
          <img
            src={imgSrc}
            alt={resolvedId}
            draggable={false}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              pointerEvents: "none",
              filter: isBreak ? "brightness(0.92)" : "drop-shadow(0 3px 6px rgba(0,0,0,0.18))",
            }}
          />
          {!preview && hatId && hatId !== "none" && (
            <div
              className="pointer-events-none cf-hat-bob"
              style={
                hatId === "headphones"
                  ? { position: "absolute", top: "6px", left: "50%", width: "74%", height: "44%" }
                  : { position: "absolute", top: "-10px", left: "50%", width: "44%", height: "32%" }
              }
            >
              {Artwork.hat(hatId)}
            </div>
          )}
        </div>
        {!preview && isBreak && (
          <div
            className="font-hand pointer-events-none cf-zzz"
            style={{ position: "absolute", top: "-2px", right: "2px", fontSize: "16px", color: "#FFE082" }}
          >
            Zzz
          </div>
        )}
      </div>
    );
  },
};
