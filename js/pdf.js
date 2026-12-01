/* ==========================================================================
   16 Days of Activism 2026: quiz summary (PDF)
   Thank-you note, participant details, score, and every question with the
   participant's answer, the correct answer and why. Drawn on A4 canvases,
   then wrapped in a minimal multi-page PDF. No libraries; works offline.
   ========================================================================== */
(function () {
  "use strict";

  const W = 1240, H = 1754;                 // A4 at 150 dpi
  const PT_W = 595.28, PT_H = 841.89;       // A4 in PDF points
  const M = 110;                            // page margin
  const FONT = "Poppins, 'Segoe UI', Arial, sans-serif";
  const C = { cream: "#FFF8F1", peach: "#FFF3EA", orange: "#F26A1B", o3: "#E0560C", o4: "#9A3412", ink: "#2B1A12", ink2: "#5B463A", line: "#F1D6C0", ok: "#1F7A4D", bad: "#B42318" };

  function wrap(ctx, text, maxW) {
    const out = [];
    String(text).split("\n").forEach(par => {
      let line = "";
      par.split(/\s+/).forEach(w => {
        const t = line ? line + " " + w : w;
        if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
      });
      out.push(line);
    });
    return out;
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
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

  /* Simple page flow: draws blocks top to bottom and starts a new page when needed */
  function Doc() {
    const pages = [];
    let ctx, y;
    function newPage(first) {
      const cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      ctx = cv.getContext("2d");
      ctx.fillStyle = C.cream; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = C.orange; ctx.fillRect(0, 0, W, first ? 0 : 14);
      pages.push(cv);
      y = first ? 0 : M - 20;
    }
    function footer() {
      pages.forEach((cv, i) => {
        const c = cv.getContext("2d");
        c.fillStyle = C.ink2; c.font = `500 20px ${FONT}`; c.textAlign = "left";
        c.fillText("16 Days of Activism against Gender-Based Violence 2026 · #16Days #OrangeTheWorld #EndGBV", M, H - 56);
        c.textAlign = "right"; c.fillText(`Page ${i + 1} of ${pages.length}`, W - M, H - 56);
        c.textAlign = "left";
      });
    }
    newPage(true);
    return {
      get ctx() { return ctx; },
      get y() { return y; }, set y(v) { y = v; },
      ensure(h) { if (y + h > H - 110) newPage(false); },
      pages, footer
    };
  }

  function build(d) {
    const doc = Doc();
    let ctx = doc.ctx;

    // ---- header band
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, C.o3); g.addColorStop(1, "#FF8A3D");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 250);
    ctx.globalAlpha = .12; ctx.fillStyle = "#fff";
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(1100 - i * 20, 90 + i * 6, 200 - i * 22, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
    ribbon(ctx, M + 30, 132, 1, "#fff");
    ctx.fillStyle = "#fff"; ctx.textAlign = "left";
    ctx.font = `800 56px ${FONT}`; ctx.fillText("16 Days of Activism", M + 100, 120);
    ctx.font = `600 26px ${FONT}`; ctx.fillText("against Gender-Based Violence · 25 Nov – 10 Dec 2026", M + 102, 166);
    ctx.font = `500 22px ${FONT}`; ctx.globalAlpha = .92;
    ctx.fillText("UNiTE to End Violence Against Women and Girls", M + 102, 206);
    ctx.globalAlpha = 1;
    doc.y = 330;

    // ---- thank you
    ctx.fillStyle = C.o4; ctx.font = `700 24px ${FONT}`; ctx.fillText("QUIZ SUMMARY", M, doc.y);
    doc.y += 62;
    ctx.fillStyle = C.ink; ctx.font = `800 46px ${FONT}`;
    ctx.fillText(`Thank you for your participation, ${d.name.split(" ")[0]}!`.slice(0, 60), M, doc.y);
    doc.y += 50;
    ctx.font = `400 27px ${FONT}`; ctx.fillStyle = C.ink2;
    wrap(ctx, `You completed the ${d.quizTitle}. Below are the questions, your answers and the correct answers, so you can learn more and share what you know. Every person who learns to recognise violence helps end it.`, W - 2 * M)
      .forEach(l => { ctx.fillText(l, M, doc.y); doc.y += 40; });
    doc.y += 24;

    // ---- details + score
    const boxH = 278, scoreW = 300;
    ctx.fillStyle = "#fff"; roundRect(ctx, M, doc.y, W - 2 * M, boxH, 22); ctx.fill();
    ctx.strokeStyle = C.line; ctx.lineWidth = 2; roundRect(ctx, M, doc.y, W - 2 * M, boxH, 22); ctx.stroke();
    [["Name", d.name], ["Email", d.email], ["Country", d.country || "-"], ["Gender", d.gender], ["Date", d.date]].forEach(([k, v], i) => {
      const ry = doc.y + 58 + i * 48;
      ctx.fillStyle = C.ink2; ctx.font = `600 23px ${FONT}`; ctx.fillText(k, M + 34, ry);
      ctx.fillStyle = C.ink; ctx.font = `500 24px ${FONT}`;
      let t = String(v); while (ctx.measureText(t).width > W - 2 * M - scoreW - 220 && t.length > 4) t = t.slice(0, -2);
      ctx.fillText(t === String(v) ? t : t + "…", M + 160, ry);
    });
    const sx = W - M - scoreW;
    ctx.fillStyle = C.ink; roundRect(ctx, sx, doc.y + 24, scoreW - 24, boxH - 48, 18); ctx.fill();
    ctx.textAlign = "center";
    ctx.fillStyle = "#FFB27A"; ctx.font = `600 22px ${FONT}`; ctx.fillText("YOUR SCORE", sx + (scoreW - 24) / 2, doc.y + 100);
    ctx.fillStyle = "#fff"; ctx.font = `800 58px ${FONT}`; ctx.fillText(`${d.score}/${d.total}`, sx + (scoreW - 24) / 2, doc.y + 170);
    ctx.fillStyle = "#FFB27A"; ctx.font = `600 24px ${FONT}`; ctx.fillText(`${Math.round(d.score / d.total * 100)}%`, sx + (scoreW - 24) / 2, doc.y + 208);
    ctx.textAlign = "left";
    doc.y += boxH + 70;

    // ---- questions
    ctx.fillStyle = C.o4; ctx.font = `700 24px ${FONT}`; ctx.fillText("QUESTIONS AND ANSWERS", M, doc.y);
    doc.y += 30;

    const TW = W - 2 * M - 60;
    d.items.forEach((it, i) => {
      // measure the block first so it is never split across pages
      ctx.font = `600 25px ${FONT}`; const qL = wrap(ctx, it.q, TW);
      ctx.font = `500 23px ${FONT}`;
      const yL = wrap(ctx, "Your answer: " + it.yours, TW);
      const cL = it.ok ? [] : wrap(ctx, "Correct answer: " + it.correct, TW);
      ctx.font = `400 22px ${FONT}`; const wL = wrap(ctx, it.why, TW);
      const h = 40 + qL.length * 36 + 12 + yL.length * 33 + cL.length * 33 + 14 + wL.length * 31 + 34;
      doc.ensure(h + 20);
      ctx = doc.ctx;
      let y = doc.y + 20;
      ctx.fillStyle = "#fff"; roundRect(ctx, M, y, W - 2 * M, h, 18); ctx.fill();
      ctx.fillStyle = it.ok ? C.ok : C.bad; roundRect(ctx, M, y, 10, h, 5); ctx.fill();
      let ty = y + 46;
      ctx.fillStyle = C.ink; ctx.font = `600 25px ${FONT}`;
      qL.forEach((l, k) => { ctx.fillText(k === 0 ? `${i + 1}. ${l}` : l, M + 34, ty); ty += 36; });
      ty += 12;
      ctx.font = `600 23px ${FONT}`; ctx.fillStyle = it.ok ? C.ok : C.bad;
      yL.forEach((l, k) => { ctx.fillText((k === 0 ? (it.ok ? "✓ " : "✗ ") : "") + l, M + 34, ty); ty += 33; });
      ctx.fillStyle = C.ok;
      cL.forEach(l => { ctx.fillText(l, M + 34, ty); ty += 33; });
      ty += 14;
      ctx.fillStyle = C.ink2; ctx.font = `400 22px ${FONT}`;
      wL.forEach(l => { ctx.fillText(l, M + 34, ty); ty += 31; });
      doc.y = y + h;
    });

    // ---- closing
    doc.ensure(170); ctx = doc.ctx;
    doc.y += 80;
    ctx.textAlign = "center"; ctx.fillStyle = C.ink; ctx.font = `700 30px ${FONT}`;
    ctx.fillText("Thank you for standing with the 16 Days of Activism.", W / 2, doc.y);
    ctx.fillStyle = C.o3; ctx.font = `600 24px ${FONT}`;
    ctx.fillText("Ensure justice, protect survivors, end impunity.", W / 2, doc.y + 44);
    ctx.textAlign = "left";

    doc.footer();
    return doc.pages;
  }

  /* Minimal PDF: one full-page JPEG per page */
  function jpegPdf(images) {
    const enc = s => new TextEncoder().encode(s);
    const n = images.length;
    // objects: 1 catalog, 2 pages, then per page: page, image, content
    const kids = images.map((_, i) => `${3 + i * 3} 0 R`).join(" ");
    const objs = [enc("<< /Type /Catalog /Pages 2 0 R >>"), enc(`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`)];
    images.forEach((img, i) => {
      const p = 3 + i * 3, content = `q ${PT_W} 0 0 ${PT_H} 0 0 cm /Im0 Do Q`;
      objs.push(enc(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PT_W} ${PT_H}] /Resources << /XObject << /Im0 ${p + 1} 0 R >> >> /Contents ${p + 2} 0 R >>`));
      objs.push([enc(`<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>\nstream\n`), img, enc("\nendstream")]);
      objs.push(enc(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
    });
    const parts = [enc("%PDF-1.4\n")];
    let pos = parts[0].length;
    const offsets = [];
    objs.forEach((o, i) => {
      offsets.push(pos);
      [enc(`${i + 1} 0 obj\n`)].concat(Array.isArray(o) ? o : [o], [enc("\nendobj\n")]).forEach(c => { parts.push(c); pos += c.length; });
    });
    parts.push(enc(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` +
      offsets.map(o => String(o).padStart(10, "0") + " 00000 n \n").join("") +
      `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${pos}\n%%EOF`));
    return new Blob(parts, { type: "application/pdf" });
  }

  async function quizSummary(d) {
    if (document.fonts && document.fonts.load) {
      try { await Promise.all([document.fonts.load(`800 40px Poppins`), document.fonts.load(`600 40px Poppins`), document.fonts.load(`400 40px Poppins`)]); } catch {}
    }
    const pages = build(d);
    const jpegs = [];
    for (const cv of pages) {
      const b = await new Promise(r => cv.toBlob(r, "image/jpeg", .88));
      jpegs.push(new Uint8Array(await b.arrayBuffer()));
    }
    return jpegPdf(jpegs);
  }

  window.GBVPdf = { quizSummary, build };
})();
