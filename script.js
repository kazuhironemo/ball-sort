(() => {
      const CAPACITY = 4;
      const EMPTY_TUBES = 2;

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

      // テーマ別SVGデザイン生成（12種完全対応）
      let characterIcons = null;

      function getBallSVG(id, theme) {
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
        const colorMark = `
          <g>
            <circle cx="50" cy="50" r="30" fill="#0f172a" fill-opacity="0.78" stroke="#fff" stroke-width="3"/>
            <text x="50" y="62" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900"
              font-size="${id >= 9 ? 34 : 44}" fill="#fff">${id + 1}</text>
          </g>
        `;

        if (theme === "characters") {
          if (!characterIcons) {
            characterIcons = [
              `<g stroke="#7c2d12" stroke-width="5" stroke-linejoin="round">
                <path d="m19 39 8-27 20 18Q61 24 76 31l9-15 0 38q-8 31-35 31Q22 79 19 39Z" fill="#fb7a24"/>
                <path d="m28 37 2-15 13 12m29 2 8-12-2 17" fill="#fff0d6"/>
                <path d="m27 56 18-7 5 9 6-9 18 7-19 21H44Z" fill="#fff7ed"/>
                <circle cx="38" cy="48" r="3" fill="#1f2937"/><circle cx="63" cy="48" r="3" fill="#1f2937"/>
                <path d="m46 61 4-3 4 3-4 4Z" fill="#7c2d12"/>
              </g>`,
              `<g stroke="#312e81" stroke-width="5" stroke-linejoin="round">
                <path d="m24 37 2-22 16 13Q50 24 58 28l16-13 2 23v32H24Z" fill="#8b7cf6"/>
                <circle cx="39" cy="48" r="13" fill="#fff"/><circle cx="61" cy="48" r="13" fill="#fff"/>
                <circle cx="40" cy="48" r="5" fill="#1e293b"/><circle cx="60" cy="48" r="5" fill="#1e293b"/>
                <path d="m43 66 7-8 7 8-7 7Z" fill="#fbbf24"/>
                <path d="m27 74 9-8m37 8-9-8" stroke="#c4b5fd" stroke-width="7"/>
              </g>`,
              `<g stroke="#0f172a" stroke-width="5" stroke-linejoin="round">
                <path d="M50 13q28 0 30 34v18q-30 30-60 0V47q2-34 30-34Z" fill="#1f2937"/>
                <path d="M31 49q19-14 38 0v27q-19 16-38 0Z" fill="#f8fafc"/>
                <path d="M23 48Q9 41 16 68l14 7m47-27q14-7 7 20l-14 7" fill="#334155"/>
                <circle cx="40" cy="40" r="3" fill="#fff"/><circle cx="60" cy="40" r="3" fill="#fff"/>
                <path d="m43 51 7-6 7 6-7 7Z" fill="#fb923c"/>
                <path d="m35 84-5 6m35-6 5 6" stroke="#fb923c" stroke-width="7"/>
              </g>`,
              `<g stroke="#7e22ce" stroke-width="5" stroke-linejoin="round">
                <path d="m22 40 6-26 21 18 22-18 7 28v25H22Z" fill="#c084fc"/>
                <path d="M28 47q22-18 44 0v18q-22 16-44 0Z" fill="#f5d0fe"/>
                <path d="M31 49h13m12 0h13" stroke="#1f2937" stroke-width="6"/>
                <path d="M29 64 12 58m18 13-18 3m59-10 17-6M71 71l18 3" fill="none" stroke="#fff" stroke-width="4"/>
                <path d="m45 62 5-4 5 4-5 5Z" fill="#ec4899"/>
              </g>`,
              `<g stroke="#166534" stroke-width="5" stroke-linejoin="round">
                <path d="M22 39Q16 15 37 23l13 13 13-13q21-8 15 16v26H22Z" fill="#4ade80"/>
                <circle cx="36" cy="34" r="12" fill="#86efac"/><circle cx="64" cy="34" r="12" fill="#86efac"/>
                <circle cx="37" cy="34" r="5" fill="#14532d"/><circle cx="63" cy="34" r="5" fill="#14532d"/>
                <path d="M29 58q21 19 42 0" fill="none" stroke="#14532d" stroke-width="6"/>
                <path d="M16 79q34-20 68 0l-11 8H27Z" fill="#a3e635"/>
                <path d="M50 78q10-10 21-4" fill="none" stroke="#fff" stroke-width="3"/>
              </g>`,
              `<g stroke="#be185d" stroke-width="5" stroke-linejoin="round">
                <path d="M36 49Q17 36 25 9q20 3 24 33 4-30 26-33 8 27-11 40v18H36Z" fill="#f9a8d4"/>
                <ellipse cx="50" cy="60" rx="24" ry="22" fill="#fff1f7"/>
                <circle cx="41" cy="57" r="3" fill="#1f2937"/><circle cx="59" cy="57" r="3" fill="#1f2937"/>
                <path d="m43 69 7-5 7 5-7 6Z" fill="#ec4899"/>
                <path d="m50 79 18 8-10-13" fill="#fb923c"/>
              </g>`,
              `<g stroke="#78350f" stroke-width="5" stroke-linejoin="round">
                <path d="m50 10 9 12 16-4-3 15 16 9-11 13 3 17-17-1-13 16-13-16-17 1 3-17-11-13 16-9-3-15 16 4Z" fill="#f59e0b"/>
                <ellipse cx="50" cy="54" rx="20" ry="23" fill="#fde68a"/>
                <circle cx="42" cy="49" r="3" fill="#422006"/><circle cx="58" cy="49" r="3" fill="#422006"/>
                <path d="M42 64q8 8 16 0" fill="none" stroke="#422006"/>
                <path d="M30 33q-8 7-8 16m48-16q8 7 8 16" fill="none" stroke="#fcd34d" stroke-width="7"/>
              </g>`,
              `<g stroke="#115e59" stroke-width="5" stroke-linejoin="round">
                <path d="m19 51 10-19h42l10 19-10 30H29Z" fill="#14b8a6"/>
                <path d="m31 43 19-12 19 12v24L50 79 31 67Z" fill="#0f766e"/>
                <path d="m50 36 13 8v16l-13 8-13-8V44Z" fill="#99f6e4"/>
                <circle cx="82" cy="56" r="13" fill="#5eead4"/>
                <circle cx="86" cy="52" r="2.5" fill="#134e4a"/>
                <path d="m30 76-5 8m44-8 5 8" stroke="#2dd4bf" stroke-width="8"/>
              </g>`,
              `<g stroke="#7e22ce" stroke-width="5" stroke-linejoin="round">
                <path d="M20 62q-12 17 3 21 13 3 12-13m-2 11q-3 16 12 15 12-1 8-16m5 1q8 18 20 9 11-9-2-19m8-5q17 11 21-3 4-13-15-14" fill="none" stroke="#e879f9" stroke-width="9"/>
                <path d="M23 50Q24 22 50 22t27 28q-1 21-27 22T23 50Z" fill="#c026d3"/>
                <circle cx="40" cy="48" r="3" fill="#fff"/><circle cx="60" cy="48" r="3" fill="#fff"/>
                <path d="M42 59q8 7 16 0" fill="none" stroke="#fff"/>
                <circle cx="33" cy="69" r="3" fill="#f5d0fe"/><circle cx="67" cy="69" r="3" fill="#f5d0fe"/>
              </g>`,
              `<g stroke="#854d0e" stroke-width="5" stroke-linejoin="round">
                <path d="M34 35 21 27 25 14l14 12 11-9 11 9 14-12 4 13-13 8" fill="none" stroke="#a16207" stroke-width="7"/>
                <path d="m23 48-13-6 10 22m57-16 13-6-10 22" fill="#fcd34d"/>
                <path d="M31 39q19-16 38 0v29Q50 88 31 68Z" fill="#d6a86e"/>
                <ellipse cx="50" cy="62" rx="13" ry="17" fill="#fef3c7"/>
                <circle cx="43" cy="49" r="3" fill="#292524"/><circle cx="57" cy="49" r="3" fill="#292524"/>
                <path d="M46 63h8m-4 0v5" stroke="#78350f"/>
                <circle cx="39" cy="58" r="2" fill="#f59e0b"/><circle cx="61" cy="58" r="2" fill="#f59e0b"/>
              </g>`,
              `<g stroke="#334155" stroke-width="5" stroke-linejoin="round">
                <path d="M26 47Q11 36 7 57q-2 14 14 17l8-8" fill="none" stroke="#64748b" stroke-width="12"/>
                <path d="M11 56q8 5 1 12m4-18q8 5 1 12" fill="none" stroke="#e2e8f0" stroke-width="5"/>
                <circle cx="39" cy="35" r="11" fill="#64748b"/><circle cx="63" cy="35" r="11" fill="#64748b"/>
                <path d="M22 58q0-30 29-30t27 30q-2 26-28 29-26-3-28-29Z" fill="#94a3b8"/>
                <path d="M24 49q27-18 52 0v12q-26-13-52 0Z" fill="#111827"/>
                <circle cx="41" cy="53" r="3" fill="#fff"/><circle cx="59" cy="53" r="3" fill="#fff"/>
                <path d="m45 70 5-4 5 4-5 5Z" fill="#fca5a5"/>
              </g>`,
              `<g stroke="#78350f" stroke-width="5" stroke-linejoin="round">
                <circle cx="31" cy="28" r="12" fill="#b45309"/><circle cx="66" cy="28" r="12" fill="#b45309"/>
                <path d="M24 54q0-29 26-29t26 29q0 27-26 31-26-4-26-31Z" fill="#d97706"/>
                <ellipse cx="50" cy="64" rx="17" ry="13" fill="#fef3c7"/>
                <circle cx="41" cy="49" r="3" fill="#292524"/><circle cx="59" cy="49" r="3" fill="#292524"/>
                <ellipse cx="50" cy="61" rx="5" ry="4" fill="#292524"/>
                <path d="M44 70q6 6 12 0" fill="none"/>
                <path d="m69 74 10 4-8 8-10-5Z" fill="#fbbf24"/>
              </g>`,
              `<g stroke="#713f12" stroke-width="5" stroke-linejoin="round">
                <path d="m18 66 4-29 11 17 4-35 13 28 10-32 8 34 14-19-3 39Q61 89 40 81Z" fill="#92400e"/>
                <path d="M39 54q18-10 32 2l-1 19-26 3-13-11Z" fill="#fcd34d"/>
                <circle cx="59" cy="60" r="3" fill="#292524"/>
                <path d="m69 66 15 3-11 8-8-2" fill="#fff7ed"/>
                <circle cx="53" cy="72" r="2" fill="#78350f"/>
              </g>`,
              `<g stroke="#164e63" stroke-width="5" stroke-linejoin="round">
                <path d="m24 57-13-16 4 27m61-11 13-16-4 27" fill="#38bdf8"/>
                <path d="m26 50 5-19 11 10 8-27 10 27 12-11 4 21q-4 20-25 20T26 50Z" fill="#0ea5e9"/>
                <path d="m40 34-1-18 12 11m9 7 2-18-13 11" fill="#bae6fd"/>
                <circle cx="42" cy="48" r="3" fill="#0f172a"/><circle cx="58" cy="48" r="3" fill="#0f172a"/>
                <path d="m44 60 6-5 6 5-6 5Z" fill="#fbbf24"/>
                <path d="M50 66q17 8 9 20-10 8-18-2" fill="none" stroke="#7dd3fc" stroke-width="7"/>
              </g>`
            ];
          }
          return `<svg viewBox="0 0 100 100">${bgGrad}${characterIcons[id]}</svg>`;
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
      let colorCount = 10;
      let currentTheme = "wagara";
      let tubes = [];
      let initialTubes = [];
      let history = [];
      let selectedTube = null;
      let moves = 0;
      let isAnimating = false;
      let soundEnabled = true;

      // DOM要素
      const boardEl = document.getElementById("board");
      const rowTopEl = document.getElementById("row-top");
      const rowBottomEl = document.getElementById("row-bottom");
      const moveCountEl = document.getElementById("move-count");
      const btnUndo = document.getElementById("btn-undo");
      const btnRestart = document.getElementById("btn-restart");
      const btnNew = document.getElementById("btn-new");
      const winModal = document.getElementById("win-modal");
      const finalMovesEl = document.getElementById("final-moves");
      const btnNextStage = document.getElementById("btn-next-stage");
      const soundToggleBtn = document.getElementById("sound-toggle");
      const soundIconOn = document.getElementById("sound-icon-on");
      const soundIconOff = document.getElementById("sound-icon-off");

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
        if (tube.length !== CAPACITY) return false;
        return tube.every(b => b === tube[0]);
      }

      // 全クリア判定
      function checkWin() {
        return tubes.every(t => t.length === 0 || isTubeCompleted(t));
      }

      // 盤面生成（解ける盤面を保証するため完成状態からシャッフル・再検証）
      function generatePuzzle(numColors) {
        const totalTubes = numColors + EMPTY_TUBES;
        let pool = [];
        for (let c = 0; c < numColors; c++) {
          for (let k = 0; k < CAPACITY; k++) {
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
            result.push(pool.slice(t * CAPACITY, (t + 1) * CAPACITY));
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
        const perRow = Math.ceil(totalTubes / 2); // 10色->6, 12色->7, 14色->8
        const boardRect = boardEl.getBoundingClientRect();
        const availW = Math.max(0, boardRect.width - 12);
        const availH = Math.max(0, boardRect.height - 26);

        const gap = perRow >= 8 ? 4 : perRow === 7 ? 5 : perRow === 6 ? 7 : 9;
        const maxTubeWByWidth = Math.floor((availW - gap * (perRow - 1)) / perRow);
        const tubeW = Math.max(1, Math.min(54, maxTubeWByWidth));

        const liftSpace = Math.min(Math.round(tubeW * 0.72), Math.floor(availH / 6));
        const rowAvailH = Math.floor(availH / 2) - liftSpace;
        const idealTubeH = Math.round(tubeW * 3.65);
        const tubeH = Math.max(1, Math.min(205, rowAvailH, idealTubeH));

        const ballGap = 3;
        const ballSizeByW = Math.max(1, tubeW - 10);
        const ballSizeByH = Math.floor((tubeH - 14 - ballGap * (CAPACITY - 1)) / CAPACITY);
        const ballSize = Math.max(1, Math.min(ballSizeByW, ballSizeByH));

        boardEl.style.setProperty("--tube-gap", `${gap}px`);
        boardEl.style.setProperty("--tube-w", `${tubeW}px`);
        boardEl.style.setProperty("--tube-h", `${tubeH}px`);
        boardEl.style.setProperty("--ball-size", `${ballSize}px`);
        boardEl.style.setProperty("--ball-gap", `${ballGap}px`);
        boardEl.style.setProperty("--lift-space", `${liftSpace}px`);
        boardEl.style.setProperty("--lift-offset", `-${liftSpace - 4}px`);
      }

      // 盤面描画
      function renderBoard() {
        updateResponsiveMetrics();
        rowTopEl.innerHTML = "";
        rowBottomEl.innerHTML = "";

        const splitIdx = Math.ceil(tubes.length / 2);

        tubes.forEach((tube, idx) => {
          const slot = document.createElement("div");
          slot.className = "tube-slot";
          slot.dataset.index = idx;

          if (selectedTube === idx) slot.classList.add("selected");
          if (isTubeCompleted(tube)) slot.classList.add("completed");

          const glass = document.createElement("div");
          glass.className = "tube-glass";

          const runCount = selectedTube === idx ? getTopRunCount(tube) : 0;
          const liftStartIdx = tube.length - runCount;

          tube.forEach((colorId, ballIdx) => {
            const ball = document.createElement("div");
            ball.className = "ball";
            if (selectedTube === idx && ballIdx >= liftStartIdx) {
              ball.classList.add("lifted");
            }
            ball.innerHTML = getBallSVG(colorId, currentTheme);
            glass.appendChild(ball);
          });

          slot.appendChild(glass);
          if (idx < splitIdx) {
            rowTopEl.appendChild(slot);
          } else {
            rowBottomEl.appendChild(slot);
          }
        });

        moveCountEl.textContent = moves;
        btnUndo.disabled = history.length === 0 || isAnimating;
      }

      // 移動可能か判定
      function canMove(fromIdx, toIdx) {
        if (fromIdx === toIdx) return false;
        const src = tubes[fromIdx];
        const dst = tubes[toIdx];
        if (!src || src.length === 0) return false;
        if (dst.length >= CAPACITY) return false;
        if (dst.length === 0) return true;
        return src[src.length - 1] === dst[dst.length - 1];
      }

      // 連続ボール一括移動＆アニメーション実行
      function executeMove(fromIdx, toIdx) {
        if (!canMove(fromIdx, toIdx)) {
          triggerInvalidFeedback(toIdx);
          return;
        }

        const src = tubes[fromIdx];
        const dst = tubes[toIdx];
        const runCount = getTopRunCount(src);
        const space = CAPACITY - dst.length;
        const moveCount = Math.min(runCount, space);

        // 履歴保存（1手戻す用）
        history.push({ from: fromIdx, to: toIdx, count: moveCount });

        const fromSlot = boardEl.querySelector(`.tube-slot[data-index="${fromIdx}"]`);
        const toSlot = boardEl.querySelector(`.tube-slot[data-index="${toIdx}"]`);
        const fromBalls = fromSlot ? Array.from(fromSlot.querySelectorAll(".ball")) : [];
        const movingEls = fromBalls.slice(fromBalls.length - moveCount);

        const toGlass = toSlot ? toSlot.querySelector(".tube-glass") : null;
        const toGlassRect = toGlass ? toGlass.getBoundingClientRect() : null;
        const ballSize = parseFloat(getComputedStyle(boardEl).getPropertyValue("--ball-size")) || 36;
        const ballGap = parseFloat(getComputedStyle(boardEl).getPropertyValue("--ball-gap")) || 3;

        isAnimating = true;
        selectedTube = null;
        // アニメーション用クローン生成
        const clones = [];
        if (toGlassRect && movingEls.length === moveCount) {
          movingEls.forEach((el, i) => {
            const rect = el.getBoundingClientRect();
            const clone = el.cloneNode(true);
            clone.classList.remove("lifted");
            clone.classList.add("flying-ball");
            clone.style.width = `${rect.width}px`;
            clone.style.height = `${rect.height}px`;
            clone.style.left = `${rect.left}px`;
            clone.style.top = `${rect.top}px`;
            document.body.appendChild(clone);
            el.style.visibility = "hidden";

            const targetSlotIdx = dst.length + i;
            const targetLeft = toGlassRect.left + (toGlassRect.width - ballSize) / 2;
            const targetTop = toGlassRect.bottom - 7 - ballSize - targetSlotIdx * (ballSize + ballGap);
            clones.push({ clone, targetLeft, targetTop });
          });

          requestAnimationFrame(() => {
            clones.forEach(({ clone, targetLeft, targetTop }) => {
              const startLeft = parseFloat(clone.style.left);
              const startTop = parseFloat(clone.style.top);
              clone.style.transform = `translate3d(${targetLeft - startLeft}px, ${targetTop - startTop}px, 0)`;
            });
          });
        }

        // データ更新
        const movedBalls = src.splice(src.length - moveCount, moveCount);
        dst.push(...movedBalls);
        moves++;
        haptic(14);

        const wasCompleted = isTubeCompleted(dst);
        playTone(wasCompleted ? "complete" : "drop");

        setTimeout(() => {
          clones.forEach(({ clone }) => clone.remove());
          isAnimating = false;
          renderBoard();

          if (checkWin()) {
            setTimeout(() => {
              playTone("win");
              haptic(40);
              finalMovesEl.textContent = moves;
              winModal.classList.add("show");
              startConfetti();
            }, 180);
          }
        }, clones.length > 0 ? 150 : 40);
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
        if (isAnimating) return;
        getAudioContext();

        if (selectedTube === null) {
          if (tubes[idx].length === 0) {
            triggerInvalidFeedback(idx);
            return;
          }
          selectedTube = idx;
          playTone("select");
          haptic(10);
          renderBoard();
          return;
        }

        if (selectedTube === idx) {
          // 同じ試験管をタップで解除
          selectedTube = null;
          playTone("drop");
          haptic(8);
          renderBoard();
          return;
        }

        if (canMove(selectedTube, idx)) {
          executeMove(selectedTube, idx);
        } else if (tubes[idx].length > 0) {
          // 置けない別の試験管をタップした場合は選択を切り替え
          selectedTube = idx;
          playTone("select");
          haptic(10);
          renderBoard();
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
          const padY = 22;
          if (
            clientX >= rect.left - padX &&
            clientX <= rect.right + padX &&
            clientY >= rect.top - padY &&
            clientY <= rect.bottom + padY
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
        if (isAnimating || !e.isPrimary || e.button !== 0) return;
        const idx = getTubeIndexAtPoint(e.clientX, e.clientY);
        if (idx !== null) handleTubeTap(idx);
      });

      // 新規ゲーム開始
      function startNewGame(newColorCount = colorCount) {
        colorCount = newColorCount;
        tubes = generatePuzzle(colorCount);
        initialTubes = tubes.map(t => [...t]);
        history = [];
        selectedTube = null;
        moves = 0;
        isAnimating = false;
        winModal.classList.remove("show");
        stopConfetti();
        renderBoard();
      }

      // 1手戻す
      btnUndo.addEventListener("click", () => {
        if (history.length === 0 || isAnimating) return;
        const last = history.pop();
        const moved = tubes[last.to].splice(tubes[last.to].length - last.count, last.count);
        tubes[last.from].push(...moved);
        selectedTube = null;
        moves = Math.max(0, moves - 1);
        playTone("drop");
        haptic(10);
        renderBoard();
      });

      // やり直し
      btnRestart.addEventListener("click", () => {
        if (isAnimating) return;
        tubes = initialTubes.map(t => [...t]);
        history = [];
        selectedTube = null;
        moves = 0;
        playTone("drop");
        haptic(15);
        renderBoard();
      });

      // 新しい問題
      btnNew.addEventListener("click", () => {
        if (isAnimating) return;
        playTone("select");
        haptic(15);
        startNewGame(colorCount);
      });

      btnNextStage.addEventListener("click", () => {
        playTone("select");
        startNewGame(colorCount);
      });

      // 色数切り替え
      document.getElementById("color-count-bar").addEventListener("click", (e) => {
        const btn = e.target.closest(".seg-btn");
        if (!btn || isAnimating) return;
        const nextColors = Number(btn.dataset.colors);
        if (nextColors === colorCount) return;

        document.querySelectorAll("#color-count-bar .seg-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        playTone("select");
        haptic(12);
        startNewGame(nextColors);
      });

      // テーマ切り替え（盤面と手数は維持）
      document.getElementById("theme-bar").addEventListener("click", (e) => {
        const btn = e.target.closest(".seg-btn");
        if (!btn) return;
        const nextTheme = btn.dataset.theme;
        if (nextTheme === currentTheme) return;

        currentTheme = nextTheme;
        document.querySelectorAll("#theme-bar .seg-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        playTone("select");
        haptic(10);
        renderBoard();
      });

      // 効果音ミュート切替
      soundToggleBtn.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        soundIconOn.style.display = soundEnabled ? "block" : "none";
        soundIconOff.style.display = soundEnabled ? "none" : "block";
        if (soundEnabled) playTone("select");
      });

      // 紙吹雪アニメーション（自己完結Canvas）
      const confettiCanvas = document.getElementById("confetti-canvas");
      const cCtx = confettiCanvas.getContext("2d");
      let particles = [];
      let confettiAnimId = null;

      function startConfetti() {
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
        const colors = ["#38bdf8", "#34d399", "#fbbf24", "#f472b6", "#a78bfa", "#fb7185"];
        particles = Array.from({ length: 85 }, () => ({
          x: Math.random() * confettiCanvas.width,
          y: -20 - Math.random() * confettiCanvas.height * 0.5,
          w: 6 + Math.random() * 6,
          h: 10 + Math.random() * 8,
          color: colors[Math.floor(Math.random() * colors.length)],
          vx: (Math.random() - 0.5) * 3,
          vy: 2.5 + Math.random() * 4,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.16
        }));

        function loop() {
          cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
          let alive = false;
          for (const p of particles) {
            p.x += p.vx;
            p.y += p.vy;
            p.rot += p.vRot;
            if (p.y < confettiCanvas.height + 30) alive = true;

            cCtx.save();
            cCtx.translate(p.x, p.y);
            cCtx.rotate(p.rot);
            cCtx.fillStyle = p.color;
            cCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            cCtx.restore();
          }
          if (alive) {
            confettiAnimId = requestAnimationFrame(loop);
          }
        }
        cancelAnimationFrame(confettiAnimId);
        confettiAnimId = requestAnimationFrame(loop);
      }

      function stopConfetti() {
        cancelAnimationFrame(confettiAnimId);
        cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }

      window.addEventListener("resize", () => {
        renderBoard();
      });
      if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", () => {
          renderBoard();
        });
      }

      // 初期起動
      startNewGame(10);
    })();
