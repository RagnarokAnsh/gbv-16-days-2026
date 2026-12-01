/* ==========================================================================
   16 Days of Activism 2026: quiz participation certificate (PDF)
   Draws an A4 certificate on a canvas, then wraps it in a minimal PDF.
   No libraries; works offline.
   ========================================================================== */
(function () {
  "use strict";

  const W = 1240, H = 1754;                 // A4 at 150 dpi
  const PT_W = 595.28, PT_H = 841.89;       // A4 in PDF points
  const FONT = "Poppins, 'Segoe UI', Arial, sans-serif";
  const SCRIPT = "'Kaushan Script', cursive";
  const C = { cream: "#FFF8F1", peach: "#FFE1C8", orange: "#F26A1B", o3: "#E0560C", o4: "#9A3412", ink: "#2B1A12", ink2: "#5B463A", line: "#F1D6C0" };

  function wrapLines(ctx, text, maxW) {
    const words = String(text).split(/\s+/), lines = [];
    let line = "";
    for (const w of words) {
      const t = line ? line + " " + w : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    }
    if (line) lines.push(line);
    return lines;
  }
  function fitFont(ctx, text, weight, max, min, maxW, family = FONT) {
    let s = max;
    do { ctx.font = `${weight} ${s}px ${family}`; s -= 2; } while (ctx.measureText(text).width > maxW && s >= min);
    return s + 2;
  }
  function ribbon(ctx, x, y, s, color) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = color; ctx.lineWidth = 14; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-34, 70); ctx.bezierCurveTo(-10, 30, 18, -8, 18, -38);
    ctx.bezierCurveTo(18, -62, 0, -74, 0, -74); ctx.bezierCurveTo(0, -74, -18, -62, -18, -38);
    ctx.bezierCurveTo(-18, -8, 10, 30, 34, 70);
    ctx.stroke(); ctx.restore();
  }

  function drawCertificate(d) {
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d");

    // page + frame
    ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = C.orange; ctx.lineWidth = 18; ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.strokeStyle = C.line; ctx.lineWidth = 3; ctx.strokeRect(66, 66, W - 132, H - 132);

    // header band
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, C.o3); g.addColorStop(1, "#FF8A3D");
    ctx.fillStyle = g; ctx.fillRect(66, 66, W - 132, 300);
    ctx.globalAlpha = .12; ctx.fillStyle = "#fff";
    for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(1080 - i * 20, 120 + i * 6, 210 - i * 22, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
    ribbon(ctx, 180, 214, 1.15, "#fff");
    ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ctx.font = `800 64px ${FONT}`; ctx.fillText("16 Days of Activism", 260, 196);
    ctx.font = `600 30px ${FONT}`; ctx.fillText("against Gender-Based Violence · 25 Nov – 10 Dec 2026", 262, 246);
    ctx.font = `500 24px ${FONT}`; ctx.globalAlpha = .92;
    ctx.fillText("UNiTE to End Violence Against Women and Girls", 262, 296);
    ctx.globalAlpha = 1;

    // title
    ctx.textAlign = "center";
    ctx.fillStyle = C.o4; ctx.font = `700 28px ${FONT}`;
    ctx.fillText("CERTIFICATE OF PARTICIPATION", W / 2, 470);
    ctx.fillStyle = C.ink; ctx.font = `400 34px ${FONT}`;
    ctx.fillText("This is to thank", W / 2, 540);

    // name
    const nameSize = fitFont(ctx, d.name, 400, 104, 48, W - 260, SCRIPT);
    ctx.font = `400 ${nameSize}px ${SCRIPT}`; ctx.fillStyle = C.o3;
    ctx.fillText(d.name, W / 2, 660);
    ctx.strokeStyle = C.orange; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(W / 2 - 330, 700); ctx.quadraticCurveTo(W / 2, 684, W / 2 + 330, 698); ctx.stroke();

    ctx.fillStyle = C.ink; ctx.font = `400 32px ${FONT}`;
    wrapLines(ctx, `for taking part in the ${d.quizTitle} during the 16 Days of Activism against Gender-Based Violence 2026.`, W - 300)
      .forEach((l, i) => ctx.fillText(l, W / 2, 780 + i * 46));

    // score pill
    const sy = 930;
    ctx.fillStyle = C.ink; roundRect(ctx, W / 2 - 230, sy, 460, 120, 60); ctx.fill();
    ctx.fillStyle = "#FFB27A"; ctx.font = `600 24px ${FONT}`; ctx.fillText("SCORE", W / 2, sy + 42);
    ctx.fillStyle = "#fff"; ctx.font = `800 48px ${FONT}`;
    ctx.fillText(`${d.score} / ${d.total}  ·  ${Math.round(d.score / d.total * 100)}%`, W / 2, sy + 96);

    // details table
    const rows = [["Name", d.name], ["Email", d.email], ["Gender", d.gender], ["Quiz", d.quizTitle], ["Date", d.date]];
    const tx = 210, tw = W - 420, ty = 1120, rh = 62;
    ctx.fillStyle = "#fff"; roundRect(ctx, tx, ty, tw, rows.length * rh + 20, 22); ctx.fill();
    ctx.strokeStyle = C.line; ctx.lineWidth = 2; roundRect(ctx, tx, ty, tw, rows.length * rh + 20, 22); ctx.stroke();
    rows.forEach(([k, v], i) => {
      const y = ty + 10 + i * rh;
      if (i) { ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(tx + 24, y); ctx.lineTo(tx + tw - 24, y); ctx.stroke(); }
      ctx.textAlign = "left"; ctx.fillStyle = C.ink2; ctx.font = `600 24px ${FONT}`; ctx.fillText(k, tx + 34, y + 40);
      ctx.fillStyle = C.ink; const s = fitFont(ctx, v, 500, 26, 16, tw - 230); ctx.font = `500 ${s}px ${FONT}`;
      ctx.fillText(v, tx + 200, y + 40);
    });

    // thank-you message
    ctx.textAlign = "center"; ctx.fillStyle = C.ink;
    ctx.font = `700 32px ${FONT}`; ctx.fillText("Thank you for your participation!", W / 2, 1530);
    ctx.font = `400 25px ${FONT}`; ctx.fillStyle = C.ink2;
    wrapLines(ctx, "Every person who learns to recognise violence helps end it. Ensure justice, protect survivors, end impunity.", W - 360)
      .forEach((l, i) => ctx.fillText(l, W / 2, 1576 + i * 36));
    ctx.fillStyle = C.o3; ctx.font = `700 24px ${FONT}`;
    ctx.fillText("#16Days   #OrangeTheWorld   #EndGBV", W / 2, 1668);
    return cv;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  /* Minimal single-page PDF that shows one full-page JPEG */
  function jpegPdf(jpeg, wPx, hPx) {
    const enc = s => new TextEncoder().encode(s);
    const content = `q ${PT_W} 0 0 ${PT_H} 0 0 cm /Im0 Do Q`;
    const objs = [
      enc("<< /Type /Catalog /Pages 2 0 R >>"),
      enc("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"),
      enc(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PT_W} ${PT_H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`),
      [enc(`<< /Type /XObject /Subtype /Image /Width ${wPx} /Height ${hPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`), jpeg, enc("\nendstream")],
      enc(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`)
    ];
    const parts = [enc("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n")];
    let pos = parts[0].length;
    const offsets = [];
    objs.forEach((o, i) => {
      offsets.push(pos);
      const chunk = [enc(`${i + 1} 0 obj\n`)].concat(Array.isArray(o) ? o : [o], [enc("\nendobj\n")]);
      chunk.forEach(c => { parts.push(c); pos += c.length; });
    });
    const xref = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` +
      offsets.map(o => String(o).padStart(10, "0") + " 00000 n \n").join("") +
      `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${pos}\n%%EOF`;
    parts.push(enc(xref));
    return new Blob(parts, { type: "application/pdf" });
  }

  async function certificate(d) {
    if (document.fonts && document.fonts.load) {
      try { await Promise.all([document.fonts.load(`800 40px Poppins`), document.fonts.load(`400 40px 'Kaushan Script'`)]); } catch {}
    }
    const cv = drawCertificate(d);
    const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", .9));
    const jpeg = new Uint8Array(await blob.arrayBuffer());
    return jpegPdf(jpeg, W, H);
  }

  window.GBVPdf = { certificate, drawCertificate };
})();
