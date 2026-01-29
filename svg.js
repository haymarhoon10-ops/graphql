import { formatKB } from "./utils.js";
function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function drawAuditChart(up, down) {
  const svg = document.getElementById("auditChart");
  svg.innerHTML = "";

  const total = up + down || 1;
  const upRatio = up / total;

  const ratio = down === 0 ? up : up / down;
  const rounded = Number(ratio.toFixed(1));

  const cx = 130;
  const cy = 150;   
  const radius = 100;
  const stroke = 18;
  const glowStroke = 26;
  const circumference = 2 * Math.PI * radius;

  const upLength = circumference * upRatio;
  const downLength = circumference - upLength;

  svg.setAttribute("viewBox", "0 0 520 360");

  svg.innerHTML = `
    <defs>
      <linearGradient id="givenGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="100%" stop-color="#22d3ee"/>
      </linearGradient>

      <linearGradient id="recvGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fb7185"/>
        <stop offset="100%" stop-color="#f43f5e"/>
      </linearGradient>

      <filter id="softGlow">
        <feGaussianBlur stdDeviation="9" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>

    <!-- halo -->
    <circle 
      cx="${cx}" 
      cy="${cy}" 
      r="${radius + 10}" 
      fill="none"
      stroke="rgba(85,214,255,0.14)"
      stroke-width="${glowStroke}"
    />

    <!-- base ring -->
    <circle 
      cx="${cx}" 
      cy="${cy}" 
      r="${radius}" 
      fill="none"
      stroke="rgba(255,255,255,0.06)"
      stroke-width="${stroke}"
    />

    <!-- GIVEN -->
    <circle
      cx="${cx}"
      cy="${cy}"
      r="${radius}"
      fill="none"
      stroke="url(#givenGrad)"
      stroke-width="${stroke}"
      stroke-dasharray="${upLength} ${circumference - upLength}"
      transform="rotate(-90 ${cx} ${cy})"
      stroke-linecap="round"
      filter="url(#softGlow)"
    />

    <!-- RECEIVED -->
    <circle
      cx="${cx}"
      cy="${cy}"
      r="${radius}"
      fill="none"
      stroke="url(#recvGrad)"
      stroke-width="${stroke}"
      stroke-dasharray="${downLength} ${circumference - downLength}"
      stroke-dashoffset="${-upLength}"
      transform="rotate(-90 ${cx} ${cy})"
      stroke-linecap="round"
    />

    <text x="${cx}" y="${cy + 4}" text-anchor="middle"
      fill="#fda4af" font-size="68" font-weight="900">
      ${rounded}
    </text>

    <text x="${cx}" y="${cy + 42}" text-anchor="middle"
      fill="#94a3b8" font-size="15" letter-spacing="0.8">
      audit ratio
    </text>

    <g transform="translate(320, 100)">
      <circle cx="0" cy="0" r="12" fill="#22d3ee"/>
      <text x="24" y="8" fill="#c7f9ff" font-size="20" font-weight="800">
        GIVEN
      </text>
      <text x="24" y="40" fill="#7dd3fc" font-size="18">
        ${formatKB(up)}
      </text>
    </g>

    <g transform="translate(320, 195)">
      <circle cx="0" cy="0" r="12" fill="#f43f5e"/>
      <text x="24" y="8" fill="#ffd1d9" font-size="20" font-weight="800">
        RECEIVED
      </text>
      <text x="24" y="40" fill="#fda4af" font-size="18">
        ${formatKB(down)}
      </text>
    </g>
  `;
}




