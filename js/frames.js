/* ==========================================================================
   Photo frame renderer (canvas). Output: 1080 × 1350 (4:5, Instagram-ready)
   GBVFrames.draw(ctx, { type: "generic"|"men", image, zoom, offX, offY, slogan, name })
   ========================================================================== */
(function () {
  const W = 1080, H = 1350;
  const C = {
    orange: "#F26A1B", orange2: "#FF8A3D", deep: "#C2410C", deeper: "#8A2E08",
    ink: "#2B1A12", cream: "#FFF6EE", white: "#FFFFFF"
  };
  const SANS = "Poppins, 'Segoe UI', Arial, sans-serif";
  const SCRIPT = "'Kaushan Script', 'Brush Script MT', cursive";

  const ready = (document.fonts && document.fonts.load)
    ? Promise.all([
        document.fonts.load(`400 80px ${SCRIPT}`),
        document.fonts.load(`800 60px ${SANS}`),
        document.fonts.load(`700 30px ${SANS}`),
        document.fonts.load(`600 26px ${SANS}`)
      ]).catch(() => {})
    : Promise.resolve();

  /* ---------- helpers ---------- */
  function rr(ctx, x, y, w, h, r, keepPath) {
    if (!keepPath) ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrap(ctx, text, maxW) {
    const words = text.split(/\s+/);
    const lines = [];
    let line = "";
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
      else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }

  /* Largest font size whose wrapped text fits in maxW × maxH */
  function fit(ctx, text, weight, family, maxW, maxH, maxSize, minSize, lh) {
    for (let s = maxSize; s >= minSize; s -= 2) {
      ctx.font = `${weight} ${s}px ${family}`;
      const lines = wrap(ctx, text, maxW);
      const widest = Math.max(...lines.map(l => ctx.measureText(l).width));
      if (lines.length * s * lh <= maxH && widest <= maxW) return { size: s, lines };
    }
    ctx.font = `${weight} ${minSize}px ${family}`;
    return { size: minSize, lines: wrap(ctx, text, maxW) };
  }

  function drawPhoto(ctx, img, zoom, offX, offY) {
    if (!img) return drawPlaceholder(ctx);
    const iw = img.naturalWidth || img.videoWidth || img.width;
    const ih = img.naturalHeight || img.videoHeight || img.height;
    const base = Math.max(W / iw, H / ih);
    const s = base * (zoom || 1);
    const dw = iw * s, dh = ih * s;
    const maxX = (dw - W) / 2, maxY = (dh - H) / 2;
    const ox = Math.max(-maxX, Math.min(maxX, offX || 0));
    const oy = Math.max(-maxY, Math.min(maxY, offY || 0));
    ctx.drawImage(img, (W - dw) / 2 + ox, (H - dh) / 2 + oy, dw, dh);
    return { maxX, maxY };
  }

  function drawPlaceholder(ctx) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#FFE7D4");
    g.addColorStop(1, "#FDBA8C");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // silhouette
    ctx.fillStyle = "rgba(255,255,255,.55)";
    ctx.beginPath(); ctx.arc(W / 2, 520, 170, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W / 2 - 330, H);
    ctx.bezierCurveTo(W / 2 - 330, 800, W / 2 - 180, 730, W / 2, 730);
    ctx.bezierCurveTo(W / 2 + 180, 730, W / 2 + 330, 800, W / 2 + 330, H);
    ctx.closePath(); ctx.fill();
    return { maxX: 0, maxY: 0 };
  }

  function ribbon(ctx, x, y, s, color, outline) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(x - 0.30 * s, y + 0.55 * s);
      ctx.bezierCurveTo(x + 0.05 * s, y + 0.05 * s, x + 0.32 * s, y - 0.25 * s, x + 0.16 * s, y - 0.45 * s);
      ctx.bezierCurveTo(x + 0.06 * s, y - 0.60 * s, x - 0.06 * s, y - 0.60 * s, x - 0.16 * s, y - 0.45 * s);
      ctx.bezierCurveTo(x - 0.32 * s, y - 0.25 * s, x - 0.05 * s, y + 0.05 * s, x + 0.30 * s, y + 0.55 * s);
    };
    if (outline) { path(); ctx.strokeStyle = outline; ctx.lineWidth = s * 0.26; ctx.stroke(); }
    path(); ctx.strokeStyle = color; ctx.lineWidth = s * 0.17; ctx.stroke();
    ctx.restore();
  }

  function frameBorder(ctx, color1, color2) {
    const inset = 26, r = 40;
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, color1);
    g.addColorStop(1, color2);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    rr(ctx, inset, inset, W - inset * 2, H - inset * 2, r, true);
    ctx.fillStyle = g;
    ctx.fill("evenodd");
    ctx.restore();
  }

  function bottomShade(ctx, from, alpha) {
    const g = ctx.createLinearGradient(0, from, 0, H);
    g.addColorStop(0, "rgba(43,26,18,0)");
    g.addColorStop(1, `rgba(43,26,18,${alpha})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, from, W, H - from);
  }

  function datePill(ctx, x, y, dark) {
    ctx.save();
    ctx.font = `700 24px ${SANS}`;
    const t1 = "16 DAYS OF ACTIVISM";
    ctx.font = `600 22px ${SANS}`;
    const t2 = "25 NOV – 10 DEC 2026";
    ctx.font = `700 24px ${SANS}`;
    const w = Math.max(ctx.measureText(t1).width, 250) + 48;
    rr(ctx, x - w, y, w, 86, 22);
    ctx.fillStyle = dark ? "rgba(43,26,18,.88)" : "rgba(255,255,255,.94)";
    ctx.fill();
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = C.orange;
    ctx.fillText(t1, x - w / 2, y + 38);
    ctx.font = `600 22px ${SANS}`;
    ctx.fillStyle = dark ? "#FFE3CC" : C.ink;
    ctx.fillText(t2, x - w / 2, y + 68);
    ctx.restore();
  }

  function sloganBand(ctx, text, opts) {
    const { top, bottom, fill, fill2, textColor, skew } = opts;
    const left = 26, right = W - 26;
    ctx.save();
    const g = ctx.createLinearGradient(left, 0, right, 0);
    g.addColorStop(0, fill);
    g.addColorStop(1, fill2);
    ctx.beginPath();
    ctx.moveTo(left, top + skew);
    ctx.lineTo(right, top);
    ctx.lineTo(right, bottom);
    ctx.lineTo(left, bottom);
    ctx.closePath();
    ctx.shadowColor = "rgba(0,0,0,.25)";
    ctx.shadowBlur = 24;
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();

    const padX = 80;
    const boxTop = top + skew * 0.5 + 34, boxH = bottom - boxTop - 30;
    const res = fit(ctx, text.toUpperCase(), 800, SANS, W - padX * 2, boxH, 66, 34, 1.12);
    ctx.save();
    ctx.font = `800 ${res.size}px ${SANS}`;
    ctx.fillStyle = textColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const lh = res.size * 1.12;
    const startY = boxTop + (boxH - res.lines.length * lh) / 2 + res.size * 0.04;
    res.lines.forEach((l, i) => ctx.fillText(l, W / 2, startY + i * lh));
    ctx.restore();
  }

  function hashtagStrip(ctx, y, h, bg, color, tags) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(26, y, W - 52, h);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.font = `700 28px ${SANS}`;
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tags, W / 2, y + h / 2 + 2);
    ctx.restore();
  }

  function nameTag(ctx, text, y, color) {
    if (!text) return;
    ctx.save();
    ctx.font = `400 50px ${SCRIPT}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.lineWidth = 8;
    ctx.strokeStyle = "rgba(43,26,18,.55)";
    ctx.lineJoin = "round";
    ctx.strokeText(text, 70, y);
    ctx.fillStyle = color;
    ctx.fillText(text, 70, y);
    ctx.restore();
  }

  /* ---------- GENERIC: "UNiTE" frame ---------- */
  function drawGeneric(ctx, o) {
    bottomShade(ctx, H * 0.45, 0.6);

    // top-left UNiTE badge (brush plate)
    ctx.save();
    ctx.translate(62, 66);
    ctx.rotate(-0.04);
    const g = ctx.createLinearGradient(0, 0, 420, 0);
    g.addColorStop(0, C.deep);
    g.addColorStop(1, C.orange);
    rr(ctx, 0, 0, 420, 190, 26);
    ctx.shadowColor = "rgba(0,0,0,.25)"; ctx.shadowBlur = 20;
    ctx.fillStyle = g; ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = C.white;
    ctx.font = `400 96px ${SCRIPT}`;
    ctx.textBaseline = "alphabetic";
    ctx.fillText("UNiTE", 30, 100);
    ctx.font = `600 25px ${SANS}`;
    ctx.fillText("to End Violence Against", 34, 140);
    ctx.fillText("Women and Girls", 34, 170);
    ctx.restore();

    datePill(ctx, W - 60, 70, false);

    const bandTop = H - 430, bandBottom = H - 130;
    nameTag(ctx, o.name ? `${o.name} stands with UNiTE` : "", bandTop - 4, C.white);
    sloganBand(ctx, o.slogan, { top: bandTop + 20, bottom: bandBottom, fill: C.deep, fill2: C.orange, textColor: C.white, skew: 40 });
    ribbon(ctx, W - 120, bandTop - 40, 110, C.orange, C.white);
    hashtagStrip(ctx, bandBottom, H - 26 - bandBottom, C.cream, C.deep, "#16Days  #OrangeTheWorld  #EndGBV");

    frameBorder(ctx, C.orange2, C.deep);
  }

  /* ---------- MEN: "Men Stand Up" ally frame ---------- */
  function drawMen(ctx, o) {
    bottomShade(ctx, H * 0.4, 0.75);

    // top-left chip
    ctx.save();
    ctx.font = `800 30px ${SANS}`;
    const label = "STANDING AS ALLIES";
    const lw = ctx.measureText(label).width;
    rr(ctx, 60, 64, lw + 120, 76, 38);
    ctx.fillStyle = "rgba(43,26,18,.9)";
    ctx.fill();
    ribbon(ctx, 104, 102, 52, C.orange);
    ctx.fillStyle = C.white;
    ctx.textBaseline = "middle";
    ctx.fillText(label, 140, 104);
    ctx.restore();

    datePill(ctx, W - 60, 160, true);

    const bandTop = H - 410, bandBottom = H - 130;

    // "Men Stand Up" script title
    ctx.save();
    ctx.translate(70, bandTop - 20);
    ctx.rotate(-0.06);
    ctx.font = `400 112px ${SCRIPT}`;
    ctx.lineJoin = "round";
    ctx.lineWidth = 14;
    ctx.strokeStyle = C.white;
    ctx.strokeText("Men Stand Up", 0, 0);
    ctx.fillStyle = C.orange;
    ctx.fillText("Men Stand Up", 0, 0);
    ctx.restore();

    sloganBand(ctx, o.slogan, { top: bandTop + 10, bottom: bandBottom, fill: C.ink, fill2: "#4A2716", textColor: C.white, skew: -30 });

    // orange accent rule on the band
    ctx.fillStyle = C.orange;
    ctx.fillRect(26, bandBottom - 10, W - 52, 10);

    // ALLY badge
    ctx.save();
    ctx.translate(W - 150, bandTop - 90);
    ctx.rotate(0.12);
    ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2);
    ctx.fillStyle = C.orange; ctx.fill();
    ctx.lineWidth = 8; ctx.strokeStyle = C.white; ctx.stroke();
    ctx.fillStyle = C.white;
    ctx.font = `800 40px ${SANS}`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("ALLY", 0, 4);
    ctx.restore();

    hashtagStrip(ctx, bandBottom, H - 26 - bandBottom, C.orange, C.white, "#16Days  #MenAsAllies  #EndGBV");
    if (o.name) {
      ctx.save();
      ctx.font = `600 30px ${SANS}`;
      ctx.fillStyle = C.white;
      ctx.textAlign = "right";
      ctx.textBaseline = "alphabetic";
      ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 8;
      ctx.fillText(`${o.name} · Ally`, W - 70, bandTop - 200);
      ctx.restore();
    }

    frameBorder(ctx, C.ink, C.deep);
  }

  function draw(ctx, o) {
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    const bounds = drawPhoto(ctx, o.image, o.zoom, o.offX, o.offY);
    if (o.type === "men") drawMen(ctx, o); else drawGeneric(ctx, o);
    ctx.restore();
    return bounds;
  }

  window.GBVFrames = { W, H, draw, ready };
})();
