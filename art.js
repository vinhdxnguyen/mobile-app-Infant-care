// Hình minh họa món ăn vẽ bằng SVG (tự vẽ, không dùng ảnh ngoài).
const Art = (function () {
  "use strict";

  // Pha màu a và b theo tỉ lệ t
  function mix(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
    const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
    const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }
  // Số giả ngẫu nhiên ổn định theo chuỗi (để hình không đổi mỗi lần vẽ)
  function seeded(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
  }

  // Bát bột / cháo với topping
  function bowl(key, base, toppings, opts) {
    opts = opts || {};
    const rnd = seeded(key);
    const surface = base;
    let dots = "";
    const n = opts.chunky ? 26 : 16;
    for (let i = 0; i < n; i++) {
      const c = toppings[i % toppings.length];
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 0.92;
      const x = 100 + Math.cos(a) * 62 * rr, y = 78 + Math.sin(a) * 17 * rr;
      const s = opts.chunky ? 3 + rnd() * 3.5 : 2 + rnd() * 2.2;
      dots += opts.chunky
        ? `<rect x="${(x - s).toFixed(1)}" y="${(y - s * 0.6).toFixed(1)}" width="${(s * 2).toFixed(1)}" height="${(s * 1.2).toFixed(1)}" rx="1.5" fill="${c}"/>`
        : `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${s.toFixed(1)}" ry="${(s * 0.6).toFixed(1)}" fill="${c}" opacity=".9"/>`;
    }
    if (opts.grains) {
      for (let i = 0; i < 22; i++) {
        const ang = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 0.9;
        const x = 100 + Math.cos(ang) * 62 * rr, y = 79 + Math.sin(ang) * 16 * rr;
        dots = `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="2.6" ry="1.3" fill="#ffffff" opacity=".75" transform="rotate(${(rnd() * 180).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>` + dots;
      }
    }
    let swirl = opts.chunky ? "" : `<path d="M78 76 q22 -9 44 0 q-20 7 -38 2" fill="none" stroke="${mix(surface, "#ffffff", 0.45)}" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
    return `<svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
<ellipse cx="100" cy="128" rx="78" ry="8" fill="#000" opacity=".07"/>
<path d="M24 78 Q30 128 100 128 Q170 128 176 78 Z" fill="#ffffff" stroke="#e2dad0" stroke-width="2"/>
<path d="M40 104 Q100 116 160 104" fill="none" stroke="#9ec5e8" stroke-width="3" opacity=".8"/>
<ellipse cx="100" cy="78" rx="76" ry="22" fill="#fbf8f3" stroke="#e2dad0" stroke-width="2"/>
<ellipse cx="100" cy="79" rx="68" ry="18" fill="${surface}"/>
${swirl}${dots}
<g transform="rotate(-28 150 50)"><rect x="128" y="14" width="10" height="66" rx="5" fill="#c9a77c"/><ellipse cx="133" cy="84" rx="11" ry="15" fill="#d6b88f"/></g>
</svg>`;
  }

  // Đĩa thức ăn cầm tay
  function plate(key, color, shape) {
    const rnd = seeded(key);
    const dark = mix(color, "#000000", 0.18), light = mix(color, "#ffffff", 0.35);
    let items = "";
    if (shape === "que") {
      for (let i = 0; i < 4; i++) {
        const x = 52 + i * 26 + (rnd() - 0.5) * 6, y = 50 + (rnd() - 0.5) * 10, ang = -18 + rnd() * 36;
        items += `<g transform="rotate(${ang.toFixed(1)} ${x + 7} ${y + 26})"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="15" height="54" rx="6" fill="${color}" stroke="${dark}" stroke-width="1.5"/><rect x="${(x + 3).toFixed(1)}" y="${(y + 5).toFixed(1)}" width="4" height="30" rx="2" fill="${light}" opacity=".7"/></g>`;
      }
    } else if (shape === "bong") {
      for (let i = 0; i < 3; i++) {
        const x = 62 + i * 38, y = 46 + (rnd() - 0.5) * 8;
        items += `<rect x="${x - 5}" y="${y + 18}" width="10" height="36" rx="4" fill="#9cc46a"/>`;
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          items += `<circle cx="${(x + Math.cos(a) * 10).toFixed(1)}" cy="${(y + 10 + Math.sin(a) * 8).toFixed(1)}" r="9" fill="${color}" stroke="${dark}" stroke-width="1"/>`;
        }
        items += `<circle cx="${x}" cy="${y + 10}" r="9" fill="${mix(color, "#ffffff", 0.15)}"/>`;
      }
    } else if (shape === "soi") {
      for (let i = 0; i < 7; i++) {
        const x = 46 + i * 16 + rnd() * 6, y = 44 + rnd() * 14;
        items += `<path d="M${x} ${y} q${(4 + rnd() * 6).toFixed(1)} 22 ${(-2 + rnd() * 4).toFixed(1)} 46" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round"/><path d="M${x} ${y} q${(4 + rnd() * 6).toFixed(1)} 22 ${(-2 + rnd() * 4).toFixed(1)} 46" fill="none" stroke="${light}" stroke-width="2" stroke-linecap="round" opacity=".6"/>`;
      }
    } else if (shape === "tui") {
      items += `<rect x="92" y="78" width="16" height="40" rx="7" fill="#9ec5e8" stroke="#6f9cc4" stroke-width="1.5"/><ellipse cx="100" cy="76" rx="30" ry="9" fill="#bcd8ef" stroke="#6f9cc4" stroke-width="1.5"/>`;
      items += `<path d="M76 74 Q100 14 124 74 Z" fill="${color}" opacity=".85" stroke="#d8d2c8" stroke-width="1.5"/>`;
      for (let i = 0; i < 5; i++) items += `<path d="M${80 + i * 10} 72 Q${100} ${20 + i * 2} ${120 - i * 10} 72" fill="none" stroke="#ffffff" stroke-width="1" opacity=".7"/>`;
    } else if (shape === "chen") {
      items += `<path d="M62 60 Q66 104 100 104 Q134 104 138 60 Z" fill="#ffffff" stroke="#e2dad0" stroke-width="2"/><ellipse cx="100" cy="60" rx="38" ry="10" fill="${mix(color, "#d9c7ae", 0.35)}" stroke="#e2dad0" stroke-width="2"/><ellipse cx="92" cy="58" rx="14" ry="3.5" fill="#ffffff" opacity=".6"/>`;
    } else { // miếng
      for (let i = 0; i < 7; i++) {
        const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 42;
        const x = 100 + Math.cos(a) * r * 1.3, y = 76 + Math.sin(a) * r * 0.5, s = 9 + rnd() * 6;
        items += `<rect x="${(x - s).toFixed(1)}" y="${(y - s * 0.7).toFixed(1)}" width="${(s * 2).toFixed(1)}" height="${(s * 1.4).toFixed(1)}" rx="4" fill="${color}" stroke="${dark}" stroke-width="1.2" transform="rotate(${(rnd() * 40 - 20).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
      }
    }
    return `<svg viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">
<ellipse cx="100" cy="124" rx="84" ry="9" fill="#000" opacity=".07"/>
<ellipse cx="100" cy="80" rx="90" ry="42" fill="#ffffff" stroke="#e2dad0" stroke-width="2"/>
<ellipse cx="100" cy="80" rx="72" ry="31" fill="none" stroke="#f1ebe3" stroke-width="2"/>
${items}
</svg>`;
  }

  return { bowl, plate, mix };
})();
