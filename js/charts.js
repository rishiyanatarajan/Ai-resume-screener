const Charts = {
  gauge(score, label = "out of 100") {
    const C = 2 * Math.PI * 70;
    return `<svg viewBox="0 0 180 180" width="190" role="img" aria-label="Score ${score}">
      <defs><linearGradient id="gg"><stop style="stop-color:var(--a)"/><stop offset="1" style="stop-color:var(--b)"/></linearGradient></defs>
      <circle cx="90" cy="90" r="70" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="15"/>
      <circle cx="90" cy="90" r="70" fill="none" stroke="url(#gg)" stroke-width="15" stroke-linecap="round" stroke-dasharray="${C * score / 100} ${C}" transform="rotate(-90 90 90)">
        <animate attributeName="stroke-dasharray" from="0 ${C}" to="${C * score / 100} ${C}" dur="1.2s"/></circle>
      <text x="90" y="95" text-anchor="middle" font-size="42" font-weight="900" fill="currentColor">${score}</text>
      <text x="90" y="118" text-anchor="middle" font-size="12" fill="currentColor" opacity=".6">${label}</text></svg>`;
  },
  radar(skills) {
    const cats = Object.keys(SKILLS), n = cats.length;
    const pt = (i, r) => { const a = i / n * 2 * Math.PI - Math.PI / 2; return [180 + Math.cos(a) * r, 150 + Math.sin(a) * r]; };
    const poly = f => cats.map((_, i) => pt(i, f(i)).join(",")).join(" ");
    const rings = [28, 56, 84, 112].map(r => `<polygon points="${poly(() => r)}" fill="none" stroke="rgba(255,255,255,.14)"/>`).join("");
    const labels = cats.map((c, i) => { const [x, y] = pt(i, 132); return `<text x="${x}" y="${y}" font-size="11" text-anchor="middle" fill="currentColor">${c.replace("&", "&amp;")}</text>`; }).join("");
    const data = poly(i => 8 + Math.min(1, (skills[cats[i]]?.length || 0) / 6) * 104);
    return `<svg viewBox="0 0 360 300" width="100%">${rings}<polygon points="${data}" style="fill:var(--a);stroke:var(--b)" fill-opacity=".45" stroke-width="2.5"/>${labels}</svg>`;
  }
};