export function drawPassFailChart(pass, fail) {
  const svg = document.getElementById("passFailChart");
  svg.innerHTML = "";

  const total = pass + fail || 1;
  const passPct = pass / total;
  const failPct = 1 - passPct;

  svg.setAttribute("viewBox", "0 0 560 220");

  const x = 60;
  const y = 108;
  const w = 440;
  const h = 26;
  const r = 13;

  const passW = Math.max(0, w * passPct);
  const failW = Math.max(0, w - passW);

  const passPercentText = Math.round(passPct * 100) + "%";
  const failPercentText = Math.round(failPct * 100) + "%";

  const minCap = 12;
  let passDraw = passW;
  let failDraw = failW;

  if (pass > 0 && passDraw < minCap) {
    passDraw = minCap;
    failDraw = w - passDraw;
  }
  if (fail > 0 && failDraw < minCap) {
    failDraw = minCap;
    passDraw = w - failDraw;
  }

  const failX = x + passDraw;

  svg.innerHTML = `
    <defs>
      <linearGradient id="passFill" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#22c55e"/>
        <stop offset="100%" stop-color="#4ade80"/>
      </linearGradient>

      <linearGradient id="failFill" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#fb7185"/>
        <stop offset="100%" stop-color="#f43f5e"/>
      </linearGradient>

      <filter id="softGlow" x="-40%" y="-80%" width="180%" height="260%">
        <feGaussianBlur stdDeviation="7" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>

      <filter id="microGlow" x="-60%" y="-120%" width="220%" height="340%">
        <feGaussianBlur stdDeviation="4" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>

    <!-- labels -->
    <text x="${x}" y="72" fill="#eaf2ff" font-size="18" font-weight="800">PASS</text>
    <text x="${x}" y="96" fill="#86efac" font-size="24" font-weight="950">${pass}</text>

    <text x="${x + w}" y="72" text-anchor="end" fill="#eaf2ff" font-size="18" font-weight="800">FAIL</text>
    <text x="${x + w}" y="96" text-anchor="end" fill="#fda4af" font-size="24" font-weight="950">${fail}</text>

    <!-- track -->
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="rgba(255,255,255,0.06)"/>

    <!-- PASS (left-rounded only) -->
    <path
      d="
        M ${x + r} ${y}
        H ${x + passDraw}
        V ${y + h}
        H ${x + r}
        Q ${x} ${y + h} ${x} ${y + h - r}
        V ${y + r}
        Q ${x} ${y} ${x + r} ${y}
        Z
      "
      fill="url(#passFill)"
      filter="url(#softGlow)"
      opacity="${pass > 0 ? 1 : 0}"
    />

    <!-- FAIL (right-rounded only) -->
    <path
      d="
        M ${failX} ${y}
        H ${x + w - r}
        Q ${x + w} ${y} ${x + w} ${y + r}
        V ${y + h - r}
        Q ${x + w} ${y + h} ${x + w - r} ${y + h}
        H ${failX}
        Z
      "
      fill="url(#failFill)"
      filter="url(#microGlow)"
      opacity="${fail > 0 ? 1 : 0}"
    />

    <!-- percent pills (floating but clean) -->
    <g opacity="${pass > 0 ? 1 : 0}">
      <rect x="${x}" y="${y + 36}" rx="10" ry="10" width="54" height="24" fill="rgba(34,197,94,0.14)" />
      <text x="${x + 27}" y="${y + 53}" text-anchor="middle" fill="#86efac" font-size="12" font-weight="900">${passPercentText}</text>
    </g>

    <g opacity="${fail > 0 ? 1 : 0}">
      <rect x="${x + w - 54}" y="${y + 36}" rx="10" ry="10" width="54" height="24" fill="rgba(244,63,94,0.16)" />
      <text x="${x + w - 27}" y="${y + 53}" text-anchor="middle" fill="#fda4af" font-size="12" font-weight="900">${failPercentText}</text>
    </g>

    <!-- legend -->
    <circle cx="${x}" cy="184" r="6" fill="#4ade80"/>
    <text x="${x + 16}" y="189" fill="#c7ffe0" font-size="14" font-weight="800">PASS</text>

    <circle cx="${x + 110}" cy="184" r="6" fill="#f43f5e"/>
    <text x="${x + 126}" y="189" fill="#ffd1d9" font-size="14" font-weight="800">FAIL</text>

    <text x="${x + w}" y="189" text-anchor="end" fill="#94a3b8" font-size="13">Total: ${total}</text>
  `;
}



