(() => {
      const EMPTY_TUBES = 2;
      const PUZZLE_PRESETS = [
        { tubes: 14, capacity: 4 },
        { tubes: 12, capacity: 4 },
        { tubes: 12, capacity: 6 },
        { tubes: 10, capacity: 8 },
        { tubes: 8, capacity: 12 }
      ];
      const DEFAULT_MOVE_DURATION = 250;
      const MOVE_DURATION_MIN = 100;
      const MOVE_DURATION_MAX = 1000;
      const MOVE_DURATION_STEP = 25;
      const MOVE_DURATION_STORAGE_KEY = "ball-sort-move-duration";
      const LAYOUT_POSITION_STORAGE_KEY = "ball-sort-layout-positions";
      const POSITION_OFFSET_MIN = -20;
      const POSITION_OFFSET_MAX = 20;
      const TUBE_WIDTH_MIN_PERCENT = 50;
      const TUBE_WIDTH_MAX_PERCENT = 100;
      const POSITION_ROWS = ["top", "bottom"];
      const PRAISE_MESSAGES = [
        "天才！",
        "すごい！",
        "信じられない！",
        "ブラボー！",
        "完璧！",
        "お見事！",
        "さすが！",
        "ミラクル！"
      ];

      function loadMoveDuration() {
        try {
          const storedDuration = localStorage.getItem(MOVE_DURATION_STORAGE_KEY);
          if (storedDuration === null) return DEFAULT_MOVE_DURATION;

          const duration = Number(storedDuration);
          const isValid = Number.isInteger(duration)
            && duration >= MOVE_DURATION_MIN
            && duration <= MOVE_DURATION_MAX
            && (duration - MOVE_DURATION_MIN) % MOVE_DURATION_STEP === 0;
          if (isValid) return duration;

          console.error(`Invalid saved ball movement duration: ${storedDuration}`);
        } catch (error) {
          console.error("Could not load the saved ball movement duration.", error);
        }
        return DEFAULT_MOVE_DURATION;
      }

      function getPositionKey(tubeCount, tubeCapacity) {
        return `${tubeCount}x${tubeCapacity}`;
      }

      function loadLayoutPositions() {
        try {
          const storedPositions = localStorage.getItem(LAYOUT_POSITION_STORAGE_KEY);
          if (storedPositions === null) return {};

          const parsed = JSON.parse(storedPositions);
          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            console.error("Invalid saved display positions.");
            return {};
          }

          const positions = {};
          for (const key of Object.keys(parsed)) {
            if (!/^\d+x\d+$/.test(key)) continue;
            const savedPosition = parsed[key];
            if (!savedPosition || typeof savedPosition !== "object" || Array.isArray(savedPosition)) {
              console.error(`Invalid saved display position for ${key}.`);
              continue;
            }

            positions[key] = {};
            const widthPercent = savedPosition.width === undefined ? TUBE_WIDTH_MAX_PERCENT : savedPosition.width;
            if (Number.isInteger(widthPercent)
              && widthPercent >= TUBE_WIDTH_MIN_PERCENT
              && widthPercent <= TUBE_WIDTH_MAX_PERCENT) {
              positions[key].width = widthPercent;
            } else {
              positions[key].width = TUBE_WIDTH_MAX_PERCENT;
            }

            for (const row of POSITION_ROWS) {
              const offset = savedPosition[row];
              if (Number.isInteger(offset) && offset >= POSITION_OFFSET_MIN && offset <= POSITION_OFFSET_MAX) {
                positions[key][row] = offset;
              } else {
                positions[key][row] = 0;
              }
            }

            if (Number.isInteger(savedPosition.sidePadding) && savedPosition.sidePadding >= 0 && savedPosition.sidePadding <= 40) {
              positions[key].sidePadding = savedPosition.sidePadding;
            }
            if (Number.isInteger(savedPosition.rowGap) && savedPosition.rowGap >= 0 && savedPosition.rowGap <= 60) {
              positions[key].rowGap = savedPosition.rowGap;
            }
            if (Number.isInteger(savedPosition.height) && savedPosition.height >= 50 && savedPosition.height <= 130) {
              positions[key].height = savedPosition.height;
            }
          }
          return positions;
        } catch (error) {
          console.error("Could not load saved display positions.", error);
          return {};
        }
      }

      // 14種類の高コントラストカラーパレット
      const PALETTE = [
        { base: "#e11d48", light: "#fda4af", dark: "#881337" }, // 0: クリムゾンレッド
        { base: "#0284c7", light: "#7dd3fc", dark: "#0c4a6e" }, // 1: オーシャンブルー
        { base: "#eab308", light: "#fef08a", dark: "#713f12" }, // 2: ゴールドイエロー
        { base: "#16a34a", light: "#86efac", dark: "#14532d" }, // 3: エメラルドグリーン
        { base: "#9333ea", light: "#d8b4fe", dark: "#4c1d95" }, // 4: ロイヤルパープル
        { base: "#ea580c", light: "#fdba74", dark: "#7c2d12" }, // 5: サンセットオレンジ
        { base: "#db2777", light: "#f9a8d4", dark: "#831843" }, // 6: ローズピンク
        { base: "#0d9488", light: "#5eead4", dark: "#134e4a" }, // 7: ティールグリーン
        { base: "#4f46e5", light: "#a5b4fc", dark: "#1e1b4b" }, // 8: インディゴ
        { base: "#65a30d", light: "#bef264", dark: "#365314" }, // 9: ライムグリーン
        { base: "#0891b2", light: "#67e8f9", dark: "#164e63" }, // 10: シアン
        { base: "#b45309", light: "#fcd34d", dark: "#451a03" }, // 11: アンバーブロンズ
        { base: "#be185d", light: "#fbcfe8", dark: "#500724" }, // 12: マゼンタ
        { base: "#475569", light: "#cbd5e1", dark: "#0f172a" }  // 13: スレート
      ];

      // テーマに応じたSVGアイコンを生成
      const CHARACTER_EMOJIS = ["🦊", "🦉", "🐧", "🐱", "🐸", "🐰", "🦁", "🐢", "🐙", "🦌", "🦝", "🐻", "🦔", "🐉"];
      const CHARACTER_IMAGES = [
        "gemini-svg.svg",
        "gemini-svg (1).svg",
        "gemini-svg (2).svg",
        "gemini-svg (3).svg",
        "gemini-svg (4).svg",
        "gemini-svg (5).svg",
        "gemini-svg (6).svg",
        "gemini-svg (7).svg",
        "gemini-svg (8).svg",
        "gemini-svg (9).svg",
        "gemini-svg (10).svg",
        "gemini-svg (11).svg"
      ];
      const CHARACTER_COLORS = Array.from({ length: 14 }, (_, id) => `hsl(${Math.round(id * 360 / 14)} 82% 48%)`);

      let customBallImages = [];
      try {
        customBallImages = JSON.parse(localStorage.getItem("ball-sort-custom-images") || "[]");
      } catch (_) {
        customBallImages = [];
      }

      const ballMarkupCache = new Map();
      const characterSvgCache = new Map();

      function getBallSVG(id, theme) {
        const key = `${theme}-${id}`;
        if (ballMarkupCache.has(key)) return ballMarkupCache.get(key);
        const markup = generateBallSVG(id, theme);
        ballMarkupCache.set(key, markup);
        return markup;
      }

      function generateBallSVG(id, theme) {
        const c = PALETTE[id % PALETTE.length];
        const gradId = `g-${theme}-${id}`;
        const bgGrad = `
          <defs>
            <radialGradient id="${gradId}" cx="32%" cy="28%" r="72%">
              <stop offset="0%" stop-color="${c.light}"/>
              <stop offset="45%" stop-color="${c.base}"/>
              <stop offset="100%" stop-color="${c.dark}"/>
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="50" fill="url(#${gradId})"/>
        `;

        if (theme === "custom") {
          const image = customBallImages[id];
          if (image) {
            return `<img src="${image}" alt="ボール ${id + 1}" draggable="false">`;
          }
          return `<svg viewBox="0 0 100 100">${bgGrad}<text x="50" y="62" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="44" fill="#fff">${id + 1}</text></svg>`;
        }

        const colorMark = `
          <g>
            <circle cx="50" cy="50" r="30" fill="#0f172a" fill-opacity="0.78" stroke="#fff" stroke-width="3"/>
            <text x="50" y="62" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900"
              font-size="${id >= 9 ? 34 : 44}" fill="#fff">${id + 1}</text>
          </g>
        `;

        if (theme === "characters") {
          const characterImage = CHARACTER_IMAGES[id % CHARACTER_IMAGES.length];
          if (characterSvgCache.has(characterImage)) {
            return characterSvgCache.get(characterImage);
          }
          return `<img src="svg/${encodeURIComponent(characterImage)}" alt="キャラクター ${id + 1}" draggable="false" decoding="sync">`;
        }

        if (theme === "emoji-characters") {
          return `<svg viewBox="0 0 100 100">
            <text x="50" y="67" text-anchor="middle"
              font-family="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif"
              font-size="58">${CHARACTER_EMOJIS[id % CHARACTER_EMOJIS.length]}</text>
          </svg>`;
        }

        if (theme === "wagara") {
          const patterns = [
            // 0: 七宝（輪違い）
            `<g stroke="#fff" stroke-width="4" fill="none" opacity="0.92">
              <circle cx="50" cy="50" r="22"/><circle cx="50" cy="24" r="22"/><circle cx="50" cy="76" r="22"/>
              <circle cx="24" cy="50" r="22"/><circle cx="76" cy="50" r="22"/>
            </g>`,
            // 1: 青海波
            `<g stroke="#fff" stroke-width="3.6" fill="none" opacity="0.92">
              <path d="M12 42 A22 22 0 0 1 56 42"/><path d="M20 42 A14 14 0 0 1 48 42"/>
              <path d="M44 42 A22 22 0 0 1 88 42"/><path d="M52 42 A14 14 0 0 1 80 42"/>
              <path d="M28 66 A22 22 0 0 1 72 66"/><path d="M36 66 A14 14 0 0 1 64 66"/>
            </g>`,
            // 2: 麻の葉
            `<g stroke="#1e293b" stroke-width="3.8" fill="none" opacity="0.88">
              <polygon points="50,14 81,32 81,68 50,86 19,68 19,32"/>
              <line x1="50" y1="14" x2="50" y2="86"/><line x1="19" y1="32" x2="81" y2="68"/><line x1="81" y1="32" x2="19" y2="68"/>
            </g>`,
            // 3: 市松模様
            `<g fill="#fff" opacity="0.9">
              <rect x="22" y="22" width="18" height="18" rx="2"/><rect x="60" y="22" width="18" height="18" rx="2"/>
              <rect x="41" y="41" width="18" height="18" rx="2"/>
              <rect x="22" y="60" width="18" height="18" rx="2"/><rect x="60" y="60" width="18" height="18" rx="2"/>
            </g>`,
            // 4: 矢絣
            `<g stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.92">
              <polyline points="26,38 50,22 74,38"/><line x1="50" y1="22" x2="50" y2="78"/>
              <polyline points="26,64 50,48 74,64"/>
            </g>`,
            // 5: 亀甲花菱
            `<g stroke="#fff" stroke-width="4" fill="none" opacity="0.92">
              <polygon points="50,15 80,32.5 80,67.5 50,85 20,67.5 20,32.5"/>
              <polygon points="50,33 65,50 50,67 35,50" fill="#fff"/>
            </g>`,
            // 6: 鱗文様
            `<g fill="#fff" opacity="0.9">
              <polygon points="50,18 68,46 32,46"/>
              <polygon points="32,52 50,80 14,80"/>
              <polygon points="68,52 86,80 50,80"/>
            </g>`,
            // 7: 井桁（いげた）
            `<g stroke="#fff" stroke-width="5.5" stroke-linecap="round" opacity="0.92">
              <line x1="36" y1="20" x2="36" y2="80"/><line x1="64" y1="20" x2="64" y2="80"/>
              <line x1="20" y1="36" x2="80" y2="36"/><line x1="20" y1="64" x2="80" y2="64"/>
            </g>`,
            // 8: 十字つなぎ
            `<g stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.92">
              <line x1="50" y1="18" x2="50" y2="42"/><line x1="38" y1="30" x2="62" y2="30"/>
              <line x1="50" y1="58" x2="50" y2="82"/><line x1="38" y1="70" x2="62" y2="70"/>
              <line x1="24" y1="42" x2="24" y2="58"/><line x1="16" y1="50" x2="32" y2="50"/>
              <line x1="76" y1="42" x2="76" y2="58"/><line x1="68" y1="50" x2="84" y2="50"/>
            </g>`,
            // 9: 鹿の子絞り
            `<g fill="#1e293b" opacity="0.86">
              <rect x="28" y="28" width="16" height="16" rx="4"/><circle cx="36" cy="36" r="3.5" fill="#fff"/>
              <rect x="56" y="28" width="16" height="16" rx="4"/><circle cx="64" cy="36" r="3.5" fill="#fff"/>
              <rect x="28" y="56" width="16" height="16" rx="4"/><circle cx="36" cy="64" r="3.5" fill="#fff"/>
              <rect x="56" y="56" width="16" height="16" rx="4"/><circle cx="64" cy="64" r="3.5" fill="#fff"/>
            </g>`,
            // 10: 檜垣（ひがき）
            `<g stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.92">
              <line x1="22" y1="38" x2="50" y2="66"/><line x1="34" y1="26" x2="62" y2="54"/>
              <line x1="50" y1="66" x2="78" y2="38"/><line x1="38" y1="54" x2="66" y2="26"/>
            </g>`,
            // 11: 梅鉢
            `<g fill="#fff" opacity="0.92">
              <circle cx="50" cy="50" r="8"/>
              <circle cx="50" cy="26" r="10"/><circle cx="73" cy="43" r="10"/><circle cx="64" cy="70" r="10"/>
              <circle cx="36" cy="70" r="10"/><circle cx="27" cy="43" r="10"/>
            </g>`,
            // 12: 竜胆
            `<g stroke="#fff" stroke-width="4" fill="none" opacity="0.92">
              <polygon points="50,16 65,35 84,50 65,65 50,84 35,65 16,50 35,35"/>
              <circle cx="50" cy="50" r="12"/>
            </g>`,
            // 13: 石畳
            `<g fill="#fff" opacity="0.9">
              <path d="M18 18h28v28H18zM54 18h28v28H54zM36 54h28v28H36z"/>
              <path d="M18 54l14-14h20L38 54zM64 54l14-14H58z" fill="${c.dark}" opacity="0.55"/>
            </g>`
          ];
          return `<svg viewBox="0 0 100 100">${bgGrad}${patterns[id]}${colorMark}</svg>`;
        }

        if (theme === "celestial") {
          const celestial = [
            // 0: 太陽コロナ
            `<g stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none" opacity="0.95">
              <circle cx="50" cy="50" r="17" fill="#fff"/>
              <line x1="50" y1="14" x2="50" y2="24"/><line x1="50" y1="76" x2="50" y2="86"/>
              <line x1="14" y1="50" x2="24" y2="50"/><line x1="76" y1="50" x2="86" y2="50"/>
              <line x1="25" y1="25" x2="32" y2="32"/><line x1="68" y1="68" x2="75" y2="75"/>
              <line x1="75" y1="25" x2="68" y2="32"/><line x1="32" y1="68" x2="25" y2="75"/>
            </g>`,
            // 1: 土星（リング）
            `<g fill="none" stroke="#fff" stroke-width="4.5" opacity="0.95">
              <circle cx="50" cy="50" r="18" fill="#fff" stroke="none"/>
              <ellipse cx="50" cy="50" rx="38" ry="12" transform="rotate(-24 50 50)"/>
            </g>`,
            // 2: 地球（緯度経度）
            `<g stroke="#1e293b" stroke-width="4" fill="none" opacity="0.88">
              <circle cx="50" cy="50" r="28"/>
              <ellipse cx="50" cy="50" rx="13" ry="28"/>
              <line x1="22" y1="50" x2="78" y2="50"/>
            </g>`,
            // 3: 三日月と星
            `<g fill="#fff" opacity="0.95">
              <path d="M56 22 A28 28 0 1 0 78 66 A22 22 0 1 1 56 22 Z"/>
              <polygon points="68,26 71,34 79,34 72,39 75,47 68,42 61,47 64,39 57,34 65,34"/>
            </g>`,
            // 4: 渦巻銀河
            `<g stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none" opacity="0.95">
              <circle cx="50" cy="50" r="6" fill="#fff"/>
              <path d="M50 50 C50 32, 74 32, 74 52 C74 72, 42 78, 30 60"/>
              <path d="M50 50 C50 68, 26 68, 26 48 C26 28, 58 22, 70 40"/>
            </g>`,
            // 5: ガス惑星（縞模様）
            `<g stroke="#fff" stroke-width="4.5" stroke-linecap="round" fill="none" opacity="0.95">
              <circle cx="50" cy="50" r="28"/>
              <line x1="25" y1="40" x2="75" y2="40"/><line x1="24" y1="52" x2="76" y2="52"/><line x1="30" y1="64" x2="70" y2="64"/>
            </g>`,
            // 6: 北極星（ポラリス）
            `<g fill="#fff" opacity="0.95">
              <polygon points="50,12 57,43 88,50 57,57 50,88 43,57 12,50 43,43"/>
            </g>`,
            // 7: 彗星
            `<g fill="#fff" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.95">
              <circle cx="34" cy="64" r="12"/>
              <line x1="44" y1="50" x2="76" y2="22"/><line x1="48" y1="60" x2="80" y2="38"/><line x1="36" y1="44" x2="62" y2="20"/>
            </g>`,
            // 8: 星座（北斗七星風）
            `<g stroke="#fff" stroke-width="3.5" fill="#fff" opacity="0.95">
              <polyline points="20,44 38,38 52,46 62,64 80,62 78,44 52,46" fill="none"/>
              <circle cx="20" cy="44" r="4"/><circle cx="38" cy="38" r="4"/><circle cx="52" cy="46" r="4"/>
              <circle cx="62" cy="64" r="4"/><circle cx="80" cy="62" r="4"/><circle cx="78" cy="44" r="4"/>
            </g>`,
            // 9: ブラックホール降着円盤
            `<g fill="none" stroke="#1e293b" stroke-width="4.5" opacity="0.9">
              <circle cx="50" cy="50" r="14" fill="#1e293b"/>
              <ellipse cx="50" cy="50" rx="36" ry="11"/>
              <path d="M32 42 A18 18 0 0 1 68 42"/>
            </g>`,
            // 10: ロケット
            `<g fill="#fff" opacity="0.95">
              <path d="M50 16 C64 32, 64 56, 58 70 L42 70 C36 56, 36 32, 50 16 Z"/>
              <polygon points="38,58 26,74 42,70"/><polygon points="62,58 74,74 58,70"/>
              <circle cx="50" cy="44" r="6" fill="${c.dark}"/>
            </g>`,
            // 11: クレーター満月
            `<g fill="#fff" opacity="0.94">
              <circle cx="50" cy="50" r="28"/>
              <circle cx="40" cy="38" r="6" fill="${c.dark}" opacity="0.45"/>
              <circle cx="62" cy="48" r="8" fill="${c.dark}" opacity="0.45"/>
              <circle cx="45" cy="64" r="5" fill="${c.dark}" opacity="0.45"/>
            </g>`,
            // 12: 超新星
            `<g fill="#fff" stroke="#fff" stroke-width="3" opacity="0.95">
              <circle cx="50" cy="50" r="8"/>
              <ellipse cx="50" cy="50" rx="38" ry="12" fill="none"/>
              <ellipse cx="50" cy="50" rx="12" ry="38" fill="none"/>
            </g>`,
            // 13: 螺旋星雲
            `<g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.95">
              <circle cx="50" cy="50" r="6" fill="#fff"/>
              <path d="M50 50 C62 50, 66 60, 58 68 C48 78, 32 70, 32 58 C32 44, 46 36, 58 42"/>
              <path d="M50 50 C38 50, 34 40, 42 32 C52 22, 68 30, 68 42 C68 56, 54 64, 42 58"/>
            </g>`
          ];
          return `<svg viewBox="0 0 100 100">${bgGrad}${celestial[id]}${colorMark}</svg>`;
        }

        if (theme === "billiard") {
          const num = id + 1;
          const isStripe = num >= 9;
          const stripeBand = isStripe
            ? `<rect x="0" y="26" width="100" height="48" fill="#ffffff" opacity="0.94"/>`
            : "";
          return `
            <svg viewBox="0 0 100 100">
              ${bgGrad}
              ${stripeBand}
              <circle cx="50" cy="50" r="24" fill="#ffffff" stroke="rgba(0,0,0,0.2)" stroke-width="2"/>
              <text x="50" y="59" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="27" fill="#0f172a">${num}</text>
            </svg>
          `;
        }

        // gem（宝石カット）
        const gemShapes = [
          // 0: ラウンドブリリアント
          `<g stroke="#fff" stroke-width="3" fill="none" opacity="0.92">
            <circle cx="50" cy="50" r="30"/><polygon points="50,32 66,44 60,64 40,64 34,44"/>
            <line x1="50" y1="20" x2="50" y2="32"/><line x1="78" y1="40" x2="66" y2="44"/>
            <line x1="68" y1="74" x2="60" y2="64"/><line x1="32" y1="74" x2="40" y2="64"/><line x1="22" y1="40" x2="34" y2="44"/>
          </g>`,
          // 1: エメラルドカット
          `<g stroke="#fff" stroke-width="3.2" fill="none" opacity="0.92">
            <polygon points="34,20 66,20 76,30 76,70 66,80 34,80 24,70 24,30"/>
            <polygon points="40,32 60,32 64,36 64,64 60,68 40,68 36,64 36,36"/>
            <line x1="34" y1="20" x2="40" y2="32"/><line x1="66" y1="20" x2="60" y2="32"/>
            <line x1="76" y1="70" x2="64" y2="64"/><line x1="24" y1="70" x2="36" y2="64"/>
          </g>`,
          // 2: プリンセスカット
          `<g stroke="#1e293b" stroke-width="3.4" fill="none" opacity="0.88">
            <rect x="24" y="24" width="52" height="52" rx="4"/>
            <polygon points="50,32 68,50 50,68 32,50"/>
            <line x1="24" y1="24" x2="50" y2="32"/><line x1="76" y1="24" x2="68" y2="50"/>
            <line x1="76" y1="76" x2="50" y2="68"/><line x1="24" y1="76" x2="32" y2="50"/>
          </g>`,
          // 3: マーキーズカット
          `<g stroke="#fff" stroke-width="3.2" fill="none" opacity="0.92">
            <path d="M50 14 Q78 50 50 86 Q22 50 50 14 Z"/>
            <polygon points="50,30 62,50 50,70 38,50"/>
            <line x1="50" y1="14" x2="50" y2="30"/><line x1="50" y1="86" x2="50" y2="70"/>
          </g>`,
          // 4: トリリオンカット
          `<g stroke="#fff" stroke-width="3.2" fill="none" opacity="0.92">
            <polygon points="50,18 82,74 18,74"/>
            <polygon points="50,36 66,64 34,64"/>
            <line x1="50" y1="18" x2="50" y2="36"/><line x1="82" y1="74" x2="66" y2="64"/><line x1="18" y1="74" x2="34" y2="64"/>
          </g>`,
          // 5: ティアドロップ（ペアシェイプ）
          `<g stroke="#fff" stroke-width="3.2" fill="none" opacity="0.92">
            <path d="M50 16 C68 42, 76 54, 76 64 A26 26 0 0 1 24 64 C24 54, 32 42, 50 16 Z"/>
            <polygon points="50,36 62,58 50,74 38,58"/>
          </g>`,
          // 6: ヘキサゴンステップ
          `<g stroke="#fff" stroke-width="3.2" fill="none" opacity="0.92">
            <polygon points="50,16 79,33 79,67 50,84 21,67 21,33"/>
            <polygon points="50,32 65,41 65,59 50,68 35,59 35,41"/>
            <line x1="50" y1="16" x2="50" y2="32"/><line x1="79" y1="67" x2="65" y2="59"/><line x1="21" y1="67" x2="35" y2="59"/>
          </g>`,
          // 7: アッシャーカット
          `<g stroke="#fff" stroke-width="3.2" fill="none" opacity="0.92">
            <polygon points="32,20 68,20 80,32 80,68 68,80 32,80 20,68 20,32"/>
            <rect x="38" y="38" width="24" height="24"/>
            <line x1="20" y1="32" x2="38" y2="38"/><line x1="80" y1="32" x2="62" y2="38"/>
            <line x1="80" y1="68" x2="62" y2="62"/><line x1="20" y1="68" x2="38" y2="62"/>
          </g>`,
          // 8: クッションカット
          `<g stroke="#fff" stroke-width="3.2" fill="none" opacity="0.92">
            <rect x="22" y="22" width="56" height="56" rx="16"/>
            <rect x="35" y="35" width="30" height="30" rx="8"/>
            <line x1="27" y1="27" x2="37" y2="37"/><line x1="73" y1="27" x2="63" y2="37"/>
            <line x1="73" y1="73" x2="63" y2="63"/><line x1="27" y1="73" x2="37" y2="63"/>
          </g>`,
          // 9: バゲットカット
          `<g stroke="#1e293b" stroke-width="3.4" fill="none" opacity="0.88">
            <rect x="32" y="18" width="36" height="64" rx="2"/>
            <rect x="41" y="28" width="18" height="44"/>
            <line x1="32" y1="18" x2="41" y2="28"/><line x1="68" y1="18" x2="59" y2="28"/>
            <line x1="68" y1="82" x2="59" y2="72"/><line x1="32" y1="82" x2="41" y2="72"/>
          </g>`,
          // 10: ローゼンジュ（菱形ファセット）
          `<g stroke="#fff" stroke-width="3.2" fill="none" opacity="0.92">
            <polygon points="50,15 80,50 50,85 20,50"/>
            <polygon points="50,32 65,50 50,68 35,50"/>
            <line x1="50" y1="15" x2="50" y2="32"/><line x1="80" y1="50" x2="65" y2="50"/>
            <line x1="50" y1="85" x2="50" y2="68"/><line x1="20" y1="50" x2="35" y2="50"/>
          </g>`,
          // 11: スターファセット
          `<g stroke="#fff" stroke-width="3" fill="none" opacity="0.92">
            <circle cx="50" cy="50" r="30"/>
            <polygon points="50,22 57,41 77,41 61,53 67,72 50,60 33,72 39,53 23,41 43,41"/>
          </g>`,
          // 12: オーバルカット
          `<g stroke="#fff" stroke-width="3.2" fill="none" opacity="0.92">
            <ellipse cx="50" cy="50" rx="28" ry="36"/>
            <ellipse cx="50" cy="50" rx="15" ry="23"/>
            <line x1="50" y1="14" x2="50" y2="27"/><line x1="78" y1="50" x2="65" y2="50"/>
            <line x1="50" y1="86" x2="50" y2="73"/><line x1="22" y1="50" x2="35" y2="50"/>
          </g>`,
          // 13: オクタゴンカット
          `<g stroke="#1e293b" stroke-width="3.2" fill="none" opacity="0.88">
            <polygon points="50,16 74,26 84,50 74,74 50,84 26,74 16,50 26,26"/>
            <polygon points="50,34 60,40 66,50 60,60 50,66 40,60 34,50 40,40"/>
            <line x1="50" y1="16" x2="50" y2="34"/><line x1="84" y1="50" x2="66" y2="50"/>
            <line x1="50" y1="84" x2="50" y2="66"/><line x1="16" y1="50" x2="34" y2="50"/>
          </g>`
        ];
        return `<svg viewBox="0 0 100 100">${bgGrad}${gemShapes[id]}${colorMark}</svg>`;
      }

      // ゲーム状態
      let colorCount = 12;
      let capacity = 4;
      let randomPuzzleMode = true;
      let currentTheme = "characters";
      let tubes = [];
      let initialTubes = [];
      let history = [];
      let selectedTube = null;
      let moves = 0;
      let activeAnimations = 0;
      let isAnimating = false;
      let pendingMoveQueue = [];
      const pendingRenderTubes = new Set();
      let soundEnabled = true;
      let moveDuration = loadMoveDuration();
      let layoutPositions = loadLayoutPositions();
      let selectedPositionKey = getPositionKey(PUZZLE_PRESETS[0].tubes, PUZZLE_PRESETS[0].capacity);

      // DOM要素
      const boardEl = document.getElementById("board");
      const rowTopEl = document.getElementById("row-top");
      const rowBottomEl = document.getElementById("row-bottom");
      const moveCountEl = document.getElementById("move-count");
      const btnUndo = document.getElementById("btn-undo");
      const btnRestart = document.getElementById("btn-restart");
      const winModal = document.getElementById("win-modal");
      const praiseTitleEl = document.getElementById("praise-title");
      const finalMovesEl = document.getElementById("final-moves");
      const btnNextStage = document.getElementById("btn-next-stage");
      const soundToggleBtn = document.getElementById("sound-toggle");
      const soundIconOn = document.getElementById("sound-icon-on");
      const soundIconOff = document.getElementById("sound-icon-off");
      const settingsScreen = document.getElementById("settings-screen");
      const settingsOpenBtn = document.getElementById("settings-open");
      const settingsCloseBtn = document.getElementById("settings-close");
      const moveSpeedInput = document.getElementById("move-speed");
      const moveSpeedValue = document.getElementById("move-speed-value");
      const moveSpeedStatus = document.getElementById("move-speed-status");
      const moveSpeedResetBtn = document.getElementById("move-speed-reset");
      const positionPresetInput = document.getElementById("position-preset");
      const positionPreviewBoard = document.getElementById("position-preview-board");
      const positionPreviewTopRow = document.getElementById("position-preview-top");
      const positionPreviewBottomRow = document.getElementById("position-preview-bottom");
      const positionTubeWidthInput = document.getElementById("position-tube-width");
      const positionTubeWidthValue = document.getElementById("position-tube-width-value");
      const positionTubeHeightInput = document.getElementById("position-tube-height");
      const positionTubeHeightValue = document.getElementById("position-tube-height-value");
      const positionTopOffsetInput = document.getElementById("position-top-offset");
      const positionBottomOffsetInput = document.getElementById("position-bottom-offset");
      const positionTopOffsetValue = document.getElementById("position-top-offset-value");
      const positionBottomOffsetValue = document.getElementById("position-bottom-offset-value");
      const positionBottomControl = document.getElementById("position-bottom-control");
      const positionSidePaddingInput = document.getElementById("position-side-padding");
      const positionSidePaddingValue = document.getElementById("position-side-padding-value");
      const positionRowGapInput = document.getElementById("position-row-gap");
      const positionRowGapValue = document.getElementById("position-row-gap-value");
      const positionRowGapControl = document.getElementById("position-row-gap-control");
      const positionResetBtn = document.getElementById("position-reset");
      const positionStatus = document.getElementById("position-status");

      function updateMoveDuration(value) {
        moveDuration = Number(value);
        moveSpeedInput.value = String(moveDuration);
        moveSpeedValue.textContent = `${moveDuration} ms`;
        moveSpeedStatus.textContent = "";
      }

      function saveMoveDuration() {
        try {
          localStorage.setItem(MOVE_DURATION_STORAGE_KEY, String(moveDuration));
        } catch (error) {
          console.error("Could not save the ball movement duration.", error);
          moveSpeedStatus.textContent = "この端末に設定を保存できませんでした。";
        }
      }

      function getLayoutOffsets(key) {
        const saved = layoutPositions[key] || {};
        return {
          top: Number.isInteger(saved.top) ? saved.top : 0,
          bottom: Number.isInteger(saved.bottom) ? saved.bottom : 0,
          width: Number.isInteger(saved.width) ? saved.width : TUBE_WIDTH_MAX_PERCENT,
          height: Number.isInteger(saved.height) ? saved.height : 100,
          sidePadding: Number.isInteger(saved.sidePadding) ? saved.sidePadding : 12,
          rowGap: Number.isInteger(saved.rowGap) ? saved.rowGap : 16
        };
      }

      function saveLayoutPositions() {
        try {
          localStorage.setItem(LAYOUT_POSITION_STORAGE_KEY, JSON.stringify(layoutPositions));
          positionStatus.textContent = "";
        } catch (error) {
          console.error("Could not save the display positions.", error);
          positionStatus.textContent = "表示位置をこの端末に保存できませんでした。";
        }
      }

      function applyCurrentLayoutOffsets() {
        const key = getPositionKey(tubes.length, capacity);
        const offsets = getLayoutOffsets(key);
        const boardHeight = boardEl.clientHeight;
        rowTopEl.style.setProperty("--row-offset-y", `${Math.round(boardHeight * offsets.top / 100)}px`);
        rowBottomEl.style.setProperty("--row-offset-y", `${Math.round(boardHeight * offsets.bottom / 100)}px`);

        if (selectedTube !== null) {
          const selectedSlot = boardEl.querySelector(`.tube-slot[data-index="${selectedTube}"]`);
          const liftedBall = selectedSlot ? selectedSlot.querySelector(".ball.lifted") : null;
          if (liftedBall) positionLiftedBall(selectedSlot.querySelector(".tube-glass"), liftedBall);
        }
      }

      function renderPositionPreview() {
        const preset = PUZZLE_PRESETS.find(item => getPositionKey(item.tubes, item.capacity) === selectedPositionKey);
        if (!preset) {
          console.error(`Unknown display-position preset: ${selectedPositionKey}.`);
          return;
        }

        const colorCountForPreview = preset.tubes - EMPTY_TUBES;
        const singleRow = colorCountForPreview <= 7;
        const splitIndex = singleRow ? preset.tubes : Math.ceil(preset.tubes / 2);
        const perRow = singleRow ? preset.tubes : Math.ceil(preset.tubes / 2);
        const tubeHeight = Math.min(84, Math.max(50, preset.capacity * 4 + 10));
        const offsets = getLayoutOffsets(selectedPositionKey);

        const previewSpacingReserve = 2;
        const maxPreviewTubeWidth = Math.max(1,
          (positionPreviewBoard.clientWidth - previewSpacingReserve * (perRow - 1)) / perRow);
        const previewTubeWidth = Math.max(1, Math.floor(maxPreviewTubeWidth * offsets.width / 100));
        const ballSize = Math.max(2, Math.min(5, previewTubeWidth - 6,
          Math.floor((tubeHeight - 8) / preset.capacity)));
        positionPreviewBoard.classList.toggle("single-row", singleRow);
        positionPreviewBoard.classList.toggle("compact-rows", preset.capacity === 4 && (preset.tubes === 12 || preset.tubes === 14));
        positionPreviewBoard.style.setProperty("--preview-tube-height", `${tubeHeight}px`);
        positionPreviewBoard.style.setProperty("--preview-tube-width", `${previewTubeWidth}px`);
        positionPreviewBoard.style.setProperty("--preview-ball-size", `${ballSize}px`);
        positionPreviewTopRow.innerHTML = "";
        positionPreviewBottomRow.innerHTML = "";

        for (let index = 0; index < preset.tubes; index++) {
          const previewTube = document.createElement("span");
          previewTube.className = "position-preview-tube";

          if (index < colorCountForPreview) {
            for (let ballIndex = 0; ballIndex < preset.capacity; ballIndex++) {
              const previewBall = document.createElement("span");
              previewBall.className = "position-preview-ball";
              previewTube.appendChild(previewBall);
            }
          } else {
            previewTube.classList.add("empty");
          }

          const row = index < splitIndex ? positionPreviewTopRow : positionPreviewBottomRow;
          row.appendChild(previewTube);
        }

        const previewHeight = positionPreviewBoard.clientHeight;
        positionPreviewTopRow.style.setProperty("--row-offset-y", `${Math.round(previewHeight * offsets.top / 100)}px`);
        positionPreviewBottomRow.style.setProperty("--row-offset-y", `${Math.round(previewHeight * offsets.bottom / 100)}px`);
      }

      function parsePositionKey(key) {
        const found = PUZZLE_PRESETS.find(item => getPositionKey(item.tubes, item.capacity) === key);
        if (found) return found;
        const m = String(key).match(/^(\d+)x(\d+)$/);
        if (m) return { tubes: Number(m[1]), capacity: Number(m[2]) };
        return null;
      }

      function updatePositionEditor() {
        selectedPositionKey = positionPresetInput.value;
        const preset = parsePositionKey(selectedPositionKey);
        if (!preset) {
          console.error(`Unknown display-position preset: ${selectedPositionKey}.`);
          return;
        }

        const offsets = getLayoutOffsets(selectedPositionKey);
        const singleRow = preset.tubes - EMPTY_TUBES <= 7;
        positionTubeWidthInput.value = String(offsets.width);
        positionTubeWidthValue.textContent = `${offsets.width}%`;
        positionTubeHeightInput.value = String(offsets.height);
        positionTubeHeightValue.textContent = `${offsets.height}%`;
        positionTopOffsetInput.value = String(offsets.top);
        positionBottomOffsetInput.value = String(offsets.bottom);
        positionTopOffsetValue.textContent = `${offsets.top}%`;
        positionBottomOffsetValue.textContent = `${offsets.bottom}%`;
        positionBottomOffsetInput.disabled = singleRow;
        positionBottomControl.classList.toggle("disabled", singleRow);
        positionSidePaddingInput.value = String(offsets.sidePadding);
        positionSidePaddingValue.textContent = `${offsets.sidePadding}px`;
        positionRowGapInput.value = String(offsets.rowGap);
        positionRowGapValue.textContent = `${offsets.rowGap}px`;
        positionRowGapInput.disabled = singleRow;
        positionRowGapControl.classList.toggle("disabled", singleRow);
        positionStatus.textContent = "";
        renderPositionPreview();

        if (selectedPositionKey === getPositionKey(tubes.length, capacity)) {
          updateResponsiveMetrics();
          renderBoard();
        }
      }

      function updatePositionSetting(setting, input) {
        const value = Number(input.value);
        let min = POSITION_OFFSET_MIN;
        let max = POSITION_OFFSET_MAX;
        if (setting === "width") {
          min = TUBE_WIDTH_MIN_PERCENT;
          max = TUBE_WIDTH_MAX_PERCENT;
        } else if (setting === "height") {
          min = 50;
          max = 130;
        } else if (setting === "sidePadding") {
          min = 0;
          max = 40;
        } else if (setting === "rowGap") {
          min = 0;
          max = 60;
        }
        if (!Number.isInteger(value) || value < min || value > max) {
          console.error(`Invalid ${setting} display setting: ${input.value}.`);
          positionStatus.textContent = "表示設定の値が正しくありません。";
          return;
        }

        if (!layoutPositions[selectedPositionKey]) {
          layoutPositions[selectedPositionKey] = { top: 0, bottom: 0, width: TUBE_WIDTH_MAX_PERCENT };
        }
        layoutPositions[selectedPositionKey][setting] = value;
        updatePositionEditor();
        saveLayoutPositions();
      }

      positionPresetInput.addEventListener("change", updatePositionEditor);
      positionTubeWidthInput.addEventListener("input", () => updatePositionSetting("width", positionTubeWidthInput));
      positionTubeWidthInput.addEventListener("change", () => updatePositionSetting("width", positionTubeWidthInput));
      positionTubeHeightInput.addEventListener("input", () => updatePositionSetting("height", positionTubeHeightInput));
      positionTubeHeightInput.addEventListener("change", () => updatePositionSetting("height", positionTubeHeightInput));
      positionTopOffsetInput.addEventListener("input", () => updatePositionSetting("top", positionTopOffsetInput));
      positionBottomOffsetInput.addEventListener("input", () => updatePositionSetting("bottom", positionBottomOffsetInput));
      positionSidePaddingInput.addEventListener("input", () => updatePositionSetting("sidePadding", positionSidePaddingInput));
      positionSidePaddingInput.addEventListener("change", () => updatePositionSetting("sidePadding", positionSidePaddingInput));
      positionRowGapInput.addEventListener("input", () => updatePositionSetting("rowGap", positionRowGapInput));
      positionRowGapInput.addEventListener("change", () => updatePositionSetting("rowGap", positionRowGapInput));
      positionResetBtn.addEventListener("click", () => {
        layoutPositions[selectedPositionKey] = { top: 0, bottom: 0, width: TUBE_WIDTH_MAX_PERCENT, sidePadding: 12, rowGap: 16 };
        updatePositionEditor();
        saveLayoutPositions();
      });
      updatePositionEditor();

      updateMoveDuration(moveDuration);

      // Web Audio API 効果音エンジン
      let audioCtx = null;
      function getAudioContext() {
        if (!audioCtx) {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          if (Ctx) audioCtx = new Ctx();
        }
        if (audioCtx && audioCtx.state === "suspended") {
          audioCtx.resume().catch(() => {});
        }
        return audioCtx;
      }

      function playTone(type) {
        if (!soundEnabled) return;
        const ctx = getAudioContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (type === "select") {
          osc.type = "sine";
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.exponentialRampToValueAtTime(740, now + 0.08);
          gain.gain.setValueAtTime(0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
          osc.start(now);
          osc.stop(now + 0.09);
        } else if (type === "drop") {
          osc.type = "triangle";
          osc.frequency.setValueAtTime(640, now);
          osc.frequency.exponentialRampToValueAtTime(360, now + 0.11);
          gain.gain.setValueAtTime(0.18, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
          osc.start(now);
          osc.stop(now + 0.12);
        } else if (type === "invalid") {
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(170, now);
          osc.frequency.linearRampToValueAtTime(135, now + 0.14);
          gain.gain.setValueAtTime(0.11, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
          osc.start(now);
          osc.stop(now + 0.15);
        } else if (type === "complete") {
          const notes = [523.25, 659.25, 783.99];
          notes.forEach((freq, idx) => {
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.connect(g);
            g.connect(ctx.destination);
            o.type = "sine";
            o.frequency.setValueAtTime(freq, now + idx * 0.055);
            g.gain.setValueAtTime(0.12, now + idx * 0.055);
            g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.24);
            o.start(now + idx * 0.055);
            o.stop(now + idx * 0.055 + 0.25);
          });
        } else if (type === "win") {
          const fanfare = [523.25, 659.25, 783.99, 1046.5];
          fanfare.forEach((freq, idx) => {
            const o = ctx.createOscillator();
            const g = ctx.createGain();
            o.connect(g);
            g.connect(ctx.destination);
            o.type = "triangle";
            o.frequency.setValueAtTime(freq, now + idx * 0.09);
            g.gain.setValueAtTime(0.16, now + idx * 0.09);
            g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.42);
            o.start(now + idx * 0.09);
            o.stop(now + idx * 0.09 + 0.44);
          });
        }
      }

      function haptic(ms = 12) {
        if (navigator.vibrate) {
          try { navigator.vibrate(ms); } catch (_) {}
        }
      }

      // 連続同色カウント取得
      function getTopRunCount(tube) {
        if (!tube || tube.length === 0) return 0;
        const topColor = tube[tube.length - 1];
        let count = 1;
        for (let i = tube.length - 2; i >= 0; i--) {
          if (tube[i] === topColor) count++;
          else break;
        }
        return count;
      }

      // 1本の試験管が完成しているか
      function isTubeCompleted(tube) {
        if (tube.length !== capacity) return false;
        return tube.every(b => b === tube[0]);
      }

      // 全クリア判定
      function checkWin() {
        return tubes.every(t => t.length === 0 || isTubeCompleted(t));
      }

      // 盤面生成（解ける盤面を保証するため完成状態からシャッフル・再検証）
      function generatePuzzle(numColors, tubeCapacity = capacity) {
        const totalTubes = numColors + EMPTY_TUBES;
        let pool = [];
        for (let c = 0; c < numColors; c++) {
          for (let k = 0; k < tubeCapacity; k++) {
            pool.push(c);
          }
        }

        // フィッシャー・イェーツシャッフル（初期状態で完成済み試験管ができないよう調整）
        let valid = false;
        let result = [];
        while (!valid) {
          for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
          }
          result = [];
          for (let t = 0; t < numColors; t++) {
            result.push(pool.slice(t * tubeCapacity, (t + 1) * tubeCapacity));
          }
          for (let e = 0; e < EMPTY_TUBES; e++) {
            result.push([]);
          }
          // 最初から揃っている試験管がないことを確認
          valid = result.every(t => t.length === 0 || !isTubeCompleted(t));
        }
        return result;
      }

      // 画面サイズに応じた上下2段の試験管サイズ計算
      function updateResponsiveMetrics() {
        const totalTubes = tubes.length;
        const singleRow = colorCount <= 7;
        const perRow = singleRow ? totalTubes : Math.ceil(totalTubes / 2);
        const offsets = getLayoutOffsets(getPositionKey(totalTubes, capacity));
        boardEl.style.paddingLeft = `${offsets.sidePadding}px`;
        boardEl.style.paddingRight = `${offsets.sidePadding}px`;
        const boardRect = boardEl.getBoundingClientRect();
        const availW = Math.max(0, boardRect.width - offsets.sidePadding * 2);
        const availH = Math.max(0, (boardRect.height - 4) * offsets.height / 100);
        const compactRows = capacity === 4 && (totalTubes === 12 || totalTubes === 14);

        const minimumTubeSpacing = 5;
        const maxTubeWByWidth = Math.floor((availW - minimumTubeSpacing * (perRow - 1)) / perRow);
        const maxSlotW = Math.max(1, Math.min(68, maxTubeWByWidth));
        const widthPercent = offsets.width;
        const tubeW = Math.max(1, Math.floor(maxSlotW * widthPercent / 100));
        const maxBallSizeByW = Math.max(1, tubeW - 6);
        const ballGap = 1;

        if (singleRow) {
          let liftSpace = Math.max(Math.round(tubeW * 0.72), 20);
          let ballSize = Math.max(1, Math.min(59, maxBallSizeByW,
            Math.floor((availH - liftSpace - 12 - ballGap * (capacity - 1)) / capacity)));
          liftSpace = Math.max(Math.round(tubeW * 0.72), ballSize + 1, 20);
          const fittedBallSize = Math.max(1, Math.min(59, maxBallSizeByW,
            Math.floor((availH - liftSpace - 12 - ballGap * (capacity - 1)) / capacity)));
          const tubeH = Math.max(1, capacity * fittedBallSize + 12 + ballGap * (capacity - 1));

          boardEl.style.setProperty("--tube-w", `${tubeW}px`);
          boardEl.style.setProperty("--tube-h", `${tubeH}px`);
          boardEl.style.setProperty("--ball-size", `${fittedBallSize}px`);
          boardEl.style.setProperty("--ball-gap", `${ballGap}px`);
          boardEl.style.setProperty("--lift-space", `${liftSpace}px`);
          boardEl.style.setProperty("--row-gap", "0px");
          return;
        }

        const rowGap = offsets.rowGap;
        const rowHeight = Math.floor((availH - rowGap) / 2);
        let liftSpace = Math.max(Math.round(tubeW * 0.72), 20);
        let ballSize = Math.max(1, Math.min(59, maxBallSizeByW,
          Math.floor((rowHeight - liftSpace - 12 - ballGap * (capacity - 1)) / capacity)));
        liftSpace = Math.max(Math.round(tubeW * 0.72), ballSize + 1);
        const finalBallSize = Math.max(1, Math.min(59, maxBallSizeByW,
          Math.floor((rowHeight - liftSpace - 12 - ballGap * (capacity - 1)) / capacity)));
        const tubeH = Math.max(1, capacity * finalBallSize + 12 + ballGap * (capacity - 1));

        boardEl.style.setProperty("--tube-w", `${tubeW}px`);
        boardEl.style.setProperty("--tube-h", `${tubeH}px`);
        boardEl.style.setProperty("--ball-size", `${finalBallSize}px`);
        boardEl.style.setProperty("--ball-gap", `${ballGap}px`);
        boardEl.style.setProperty("--lift-space", `${liftSpace}px`);
        boardEl.style.setProperty("--lift-offset", `-${liftSpace}px`);
        boardEl.style.setProperty("--row-gap", `${rowGap}px`);
      }

      function positionLiftedBall(glass, ball) {
        const tubeRimTop = glass.getBoundingClientRect().top - 5;
        const ballRect = ball.getBoundingClientRect();
        const scaleOffset = ballRect.height * 0.03;
        const liftOffset = tubeRimTop - 5 - ballRect.bottom - scaleOffset;
        ball.style.setProperty("--lift-offset", `${liftOffset}px`);
        ball.classList.add("lifted");
      }

      function updateTubeSelection(previousIndex, nextIndex) {
        if (previousIndex !== null) {
          const previousSlot = boardEl.querySelector(`.tube-slot[data-index="${previousIndex}"]`);
          if (previousSlot) {
            previousSlot.classList.remove("selected");
            const previousBall = previousSlot.querySelector(".ball.lifted");
            if (previousBall) {
              previousBall.classList.remove("lifted");
              previousBall.style.removeProperty("--lift-offset");
            }
          }
        }

        if (nextIndex === null) return;
        const nextSlot = boardEl.querySelector(`.tube-slot[data-index="${nextIndex}"]`);
        if (!nextSlot) return;
        nextSlot.classList.add("selected");
        const glass = nextSlot.querySelector(".tube-glass");
        const balls = nextSlot.querySelectorAll('.ball:not([data-moving="true"])');
        if (glass && balls.length > 0) {
          positionLiftedBall(glass, balls[balls.length - 1]);
        }
      }

      function renderTubeSlot(slot, idx) {
        const tube = tubes[idx];
        slot.className = "tube-slot";
        if (selectedTube === idx) slot.classList.add("selected");
        if (isTubeCompleted(tube)) slot.classList.add("completed");
        let liftedBall = null;

        let glass = slot.querySelector(".tube-glass");
        if (!glass) {
          glass = document.createElement("div");
          glass.className = "tube-glass";
          slot.appendChild(glass);
        }
        const existingBalls = Array.from(glass.querySelectorAll(".ball"));
        const usedBalls = new Set();
        tube.forEach((colorId, ballIdx) => {
          let ball = existingBalls.find(candidate =>
            !usedBalls.has(candidate) && Number(candidate.dataset.colorId) === colorId
          );
          if (!ball) {
            ball = document.createElement("div");
            ball.className = "ball";
          }
          delete ball.dataset.moving;
          ball.style.opacity = "";
          ball.classList.remove("lifted");
          ball.style.removeProperty("--lift-offset");
          if (ball.dataset.colorId !== String(colorId) || ball.dataset.theme !== currentTheme) {
            ball.dataset.colorId = String(colorId);
            ball.dataset.theme = currentTheme;
            ball.innerHTML = getBallSVG(colorId, currentTheme);
          }
          if (selectedTube === idx && ballIdx === tube.length - 1) {
            liftedBall = ball;
          }
          glass.appendChild(ball);
          usedBalls.add(ball);
        });
        existingBalls.forEach(ball => {
          if (!usedBalls.has(ball)) ball.remove();
        });

        if (liftedBall) {
          positionLiftedBall(glass, liftedBall);
        }
      }

      function updateTubeElements(indices) {
        indices.forEach((idx) => {
          const slot = boardEl.querySelector(`.tube-slot[data-index="${idx}"]`);
          if (slot) renderTubeSlot(slot, idx);
        });
        if (moveCountEl) moveCountEl.textContent = moves;
        btnUndo.disabled = history.length === 0 || isAnimating;
      }

      // 盤面描画
      function renderBoard() {
        boardEl.classList.toggle("single-row", colorCount <= 7);
        boardEl.classList.toggle("compact-rows", capacity === 4 && (tubes.length === 12 || tubes.length === 14));
        updateResponsiveMetrics();
        applyCurrentLayoutOffsets();

        const splitIdx = colorCount <= 7 ? tubes.length : Math.ceil(tubes.length / 2);
        const existingSlots = new Map(
          Array.from(boardEl.querySelectorAll(".tube-slot"), slot => [Number(slot.dataset.index), slot])
        );

        const topFrag = document.createDocumentFragment();
        const bottomFrag = document.createDocumentFragment();

        tubes.forEach((tube, idx) => {
          let slot = existingSlots.get(idx);
          if (!slot) {
            slot = document.createElement("div");
            slot.dataset.index = idx;
          }
          renderTubeSlot(slot, idx);

          if (idx < splitIdx) {
            topFrag.appendChild(slot);
          } else {
            bottomFrag.appendChild(slot);
          }
        });

        rowTopEl.appendChild(topFrag);
        rowBottomEl.appendChild(bottomFrag);

        existingSlots.forEach((slot, index) => {
          if (index >= tubes.length) slot.remove();
        });

        if (moveCountEl) moveCountEl.textContent = moves;
        btnUndo.disabled = history.length === 0 || isAnimating;
      }

      // 移動可能か判定
      function canMove(fromIdx, toIdx) {
        if (fromIdx === toIdx) return false;
        const src = tubes[fromIdx];
        const dst = tubes[toIdx];
        if (!src || src.length === 0) return false;
        if (dst.length >= capacity) return false;
        if (dst.length === 0) return true;
        return src[src.length - 1] === dst[dst.length - 1];
      }

      // 連続ボール一括移動＆アニメーション実行
      let stopConfetti = null;

      function launchConfetti() {
        if (stopConfetti) {
          stopConfetti();
          stopConfetti = null;
        }

        const canvas = document.createElement("canvas");
        canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2000;";
        document.body.appendChild(canvas);

        const ctx = canvas.getContext("2d");
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let width = window.innerWidth;
        let height = window.innerHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);

        const colors = ["#ff7eb6", "#ffd166", "#7dd3fc", "#86efac", "#f9a8d4", "#fef08a", "#c4b5fd", "#ffffff"];
        const particles = [];

        function spawnBurst(count) {
          const originX = width * (0.1 + Math.random() * 0.8);
          const originY = height * (0.1 + Math.random() * 0.65);
          for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1.2 + Math.random() * 4.2;
            particles.push({
              x: originX,
              y: originY,
              w: 7 + Math.random() * 7,
              h: 4 + Math.random() * 5,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 1.5,
              gravity: 0.045 + Math.random() * 0.03,
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 0.16,
              sway: Math.random() * Math.PI * 2,
              swaySpeed: 0.04 + Math.random() * 0.05,
              color: colors[Math.floor(Math.random() * colors.length)]
            });
          }
        }

        spawnBurst(45);
        spawnBurst(45);

        let running = true;
        let rafId = 0;
        let lastBurstTime = performance.now();

        function frame(now) {
          if (!running) return;

          if (now - lastBurstTime > 520) {
            spawnBurst(26);
            lastBurstTime = now;
          }

          ctx.clearRect(0, 0, width, height);

          for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.sway += p.swaySpeed;
            p.vy += p.gravity;
            p.vx *= 0.99;
            p.x += p.vx + Math.sin(p.sway) * 0.7;
            p.y += p.vy;
            p.rot += p.vRot;

            if (p.y > height + 30 || p.x < -40 || p.x > width + 40) {
              particles.splice(i, 1);
              continue;
            }

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.w * 0.5, p.h * 0.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          rafId = requestAnimationFrame(frame);
        }

        rafId = requestAnimationFrame(frame);

        stopConfetti = () => {
          running = false;
          cancelAnimationFrame(rafId);
          canvas.remove();
        };
      }

      function executeMove(fromIdx, toIdx) {
        if (!canMove(fromIdx, toIdx)) {
          triggerInvalidFeedback(toIdx);
          return;
        }

        const src = tubes[fromIdx];
        const dst = tubes[toIdx];
        const runCount = getTopRunCount(src);
        const space = capacity - dst.length;
        const moveCount = Math.min(runCount, space);

        history.push({ from: fromIdx, to: toIdx, count: moveCount });

        const fromSlot = boardEl.querySelector(`.tube-slot[data-index="${fromIdx}"]`);
        const toSlot = boardEl.querySelector(`.tube-slot[data-index="${toIdx}"]`);
        const fromBalls = fromSlot ? Array.from(fromSlot.querySelectorAll('.ball:not([data-moving="true"])')) : [];
        const movingEls = fromBalls.slice(fromBalls.length - moveCount);

        const toGlass = toSlot ? toSlot.querySelector(".tube-glass") : null;
        const toGlassRect = toGlass ? toGlass.getBoundingClientRect() : null;
        const fromGlass = fromSlot ? fromSlot.querySelector(".tube-glass") : null;
        const fromGlassRect = fromGlass ? fromGlass.getBoundingClientRect() : null;
        const ballSize = parseFloat(getComputedStyle(boardEl).getPropertyValue("--ball-size")) || 36;
        const ballGap = parseFloat(getComputedStyle(boardEl).getPropertyValue("--ball-gap")) || 3;
        const animationDuration = moveDuration;
        const animationInterval = 90;

        activeAnimations++;
        isAnimating = true;
        pendingRenderTubes.add(fromIdx);
        pendingRenderTubes.add(toIdx);
        selectedTube = null;
        if (fromSlot) {
          fromSlot.classList.remove("selected");
        }

        const clones = [];
        if (toGlassRect && movingEls.length === moveCount) {
          movingEls.forEach((el, i) => {
            const wasLifted = el.classList.contains("lifted");
            const rect = el.getBoundingClientRect();
            const clone = el.cloneNode(true);
            clone.classList.remove("lifted");
            clone.classList.add("flying-ball");
            clone.style.width = `${ballSize}px`;
            clone.style.height = `${ballSize}px`;
            clone.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`;
            document.body.appendChild(clone);
            el.dataset.moving = "true";
            el.style.opacity = "0";

            const targetSlotIdx = dst.length + moveCount - 1 - i;
            const targetLeft = toGlassRect.left + (toGlassRect.width - ballSize) / 2;
            const targetTop = toGlassRect.bottom - 7 - ballSize - targetSlotIdx * (ballSize + ballGap);
            clones.push({
              clone,
              wasLifted,
              startLeft: rect.left,
              startTop: rect.top,
              targetLeft,
              targetTop
            });
          });
        }

        const movedBalls = src.splice(src.length - moveCount, moveCount);
        dst.push(...movedBalls);
        moves++;
        const isWin = checkWin();
        haptic(isWin ? 40 : 14);

        const wasCompleted = isTubeCompleted(dst);
        playTone(wasCompleted ? "complete" : "drop");

        let moveFinished = false;
        const finishMove = () => {
          if (moveFinished) return;
          moveFinished = true;
          activeAnimations = Math.max(0, activeAnimations - 1);
          isAnimating = activeAnimations > 0;
          if (!isAnimating) {
            document.querySelectorAll(".flying-ball").forEach(el => el.remove());
            updateTubeElements(pendingRenderTubes);
            pendingRenderTubes.clear();
          }

          if (isWin) {
            pendingMoveQueue = [];
            if (currentUser) {
              currentUser.level += 1;
              saveUserLevel(currentUser.id, currentUser.level);
            }
            setTimeout(() => {
              playTone("win");
              praiseTitleEl.textContent = PRAISE_MESSAGES[Math.floor(Math.random() * PRAISE_MESSAGES.length)];
              finalMovesEl.textContent = moves;
              winModal.classList.add("show");
              launchConfetti();
            }, 180);
          } else {
            processMoveQueue();
          }
        };

        if (clones.length > 0) {
          requestAnimationFrame(() => {
            const animations = [];
            clones.forEach(({ clone, wasLifted, startLeft, startTop, targetLeft, targetTop }, index) => {
              const defaultTransitTop = Math.min(
                fromGlassRect ? fromGlassRect.top : startTop,
                toGlassRect.top
              ) - ballSize - 18;
              const transitTop = wasLifted
                ? Math.min(startTop, toGlassRect.top - ballSize - 10)
                : defaultTransitTop;
              const liftDelay = (moveCount - 1 - index) * animationInterval;

              if (!clone.animate) {
                const liftDuration = wasLifted ? 0 : Math.round(animationDuration * 0.25);
                const traverseDuration = Math.round(animationDuration * (wasLifted ? 0.65 : 0.5));
                const descendDuration = animationDuration - liftDuration - traverseDuration;
                const stages = wasLifted
                  ? [
                      { delay: 0, duration: traverseDuration, transform: `translate3d(${targetLeft}px, ${transitTop}px, 0)` },
                      { delay: traverseDuration, duration: descendDuration, transform: `translate3d(${targetLeft}px, ${targetTop}px, 0)` }
                    ]
                  : [
                      { delay: 0, duration: liftDuration, transform: `translate3d(${startLeft}px, ${transitTop}px, 0)` },
                      { delay: liftDuration, duration: traverseDuration, transform: `translate3d(${targetLeft}px, ${transitTop}px, 0)` },
                      { delay: liftDuration + traverseDuration, duration: descendDuration, transform: `translate3d(${targetLeft}px, ${targetTop}px, 0)` }
                    ];
                stages.forEach(stage => {
                  setTimeout(() => {
                    clone.style.transition = `transform ${stage.duration}ms ease-in-out`;
                    clone.style.transform = stage.transform;
                  }, liftDelay + stage.delay);
                });
                return;
              }

              const keyframes = wasLifted
                ? [
                    { transform: `translate3d(${startLeft}px, ${startTop}px, 0)`, offset: 0 },
                    { transform: `translate3d(${targetLeft}px, ${transitTop}px, 0)`, offset: 0.65 },
                    { transform: `translate3d(${targetLeft}px, ${targetTop}px, 0)`, offset: 1 }
                  ]
                : [
                    { transform: `translate3d(${startLeft}px, ${startTop}px, 0)`, offset: 0 },
                    { transform: `translate3d(${startLeft}px, ${transitTop}px, 0)`, offset: 0.19 },
                    { transform: `translate3d(${targetLeft}px, ${transitTop}px, 0)`, offset: 0.68 },
                    { transform: `translate3d(${targetLeft}px, ${targetTop}px, 0)`, offset: 1 }
                  ];

              const anim = clone.animate(keyframes, {
                duration: animationDuration,
                delay: liftDelay,
                easing: "cubic-bezier(0.22, 0.75, 0.32, 1)",
                fill: "forwards"
              });
              animations.push(anim.finished);
            });

            if (animations.length > 0) {
              Promise.all(animations).then(finishMove, finishMove);
            } else {
              setTimeout(finishMove, animationDuration + 50 + (clones.length - 1) * animationInterval);
            }
          });
        } else {
          setTimeout(finishMove, 40);
        }
      }

      // 移動中にタップされた操作を順番に実行
      function processMoveQueue() {
        if (isAnimating) return;

        while (pendingMoveQueue.length > 0) {
          const nextMove = pendingMoveQueue.shift();
          if (canMove(nextMove.from, nextMove.to)) {
            executeMove(nextMove.from, nextMove.to);
            return;
          }
          triggerInvalidFeedback(nextMove.to);
        }
      }

      function triggerInvalidFeedback(idx) {
        playTone("invalid");
        haptic(25);
        const slot = boardEl.querySelector(`.tube-slot[data-index="${idx}"]`);
        if (slot) {
          slot.classList.remove("invalid-shake");
          void slot.offsetWidth;
          slot.classList.add("invalid-shake");
        }
      }

      // 試験管タップ処理
      function handleTubeTap(idx) {
        if (selectedTube === null) {
          if (tubes[idx].length === 0) {
            triggerInvalidFeedback(idx);
            return;
          }
          selectedTube = idx;
          updateTubeSelection(null, selectedTube);
          playTone("select");
          haptic(10);
          return;
        }

        if (selectedTube === idx) {
          // 同じ試験管をタップで解除
          const previousTube = selectedTube;
          selectedTube = null;
          updateTubeSelection(previousTube, selectedTube);
          playTone("drop");
          haptic(8);
          return;
        }

        if (canMove(selectedTube, idx)) {
          executeMove(selectedTube, idx);
        } else if (tubes[idx].length > 0) {
          // 置けない別の試験管をタップした場合は選択を切り替え
          const previousTube = selectedTube;
          selectedTube = idx;
          updateTubeSelection(previousTube, selectedTube);
          playTone("select");
          haptic(10);
        } else {
          triggerInvalidFeedback(idx);
        }
      }

      // 座標から試験管インデックスを取得
      function getTubeIndexAtPoint(clientX, clientY) {
        const slots = boardEl.querySelectorAll(".tube-slot");
        let closestIndex = null;
        let closestDistance = Infinity;
        for (const slot of slots) {
          const rect = slot.getBoundingClientRect();
          const padX = Math.min(12, rect.width * 0.3);
          const padTop = Math.max(64, rect.width + 24);
          const padBottom = 22;
          if (
            clientX >= rect.left - padX &&
            clientX <= rect.right + padX &&
            clientY >= rect.top - padTop &&
            clientY <= rect.bottom + padBottom
          ) {
            const centerX = rect.left + rect.width / 2;
            const distance = Math.abs(clientX - centerX);
            if (distance < closestDistance) {
              closestDistance = distance;
              closestIndex = Number(slot.dataset.index);
            }
          }
        }
        return closestIndex;
      }

      // タップで試験管を選択し、移動先をタップして移動
      boardEl.addEventListener("pointerdown", (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.preventDefault();
        const slot = e.target.closest(".tube-slot");
        const idx = slot ? Number(slot.dataset.index) : getTubeIndexAtPoint(e.clientX, e.clientY);
        if (idx !== null) handleTubeTap(idx);
      });

      // 新規ゲーム開始
      function startRandomPuzzle() {
        const preset = PUZZLE_PRESETS[Math.floor(Math.random() * PUZZLE_PRESETS.length)];
        startNewGame(preset.tubes, preset.capacity);
      }

      function startNewGame(newTotalTubes = capacity === 4 ? colorCount + EMPTY_TUBES : 14, newCapacity = capacity) {
        capacity = newCapacity;
        colorCount = newTotalTubes - EMPTY_TUBES;
        tubes = generatePuzzle(colorCount);
        initialTubes = tubes.map(t => [...t]);
        history = [];
        selectedTube = null;
        moves = 0;
        isAnimating = false;
        pendingMoveQueue = [];
        winModal.classList.remove("show");
        stopCelebrations();
        renderBoard();
        const currentPositionKey = getPositionKey(tubes.length, capacity);
        if (PUZZLE_PRESETS.some(preset => getPositionKey(preset.tubes, preset.capacity) === currentPositionKey)) {
          positionPresetInput.value = currentPositionKey;
          updatePositionEditor();
        }
      }

      // 1手戻す
      btnUndo.addEventListener("click", () => {
        if (history.length === 0 || isAnimating) return;
        updateTubeSelection(selectedTube, null);
        selectedTube = null;
        const last = history.pop();
        const moved = tubes[last.to].splice(tubes[last.to].length - last.count, last.count);
        tubes[last.from].push(...moved);
        moves = Math.max(0, moves - 1);
        playTone("drop");
        haptic(10);
        renderBoard();
      });

      // やり直し
      btnRestart.addEventListener("click", () => {
        if (isAnimating) return;
        document.querySelectorAll(".flying-ball").forEach(el => el.remove());
        tubes = initialTubes.map(t => [...t]);
        history = [];
        selectedTube = null;
        moves = 0;
        pendingMoveQueue = [];
        playTone("drop");
        haptic(15);
        renderBoard();
      });

      btnNextStage.addEventListener("click", () => {
        if (stopConfetti) {
          stopConfetti();
          stopConfetti = null;
        }
        playTone("select");
        if (currentUser) {
          startProblemByLevel(currentUser.level);
        } else if (randomPuzzleMode) {
          startRandomPuzzle();
        } else {
          startNewGame(colorCount + EMPTY_TUBES, capacity);
        }
      });

      settingsOpenBtn.addEventListener("click", () => {
        const currentPositionKey = getPositionKey(tubes.length, capacity);
        if (!Array.from(positionPresetInput.options).some(opt => opt.value === currentPositionKey)) {
          const opt = document.createElement("option");
          opt.value = currentPositionKey;
          opt.textContent = `${tubes.length}×${capacity}`;
          positionPresetInput.appendChild(opt);
        }
        positionPresetInput.value = currentPositionKey;
        settingsScreen.classList.add("open");
        settingsScreen.setAttribute("aria-hidden", "false");
        updatePositionEditor();
      });

      settingsCloseBtn.addEventListener("click", () => {
        settingsScreen.classList.remove("open");
        settingsScreen.setAttribute("aria-hidden", "true");
      });

      moveSpeedInput.addEventListener("input", () => {
        updateMoveDuration(moveSpeedInput.value);
      });

      moveSpeedInput.addEventListener("change", saveMoveDuration);

      moveSpeedResetBtn.addEventListener("click", () => {
        updateMoveDuration(DEFAULT_MOVE_DURATION);
        saveMoveDuration();
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && settingsScreen.classList.contains("open")) {
          settingsCloseBtn.click();
        }
      });

      // 試験管数・ボール数切り替え
      const colorCountBar = document.getElementById("color-count-bar");
      if (colorCountBar) colorCountBar.addEventListener("click", (e) => {
        const btn = e.target.closest(".seg-btn");
        if (!btn || isAnimating) return;

        document.querySelectorAll("#color-count-bar .seg-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        playTone("select");
        haptic(12);

        if (btn.dataset.randomPuzzle === "true") {
          randomPuzzleMode = true;
          startRandomPuzzle();
          return;
        }

        randomPuzzleMode = false;
        const nextTotalTubes = Number(btn.dataset.tubes);
        const nextCapacity = Number(btn.dataset.capacity);
        startNewGame(nextTotalTubes, nextCapacity);
      });

      // テーマ切り替え（盤面と手数は維持）
      document.getElementById("theme-bar").addEventListener("click", (e) => {
        const btn = e.target.closest(".seg-btn");
        if (!btn) return;

        if (btn.id === "custom-theme-btn") {
          document.getElementById("custom-ball-images").click();
          return;
        }

        const nextTheme = btn.dataset.theme;
        if (nextTheme === currentTheme) return;

        currentTheme = nextTheme;
        document.querySelectorAll("#theme-bar .seg-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        playTone("select");
        haptic(10);
        renderBoard();
      });

      document.getElementById("custom-ball-images").addEventListener("change", async (e) => {
        const files = Array.from(e.target.files).slice(0, 14);
        if (!files.length) return;

        const readFile = file => new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        try {
          customBallImages = await Promise.all(files.map(readFile));
          try {
            localStorage.setItem("ball-sort-custom-images", JSON.stringify(customBallImages));
          } catch (_) {}

          for (const key of Array.from(ballMarkupCache.keys())) {
            if (key.startsWith("custom-")) ballMarkupCache.delete(key);
          }
          currentTheme = "custom";
          document.querySelectorAll("#theme-bar .seg-btn").forEach(b => b.classList.remove("active"));
          document.getElementById("custom-theme-btn").classList.add("active");
          playTone("select");
          haptic(12);
          renderBoard();
        } catch (_) {
          alert("画像の読み込みに失敗しました。別の画像形式でお試しください。");
        } finally {
          e.target.value = "";
        }
      });

      // 効果音ミュート切替
      soundToggleBtn.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        soundIconOn.style.display = soundEnabled ? "block" : "none";
        soundIconOff.style.display = soundEnabled ? "none" : "block";
        if (soundEnabled) playTone("select");
      });

      // クリア演出アニメーション（自己完結Canvas）
      const confettiCanvas = document.getElementById("confetti-canvas");
      const cCtx = confettiCanvas.getContext("2d");
      const celebrationColors = ["#f472b6", "#f9a8d4", "#fda4af", "#ffffff", "#fb7185"];
      const fireworkColors = ["#38bdf8", "#fbbf24", "#f472b6", "#a78bfa", "#34d399"];
      let particles = [];
      let fireworkBursts = [];
      let confettiAnimId = null;
      let confettiActive = false;
      let confettiContinuous = false;
      let confettiEndsAt = 0;
      let petalOrigins = [];
      const PETAL_PARTICLE_LIMIT = 180;
      const PETALS_PER_FRAME = 3;

      function getPetalOrigins(tubeIndices) {
        const slots = tubeIndices
          ? tubeIndices.map(index => boardEl.querySelector(`.tube-slot[data-index="${index}"]`)).filter(Boolean)
          : Array.from(boardEl.querySelectorAll(".tube-slot.completed"));
        const origins = slots.map(slot => {
          const rect = slot.getBoundingClientRect();
          return {
            x: rect.left + rect.width / 2,
            y: rect.bottom + 2,
            spread: Math.max(rect.width * 0.55, 10)
          };
        });
        return origins.length ? origins : [{ x: confettiCanvas.width / 2, y: confettiCanvas.height, spread: 24 }];
      }

      function createPetalParticle() {
        const origin = petalOrigins[Math.floor(Math.random() * petalOrigins.length)];
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.84;
        const speed = 4.5 + Math.random() * 3;
        return {
          x: origin.x + (Math.random() - 0.5) * origin.spread,
          y: origin.y,
          w: 8 + Math.random() * 8,
          h: 12 + Math.random() * 12,
          color: celebrationColors[Math.floor(Math.random() * celebrationColors.length)],
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.2,
          isPetal: true
        };
      }

      function startConfetti() {
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
        petalOrigins = getPetalOrigins();
        particles = [];
        fireworkBursts = [];
        confettiActive = true;
        confettiContinuous = true;
        confettiEndsAt = 0;
        scheduleCelebrationFrame();
      }

      function startPetalShower(tubeIndex) {
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
        petalOrigins = getPetalOrigins([tubeIndex]);
        particles = [];
        confettiActive = true;
        confettiContinuous = false;
        confettiEndsAt = performance.now() + 5000;
        scheduleCelebrationFrame();
      }

      function startFireworks(tubeIndex) {
        if (confettiContinuous) return;

        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
        const now = performance.now();
        const origin = getPetalOrigins([tubeIndex])[0];
        const positions = [
          { x: origin.x - 16, y: origin.y },
          { x: origin.x, y: origin.y },
          { x: origin.x + 16, y: origin.y }
        ];
        fireworkBursts.push(...positions.map((position, index) => {
          const x = position.x;
          const y = position.y;
          return {
            x,
            y,
            startAt: now + index * 380,
            age: 0,
            color: fireworkColors[Math.floor(Math.random() * fireworkColors.length)],
            sparks: Array.from({ length: 48 }, () => {
              const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.1;
              const speed = 3 + Math.random() * 3;
              return {
                x,
                y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                age: 0,
                life: 65 + Math.floor(Math.random() * 21)
              };
            }),
            stars: Array.from({ length: 16 }, () => ({
              x: Math.max(8, Math.min(confettiCanvas.width - 8, x + (Math.random() - 0.5) * 150)),
              y: Math.max(8, Math.min(confettiCanvas.height - 8, y + (Math.random() - 0.5) * 120)),
              size: 2 + Math.random() * 2,
              phase: Math.random() * Math.PI * 2
            }))
          };
        }));
        startPetalShower(tubeIndex);
        scheduleCelebrationFrame();
      }

      function scheduleCelebrationFrame() {
        if (confettiAnimId === null) {
          confettiAnimId = requestAnimationFrame(drawCelebrations);
        }
      }

      function drawCelebrations(timestamp) {
        confettiAnimId = null;
        cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

        if (confettiActive && !confettiContinuous && timestamp >= confettiEndsAt) {
          confettiActive = false;
          particles = [];
        }

        if (confettiActive) {
          const newPetalCount = Math.min(PETALS_PER_FRAME, PETAL_PARTICLE_LIMIT - particles.length);
          for (let i = 0; i < newPetalCount; i++) {
            particles.push(createPetalParticle());
          }

          const activeParticles = [];
          for (const p of particles) {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.045;
            p.vx *= 0.997;
            p.rot += p.vRot;
            if (p.y > confettiCanvas.height + 30 || p.x < -30 || p.x > confettiCanvas.width + 30) continue;

            cCtx.save();
            cCtx.translate(p.x, p.y);
            cCtx.rotate(p.rot);
            cCtx.fillStyle = p.color;
            if (p.isPetal) {
              cCtx.beginPath();
              cCtx.moveTo(0, -p.h / 2);
              cCtx.quadraticCurveTo(p.w / 2, -p.h / 3, p.w / 2, p.h / 5);
              cCtx.quadraticCurveTo(0, p.h / 2, -p.w / 2, p.h / 5);
              cCtx.quadraticCurveTo(-p.w / 2, -p.h / 3, 0, -p.h / 2);
              cCtx.fill();
              cCtx.strokeStyle = "rgba(255, 255, 255, 0.55)";
              cCtx.beginPath();
              cCtx.moveTo(0, -p.h / 3);
              cCtx.lineTo(0, p.h / 3);
              cCtx.stroke();
            } else {
              cCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            }
            cCtx.restore();
            activeParticles.push(p);
          }
          particles = activeParticles;
        }

        const remainingBursts = [];
        for (const burst of fireworkBursts) {
          if (timestamp < burst.startAt) {
            remainingBursts.push(burst);
            continue;
          }

          let burstActive = false;
          if (burst.age < 18) {
            const progress = burst.age / 18;
            cCtx.save();
            cCtx.globalAlpha = 1 - progress;
            cCtx.strokeStyle = "#ffffff";
            cCtx.shadowColor = burst.color;
            cCtx.shadowBlur = 24;
            cCtx.lineWidth = 4;
            cCtx.beginPath();
            cCtx.arc(burst.x, burst.y, 6 + progress * 42, 0, Math.PI * 2);
            cCtx.stroke();
            cCtx.restore();
            burstActive = true;
          }

          for (const spark of burst.sparks) {
            if (spark.age >= spark.life) continue;

            spark.x += spark.vx;
            spark.y += spark.vy;
            spark.vx *= 0.985;
            spark.vy = spark.vy * 0.985 + 0.035;
            spark.age++;
            burstActive = true;

            cCtx.save();
            cCtx.globalAlpha = 1 - spark.age / spark.life;
            cCtx.strokeStyle = burst.color;
            cCtx.shadowColor = burst.color;
            cCtx.shadowBlur = 18;
            cCtx.lineWidth = 3;
            cCtx.beginPath();
            cCtx.moveTo(spark.x - spark.vx * 2.5, spark.y - spark.vy * 2.5);
            cCtx.lineTo(spark.x, spark.y);
            cCtx.stroke();
            cCtx.restore();
          }

          if (burst.age < 90) {
            for (const star of burst.stars) {
              const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(burst.age * 0.28 + star.phase));
              const fade = 1 - burst.age / 90;
              const size = star.size * twinkle;
              cCtx.save();
              cCtx.globalAlpha = twinkle * fade;
              cCtx.fillStyle = "#ffffff";
              cCtx.shadowColor = "#fef3c7";
              cCtx.shadowBlur = 10;
              cCtx.beginPath();
              cCtx.moveTo(star.x, star.y - size * 2);
              cCtx.lineTo(star.x + size * 0.45, star.y - size * 0.45);
              cCtx.lineTo(star.x + size * 2, star.y);
              cCtx.lineTo(star.x + size * 0.45, star.y + size * 0.45);
              cCtx.lineTo(star.x, star.y + size * 2);
              cCtx.lineTo(star.x - size * 0.45, star.y + size * 0.45);
              cCtx.lineTo(star.x - size * 2, star.y);
              cCtx.lineTo(star.x - size * 0.45, star.y - size * 0.45);
              cCtx.closePath();
              cCtx.fill();
              cCtx.restore();
            }
            burstActive = true;
          }

          if (burstActive) burst.age++;
          if (burstActive) remainingBursts.push(burst);
        }

        fireworkBursts = remainingBursts;
        if (confettiActive || fireworkBursts.length > 0) {
          scheduleCelebrationFrame();
        } else {
          cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        }
      }

      function stopCelebrations() {
        cancelAnimationFrame(confettiAnimId);
        confettiAnimId = null;
        confettiActive = false;
        confettiContinuous = false;
        confettiEndsAt = 0;
        particles = [];
        fireworkBursts = [];
        cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }

      let resizeRenderFrame = null;
      function scheduleBoardResize() {
        if (resizeRenderFrame !== null) cancelAnimationFrame(resizeRenderFrame);
        resizeRenderFrame = requestAnimationFrame(() => {
          resizeRenderFrame = null;
          renderBoard();
          renderPositionPreview();
        });
      }

      window.addEventListener("resize", () => {
        scheduleBoardResize();
      });
      if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", () => {
          scheduleBoardResize();
        });
      }

      // --- Google スプレッドシート連携（ユーザー認証 & 問題取得） ---
      const SPREADSHEET_ID = "13TVa9oGLGVw_kXOFxmTzXumuTyQAbMIC33T1PO1IvEA";
      const GAS_WEBAPP_URL = "https://script.google.com/macros/s/AKfycbyLX5YjDiyJqjEe0bx8IwEP5cRjydsg7e9eNBh1dL8Bm7mbDvWHrm_C0jynHdaou6XMuA/exec";

      function saveUserLevel(userId, newLevel) {
        if (!GAS_WEBAPP_URL) return;
        const url = `${GAS_WEBAPP_URL}?id=${encodeURIComponent(userId)}&level=${encodeURIComponent(newLevel)}&t=${Date.now()}`;
        const img = new Image();
        img.src = url;
      }
      const loginModal = document.getElementById("login-modal");
      const loginUserSelect = document.getElementById("login-user");
      const loginPassInput = document.getElementById("login-pass");
      const loginErrorEl = document.getElementById("login-error");
      const btnLogin = document.getElementById("btn-login");

      let sheetUsers = [];
      let sheetProblems = [];
      let currentUser = null;

      async function fetchSheetData(sheetName) {
        const base = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:json`;
        const url = sheetName ? `${base}&sheet=${encodeURIComponent(sheetName)}` : base;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        const match = text.match(/google\.visualization\.Query\.setResponse\(([\s\S]*)\);?/);
        if (!match) throw new Error("Invalid sheet response");
        const json = JSON.parse(match[1]);
        const rawCols = json.table.cols || [];
        const rawRows = json.table.rows || [];
        let cols = rawCols.map(c => (c.label || "").trim());
        let dataStartIdx = 0;

        if (cols.every(c => c === "") && rawRows.length > 0) {
          cols = (rawRows[0].c || []).map(cell => (cell && cell.v !== null && cell.v !== undefined ? String(cell.v).trim() : ""));
          dataStartIdx = 1;
        }

        const rows = rawRows.slice(dataStartIdx).map(r => {
          const obj = {};
          (r.c || []).forEach((cell, idx) => {
            const key = cols[idx] || `col${idx}`;
            obj[key] = cell ? (cell.v !== null && cell.v !== undefined ? cell.v : "") : "";
          });
          return obj;
        });
        return rows;
      }

      function parseProblemContent(row) {
        const rawContent = String(row["問題内容"] ?? "").trim();
        const parsed = JSON.parse(rawContent);
        const tubesData = Array.isArray(parsed) ? parsed : parsed.tubes;
        let cap = !Array.isArray(parsed) && parsed.capacity ? Number(parsed.capacity) : 0;
        if (!cap && row["種類"]) {
          const m = String(row["種類"]).match(/(\d+)\s*[x×*]\s*(\d+)/i);
          if (m) {
            const a = Number(m[1]);
            const b = Number(m[2]);
            cap = tubesData.length === a ? b : a;
          }
        }
        if (!cap) {
          cap = Math.max(4, ...tubesData.map(t => t.length));
        }
        return { tubes: tubesData, capacity: cap };
      }

      async function loadSpreadsheetData() {
        try {
          const [usersRows, problemsRows] = await Promise.all([
            fetchSheetData(),
            fetchSheetData("問題")
          ]);
          sheetUsers = usersRows.filter(u => String(u.ID || "").trim() !== "");
          sheetProblems = problemsRows.filter(p => p["問題番号"] !== "" && p["問題内容"]);

          // スプレッドシートの「種類」列にある構成をプルダウンに追加
          sheetProblems.forEach(p => {
            const m = String(p["種類"] || "").match(/(\d+)\s*[x×*]\s*(\d+)/i);
            if (!m) return;
            const key = `${Number(m[1])}x${Number(m[2])}`;
            if (!Array.from(positionPresetInput.options).some(opt => opt.value === key)) {
              const opt = document.createElement("option");
              opt.value = key;
              opt.textContent = `${Number(m[1])}×${Number(m[2])}`;
              positionPresetInput.appendChild(opt);
            }
          });

          loginUserSelect.innerHTML = "";
          if (sheetUsers.length === 0) {
            loginUserSelect.innerHTML = '<option value="">ユーザーが見つかりません</option>';
            return;
          }
          sheetUsers.forEach((u, idx) => {
            const opt = document.createElement("option");
            opt.value = String(idx);
            opt.textContent = String(u.ID);
            loginUserSelect.appendChild(opt);
          });
        } catch (err) {
          console.error(err);
          loginUserSelect.innerHTML = '<option value="">読み込み失敗</option>';
          loginErrorEl.textContent = `読み込み失敗: ${err && err.message ? err.message : err}`;
        }
      }

      function startProblemByLevel(level) {
        const target = sheetProblems.find(p => Number(p["問題番号"]) === Number(level));
        if (!target) {
          startRandomPuzzle();
          return false;
        }
        const { tubes: t, capacity: c } = parseProblemContent(target);
        capacity = c;
        const uniqueColors = new Set(t.flat());
        colorCount = Math.max(uniqueColors.size, t.length - EMPTY_TUBES);
        tubes = t.map(tube => [...tube]);
        initialTubes = tubes.map(tube => [...tube]);
        history = [];
        selectedTube = null;
        moves = 0;
        pendingMoveQueue = [];
        activeAnimations = 0;
        isAnimating = false;
        pendingRenderTubes.clear();
        winModal.classList.remove("show");
        const levelDisplayEl = document.getElementById("level-display");
        if (levelDisplayEl) levelDisplayEl.textContent = level;
        renderBoard();
        return true;
      }

      btnLogin.addEventListener("click", () => {
        loginErrorEl.textContent = "";
        const idx = loginUserSelect.value;
        if (idx === "" || !sheetUsers[Number(idx)]) {
          loginErrorEl.textContent = "ユーザーを選択してください";
          return;
        }
        const user = sheetUsers[Number(idx)];
        const inputPass = loginPassInput.value.trim();
        const actualPass = String(user.Pass ?? "").replace(/\.0$/, "");
        if (inputPass !== actualPass) {
          loginErrorEl.textContent = "パスワードが違います";
          return;
        }
        currentUser = {
          id: String(user.ID),
          level: Number(user.Level) || 1
        };
        loginModal.classList.remove("show");
        startProblemByLevel(currentUser.level);
      });

      loginPassInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") btnLogin.click();
      });

      const btnHint = document.getElementById("btn-hint");
      const hintModal = document.getElementById("hint-modal");
      const hintTextEl = document.getElementById("hint-text");
      const btnCloseHint = document.getElementById("btn-close-hint");

      if (btnHint && hintModal && hintTextEl && btnCloseHint) {
        btnHint.addEventListener("click", () => {
          playTone("select");
          const step = history.length + 1;
          const modalTitleEl = hintModal.querySelector(".modal-title");
          if (modalTitleEl) {
            modalTitleEl.textContent = step <= 4 ? `${step}手目のヒント` : "ヒント";
          }

          let hintText = "この問題にはヒントがありません。";
          if (step > 4) {
            hintText = "ヒントは初手から4手目までです。";
          } else if (currentUser) {
            const target = sheetProblems.find(p => Number(p["問題番号"]) === Number(currentUser.level));
            if (target) {
              const colHint = target[`ヒント${step}`] ?? target[`hint${step}`];
              if (colHint !== undefined && String(colHint).trim() !== "") {
                hintText = String(colHint).trim();
              } else {
                const rawHint = String(target["ヒント"] ?? target["hint"] ?? "").trim();
                if (rawHint !== "") {
                  const parts = rawHint.split(/\r?\n|[、,\/／]+/).map(s => s.trim()).filter(Boolean);
                  hintText = parts[step - 1] || (step === 1 ? rawHint : `${step}手目のヒントはありません。`);
                }
              }
            }
          }
          hintTextEl.textContent = hintText;
          hintModal.classList.add("show");
        });

        btnCloseHint.addEventListener("click", () => {
          hintModal.classList.remove("show");
        });
        hintModal.addEventListener("click", (e) => {
          if (e.target === hintModal) hintModal.classList.remove("show");
        });
      }

      function preloadCharacterImages() {
        Promise.all(CHARACTER_IMAGES.map(async (file) => {
          try {
            const res = await fetch(`svg/${encodeURIComponent(file)}`);
            if (!res.ok) return;
            const svgText = await res.text();
            if (svgText.includes("<svg")) {
              characterSvgCache.set(file, svgText);
            }
          } catch (_) {}
        })).then(() => {
          ballMarkupCache.clear();
        });
      }

      // 初期起動
      preloadCharacterImages();
      startRandomPuzzle();
      loadSpreadsheetData();
    })();