export function drawXPPerProject(transactions) {
  const svg = document.getElementById("xpProjectChart");
  svg.innerHTML = "";

  if (!transactions || transactions.length === 0) {
    svg.innerHTML = `<text x="20" y="40" fill="#94a3b8">No project XP data</text>`;
    return;
  }

  const map = {};

  transactions.forEach(t => {
    if (!t.object || !t.object.name) return;
    const name = t.object.name;

    if (!map[name]) map[name] = 0;
    map[name] += t.amount;
  });

  const data = Object.entries(map)
    .map(([name, xp]) => ({ name, xp }))
    .sort((a, b) => b.xp - a.xp);

  const maxXP = Math.max(...data.map(d => d.xp)) || 1;

  const width = 560;
  const barHeight = 26;
  const gap = 14;
  const paddingLeft = 180;
  const paddingTop = 50;

  const height = paddingTop + data.length * (barHeight + gap) + 40;

  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

  let bars = "";

  data.forEach((d, i) => {
    const y = paddingTop + i * (barHeight + gap);
    const barWidth = (d.xp / maxXP) * (width - paddingLeft - 40);

    bars += `
      <!-- label -->
      <text x="${paddingLeft - 14}" y="${y + 18}"
            text-anchor="end"
            fill="#eaf2ff" font-size="13" font-weight="900">
        ${escapeHtml(d.name)}
      </text>

      <!-- track -->
      <rect x="${paddingLeft}" y="${y}"
            width="${width - paddingLeft - 40}"
            height="${barHeight}"
            rx="10"
            fill="rgba(255,255,255,0.06)" />

      <!-- bar -->
      <rect x="${paddingLeft}" y="${y}"
            width="${barWidth}"
            height="${barHeight}"
            rx="10"
            fill="url(#xpBarGrad)"
            class="xpBar"
            data-name="${escapeHtml(d.name)}"
            data-xp="${d.xp}" />

      <!-- value -->
      <text x="${paddingLeft + barWidth + 8}" y="${y + 18}"
            fill="#86efac" font-size="12" font-weight="900">
        ${formatKB(d.xp)}
      </text>
    `;
  });

  svg.innerHTML = `
    <defs>
      <linearGradient id="xpBarGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#55d6ff"/>
        <stop offset="100%" stop-color="#ff4fd8"/>
      </linearGradient>

      <filter id="barGlow">
        <feGaussianBlur stdDeviation="6" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>

    <!-- title -->
    <text x="${paddingLeft}" y="26"
          fill="#c7f9ff" font-size="15" font-weight="900">
      XP Earned Per Project
    </text>

    <text x="${width - 40}" y="26"
          text-anchor="end"
          fill="#fda4ff" font-size="13">
      Projects: ${data.length}
    </text>

    ${bars}

    <!-- tooltip -->
    <g id="projTooltip" opacity="0">
      <rect x="0" y="0" rx="10" ry="10"
            width="200" height="60"
            fill="rgba(2,6,23,0.88)"
            stroke="rgba(170,210,255,0.35)" />

      <text id="projTipName" x="12" y="24"
            fill="#c7f9ff" font-size="12" font-weight="900">
        Project
      </text>

      <text id="projTipXP" x="12" y="44"
            fill="#86efac" font-size="13" font-weight="900">
        XP
      </text>
    </g>
  `;

  const barsEls = svg.querySelectorAll(".xpBar");
  const tooltip = svg.querySelector("#projTooltip");
  const tipName = svg.querySelector("#projTipName");
  const tipXP = svg.querySelector("#projTipXP");

  barsEls.forEach(bar => {
    bar.addEventListener("mouseenter", () => {
      const name = bar.dataset.name;
      const xp = bar.dataset.xp;

      tipName.textContent = name;
      tipXP.textContent = `XP: ${formatKB(xp)}`;

      const x = Number(bar.getAttribute("x")) + Number(bar.getAttribute("width")) + 14;
      const y = Number(bar.getAttribute("y")) - 8;

      tooltip.setAttribute("transform", `translate(${x}, ${y})`);
      tooltip.setAttribute("opacity", "1");

      bar.setAttribute("filter", "url(#barGlow)");
    });

    bar.addEventListener("mouseleave", () => {
      tooltip.setAttribute("opacity", "0");
      bar.removeAttribute("filter");
    });
  });
}
