/* Danielcrayon9 — Interactive Controller */
(function () {
  const DATA = window.PORTFOLIO_DATA;
  const pad3 = (n) => String(n).padStart(3, "0");
  const imgUrl = (rel) => {
    // Prefer local assets if present, fallback to live vercel host on error
    return rel;
  };
  window.imgFallback = function (el, rel) {
    if (el.dataset.fbDone) return;
    el.dataset.fbDone = "1";
    el.src = DATA.assetFallback + rel;
  };

  /* ---------- 1. Preloader ---------- */
  const preloader = document.getElementById("preloader");
  const preCount = document.getElementById("preCount");
  const preBar = document.getElementById("preBar");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || !preloader) {
    document.body.classList.add("loaded");
    if (preloader) preloader.remove();
  } else {
    let p = 0;
    const tick = setInterval(() => {
      p += Math.floor(Math.random() * 18) + 12;
      if (p >= 100) {
        p = 100;
        clearInterval(tick);
        preCount.textContent = "100";
        preBar.style.width = "100%";
        setTimeout(() => {
          preloader.classList.add("done");
          document.body.classList.add("loaded");
          setTimeout(() => preloader.remove(), 900);
        }, 220);
      } else {
        preCount.textContent = String(p).padStart(2, "0");
        preBar.style.width = p + "%";
      }
    }, 55);
  }

  /* ---------- 2. Live Seoul Clock (KST) & Scroll % HUD ---------- */
  const clockEl = document.getElementById("hudClock");
  function updateClock() {
    try {
      const now = new Date();
      const kst = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Seoul",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      }).format(now);
      if (clockEl) clockEl.textContent = `SEOUL ${kst} KST`;
    } catch (_) {}
  }
  updateClock();
  setInterval(updateClock, 1000);

  const pctEl = document.getElementById("hudPct");
  const toTop = document.getElementById("toTop");
  const navLinks = document.querySelectorAll(".hud-nav a");
  const sections = ["work", "lab", "journey", "about", "contact"].map((id) => document.getElementById(id));

  function onScroll() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100))) : 0;
    if (pctEl) pctEl.textContent = `${String(pct).padStart(2, "0")}%`;
    if (toTop) toTop.classList.toggle("show", window.scrollY > 480);

    let current = "";
    sections.forEach((sec) => {
      if (sec && sec.getBoundingClientRect().top <= window.innerHeight * 0.42) current = sec.id;
    });
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 3. Paper / Blueprint Mode Switch ---------- */
  const modeBtn = document.getElementById("modeToggle");
  const modeLabel = document.getElementById("modeLabel");
  function setMode(mode) {
    document.documentElement.dataset.mode = mode;
    localStorage.setItem("d9_mode", mode);
    if (modeLabel) modeLabel.textContent = mode === "blueprint" ? "BLUEPRINT" : "PAPER";
  }
  const savedMode = localStorage.getItem("d9_mode");
  if (savedMode === "blueprint") setMode("blueprint");
  if (modeBtn) {
    modeBtn.addEventListener("click", () => {
      const next = document.documentElement.dataset.mode === "blueprint" ? "paper" : "blueprint";
      setMode(next);
    });
  }

  /* ---------- 4. Interactive Architectural Pixel-Field Canvas (Hero) ---------- */
  const canvas = document.getElementById("heroCanvas");
  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, mx = -999, my = -999, t = 0;
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      mx = e.clientX - r.left; my = e.clientY - r.top;
    }, { passive: true });

    function draw() {
      t += 0.015;
      ctx.clearRect(0, 0, w, h);
      const isBlue = document.documentElement.dataset.mode === "blueprint";
      const accent = isBlue ? "#b8ff47" : "#e0461b";
      const base = isBlue ? "rgba(124,181,255,0.22)" : "rgba(18,18,16,0.14)";
      const gap = 36;
      const startX = Math.floor(w * 0.48 / gap) * gap;
      for (let x = startX; x < w; x += gap) {
        for (let y = gap; y < h - 60; y += gap) {
          const dx = x - mx, dy = y - my;
          const dist = Math.hypot(dx, dy);
          const wave = Math.sin(x * 0.012 + t) * Math.cos(y * 0.012 - t * 0.7);
          let r = 1.6 + (wave + 1) * 0.9;
          let near = false;
          if (dist < 170) {
            const k = 1 - dist / 170;
            r += k * 5.2;
            near = true;
          }
          ctx.fillStyle = near ? accent : base;
          if (near && r > 4.2) {
            ctx.fillRect(x - r * 0.6, y - r * 0.6, r * 1.2, r * 1.2);
          } else {
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* ---------- 5. Custom Reticle Cursor ---------- */
  const ring = document.getElementById("cursorRing");
  const dot = document.getElementById("cursorDot");
  if (ring && dot && window.matchMedia("(hover: hover)").matches) {
    let rx = 0, ry = 0, tx = 0, ty = 0;
    window.addEventListener("pointermove", (e) => {
      document.body.classList.add("has-cursor");
      tx = e.clientX; ty = e.clientY;
      dot.style.left = tx + "px"; dot.style.top = ty + "px";
    }, { passive: true });
    (function loop() {
      rx += (tx - rx) * 0.18; ry += (ty - ry) * 0.18;
      ring.style.left = rx + "px"; ring.style.top = ry + "px";
      requestAnimationFrame(loop);
    })();
    document.addEventListener("pointerover", (e) => {
      const viewEl = e.target.closest("[data-cursor='view']");
      const hoverEl = e.target.closest("a, button, .work-row, .a-card, .era-thumb");
      document.body.classList.toggle("cursor-view", !!viewEl);
      document.body.classList.toggle("cursor-hover", !viewEl && !!hoverEl);
      ring.textContent = viewEl ? "VIEW" : "";
    });
  }

  /* ---------- 6. Selected Work Editorial Index + Sticky Preview ---------- */
  const workIndex = document.getElementById("workIndex");
  const stageImg = document.getElementById("stageImg");
  const stageTitle = document.getElementById("stageTitle");
  const stageFocus = document.getElementById("stageFocus");
  const stageFrame = document.getElementById("stageFrame");
  let activeFeaturedIdx = 0;

  function selectFeatured(idx) {
    activeFeaturedIdx = idx;
    const item = DATA.featured[idx];
    document.querySelectorAll(".work-row").forEach((el, i) => el.classList.toggle("active", i === idx));
    if (stageImg) {
      stageImg.style.opacity = "0";
      setTimeout(() => {
        delete stageImg.dataset.fbDone;
        stageImg.src = imgUrl(item.cover);
        stageImg.alt = item.title;
        stageImg.onerror = () => window.imgFallback(stageImg, item.cover);
        stageImg.style.opacity = "1";
      }, 140);
    }
    if (stageTitle) stageTitle.textContent = `${item.num} // ${item.titleEn}`;
    if (stageFocus) stageFocus.textContent = item.focus;
  }

  if (workIndex) {
    workIndex.innerHTML = DATA.featured.map((w, i) => `
      <article class="work-row ${i === 0 ? "active" : ""}" data-idx="${i}">
        <div class="work-row-top">
          <div><span class="work-num">${w.num}</span><h3>${w.title}</h3></div>
          <span class="work-year">${w.year}</span>
        </div>
        <div class="work-meta">
          <span class="pill">${w.kind}</span>
          <span>${w.client}</span>
          <span>${w.tags.join(" ")}</span>
        </div>
        <p class="work-desc">${w.desc}</p>
        <div class="work-links">
          <button class="mini-btn" data-open-lb="${i}">갤러리 보기 (${w.gallery.length})</button>
          ${w.caseStudy ? `<a class="mini-btn accent" href="${w.caseStudy}" target="_blank" rel="noopener">케이스 스터디 ↗</a>` : ""}
          ${w.liveUrl ? `<a class="mini-btn" href="${w.liveUrl}" target="_blank" rel="noopener">사이트 방문 ↗</a>` : ""}
        </div>
      </article>
    `).join("");

    workIndex.querySelectorAll(".work-row").forEach((row) => {
      const idx = Number(row.dataset.idx);
      row.addEventListener("mouseenter", () => selectFeatured(idx));
      row.addEventListener("click", (e) => {
        if (e.target.closest("a, button")) return;
        selectFeatured(idx);
      });
    });
    workIndex.querySelectorAll("[data-open-lb]").forEach((btn) => {
      btn.addEventListener("click", () => openLightboxFeatured(Number(btn.dataset.openLb)));
    });
    if (stageFrame) {
      stageFrame.addEventListener("click", () => openLightboxFeatured(activeFeaturedIdx));
    }
    selectFeatured(0);
  }

  /* ---------- 7. UI Lab (5 Inspection Modes + Live Region Chart) ---------- */
  const labData = {
    all: { label: "전체", total: 242, vals: [32, 41, 38, 29, 44, 31, 27] },
    seoul: { label: "서울", total: 120, vals: [16, 21, 19, 14, 22, 15, 13] },
    gyeonggi: { label: "경기", total: 122, vals: [16, 20, 19, 15, 22, 16, 14] }
  };
  const labNotes = {
    design: "지역을 바꾸면 차트와 합계가 함께 갱신됩니다. 탭 키로도 각 지역을 선택할 수 있습니다.",
    grid: "요일별 7개 열의 중앙에 수치와 막대, 요일이 정렬되는지 확인해 보세요.",
    code: "지역 선택과 조회 결과를 연결하는 실제 HTML입니다. 지역을 바꾸면 선택 상태와 조회 결과가 코드에도 반영됩니다.",
    a11y: "탭 키로 지역을 이동하고 스페이스 키로 선택해 보세요. 선택 상태와 합계를 스크린 리더에 전달합니다.",
    responsive: "폭을 줄이면 지역 선택 버튼이 제목 아래로 이동합니다. 컨테이너의 너비에 따라 레이아웃이 바뀝니다."
  };
  const days = ["월", "화", "수", "목", "금", "토", "일"];
  let labRegion = "all";
  let labMode = "design";
  let labWidth = 540;

  const dcBars = document.getElementById("dcBars");
  const dcTotal = document.getElementById("dcTotal");
  const dataCard = document.getElementById("dataCard");
  const labHolder = document.getElementById("labHolder");
  const labNote = document.getElementById("labNote");
  const labInspector = document.getElementById("labInspector");

  function renderLab() {
    const d = labData[labRegion];
    const maxV = Math.max(...d.vals, 45);
    if (dcTotal) dcTotal.innerHTML = `${d.total}<small>건</small>`;
    if (dcBars) {
      dcBars.innerHTML = d.vals.map((v, i) => `
        <div class="dc-col">
          <span class="dc-val">${v}</span>
          <div class="dc-bar-wrap"><div class="dc-bar" style="height:${Math.round((v / maxV) * 100)}%"></div></div>
          <span class="dc-day">${days[i]}</span>
        </div>
      `).join("");
    }
    document.querySelectorAll("#dcSeg button").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.region === labRegion));
    });
    if (dataCard) {
      dataCard.classList.toggle("show-grid", labMode === "grid");
      dataCard.classList.toggle("show-a11y", labMode === "a11y");
    }
    if (labNote) labNote.textContent = labNotes[labMode];
    if (labHolder) labHolder.style.maxWidth = labMode === "responsive" ? labWidth + "px" : "100%";

    if (!labInspector) return;
    if (labMode === "design") {
      labInspector.innerHTML = `<div>// LIVE STATE<br>region: "${d.label}" · total: ${d.total}건 · days: [${d.vals.join(", ")}]</div>`;
    } else if (labMode === "grid") {
      labInspector.innerHTML = `<div>// CSS GRID SPEC<br>display: grid; grid-template-columns: repeat(7, 1fr); gap: 10px;<br>align-items: end; justify-items: center;</div>`;
    } else if (labMode === "code") {
      const snippet = `<div class="selection" role="group" aria-label="지역 선택">\n  <button aria-pressed="${labRegion === "all"}">전체</button>\n  <button aria-pressed="${labRegion === "seoul"}">서울</button>\n  <button aria-pressed="${labRegion === "gyeonggi"}">경기</button>\n</div>\n<output aria-live="polite">${d.label} ${d.total}건</output>`;
      labInspector.innerHTML = `<pre></pre>`;
      labInspector.querySelector("pre").textContent = snippet;
    } else if (labMode === "a11y") {
      labInspector.innerHTML = `
        <div class="a11y-list">
          <div class="a11y-item"><span>접근 가능한 이름 · 지역 선택</span><span class="ok">PASS</span></div>
          <div class="a11y-item"><span>aria-pressed · ${d.label} 선택됨</span><span class="ok">TRUE</span></div>
          <div class="a11y-item"><span>output · ${d.label} ${d.total}건</span><span class="ok">LIVE</span></div>
        </div>`;
    } else if (labMode === "responsive") {
      labInspector.innerHTML = `
        <div class="resp-control">
          <label for="widthRange">카드 너비 · <strong id="widthVal">${labWidth}</strong> px (container-type: inline-size)</label>
          <input id="widthRange" type="range" min="300" max="620" value="${labWidth}">
        </div>`;
      const range = document.getElementById("widthRange");
      const valEl = document.getElementById("widthVal");
      range.addEventListener("input", () => {
        labWidth = Number(range.value);
        valEl.textContent = labWidth;
        labHolder.style.maxWidth = labWidth + "px";
      });
    }
  }

  document.querySelectorAll("#dcSeg button").forEach((b) => {
    b.addEventListener("click", () => { labRegion = b.dataset.region; renderLab(); });
  });
  document.querySelectorAll(".lab-tab").forEach((t) => {
    t.addEventListener("click", () => {
      labMode = t.dataset.lab;
      document.querySelectorAll(".lab-tab").forEach((x) => x.classList.toggle("active", x === t));
      renderLab();
    });
  });
  renderLab();

  /* ---------- 8. Journey 4 Eras ---------- */
  const eraList = document.getElementById("eraList");
  if (eraList) {
    eraList.innerHTML = DATA.eras.map((era) => `
      <div class="era-row reveal">
        <div class="era-period">${era.period}</div>
        <div>
          <h3>${era.title}</h3>
          <p>${era.desc}</p>
        </div>
        <div class="era-thumbs">
          ${era.thumbs.map((th) => {
            const rel = `thumb/${pad3(th.id)}.webp`;
            return `<button class="era-thumb" data-work-id="${th.id}" title="${th.label}">
              <img src="${imgUrl(rel)}" alt="${th.label}" loading="lazy" onerror="imgFallback(this,'${rel}')">
            </button>`;
          }).join("")}
        </div>
      </div>
    `).join("");

    eraList.querySelectorAll(".era-thumb").forEach((btn) => {
      btn.addEventListener("click", () => openLightboxWorkId(Number(btn.dataset.workId)));
    });
  }

  /* ---------- 9. Modals: Archive (123), History Ledger (90), Lightbox ---------- */
  const archiveModal = document.getElementById("archiveModal");
  const archiveGrid = document.getElementById("archiveGrid");
  const archiveSearch = document.getElementById("archiveSearch");
  let archiveCat = "all";

  function renderArchive() {
    const q = (archiveSearch?.value || "").trim().toLowerCase();
    const list = DATA.works.filter((w) => {
      if (archiveCat !== "all" && w[3] !== archiveCat) return false;
      if (!q) return true;
      return `${w[1]} ${w[2]} ${w[4]} ${w[5]}`.toLowerCase().includes(q);
    });
    archiveGrid.innerHTML = list.map((w) => {
      const rel = `thumb/${pad3(w[0])}.webp`;
      return `
        <article class="a-card" data-work-id="${w[0]}">
          <div class="a-card-img">
            <img src="${imgUrl(rel)}" alt="${w[1]}" loading="lazy" onerror="imgFallback(this,'${rel}')">
          </div>
          <div class="a-card-info">
            <h4>${w[1]}</h4>
            <span>${w[2] || "BI"} · ${w[4]}</span>
          </div>
        </article>`;
    }).join("");
    archiveGrid.querySelectorAll(".a-card").forEach((c) => {
      c.addEventListener("click", () => openLightboxWorkId(Number(c.dataset.workId)));
    });
  }

  document.querySelectorAll("[data-open-archive]").forEach((b) => {
    b.addEventListener("click", () => { renderArchive(); archiveModal.showModal(); });
  });
  document.querySelectorAll("#archiveFilters .f-pill").forEach((p) => {
    p.addEventListener("click", () => {
      archiveCat = p.dataset.cat;
      document.querySelectorAll("#archiveFilters .f-pill").forEach((x) => x.classList.toggle("active", x === p));
      renderArchive();
    });
  });
  if (archiveSearch) archiveSearch.addEventListener("input", renderArchive);

  // History Modal
  const historyModal = document.getElementById("historyModal");
  const historyBody = document.getElementById("historyBody");
  const historySearch = document.getElementById("historySearch");
  function renderHistory() {
    const q = (historySearch?.value || "").trim().toLowerCase();
    const rows = DATA.history.filter((h) => !q || `${h[0]} ${h[1]} ${h[2]}`.toLowerCase().includes(q));
    historyBody.innerHTML = rows.map((h) => `
      <tr><td class="yr">${h[0]}</td><td>${h[1]}</td><td class="org">${h[2]}</td></tr>
    `).join("");
  }
  document.querySelectorAll("[data-open-history]").forEach((b) => {
    b.addEventListener("click", () => { renderHistory(); historyModal.showModal(); });
  });
  if (historySearch) historySearch.addEventListener("input", renderHistory);

  // Lightbox Modal
  const lbModal = document.getElementById("lbModal");
  const lbImg = document.getElementById("lbImg");
  const lbThumbs = document.getElementById("lbThumbs");
  const lbTitle = document.getElementById("lbTitle");
  const lbMeta = document.getElementById("lbMeta");
  const lbDesc = document.getElementById("lbDesc");
  const lbFocus = document.getElementById("lbFocus");
  const lbLinks = document.getElementById("lbLinks");

  function setLbImage(id) {
    const rel = `work/${pad3(id)}.webp`;
    delete lbImg.dataset.fbDone;
    lbImg.src = imgUrl(rel);
    lbImg.onerror = () => window.imgFallback(lbImg, rel);
    lbThumbs.querySelectorAll(".lb-thumb").forEach((t) => t.classList.toggle("active", Number(t.dataset.id) === id));
  }

  function openLightboxFeatured(idx) {
    const f = DATA.featured[idx];
    lbTitle.textContent = f.title;
    lbMeta.textContent = `${f.year} · ${f.kind} · ${f.client}`;
    lbDesc.textContent = f.desc;
    lbFocus.textContent = f.focus;
    lbLinks.innerHTML = `
      ${f.caseStudy ? `<a class="mini-btn accent" href="${f.caseStudy}" target="_blank" rel="noopener">케이스 스터디 ↗</a>` : ""}
      ${f.liveUrl ? `<a class="mini-btn" href="${f.liveUrl}" target="_blank" rel="noopener">사이트 방문 ↗</a>` : ""}
    `;
    lbThumbs.innerHTML = f.gallery.map((gid) => {
      const rel = `thumb/${pad3(gid)}.webp`;
      return `<button class="lb-thumb" data-id="${gid}"><img src="${imgUrl(rel)}" alt="" onerror="imgFallback(this,'${rel}')"></button>`;
    }).join("");
    lbThumbs.querySelectorAll(".lb-thumb").forEach((t) => t.addEventListener("click", () => setLbImage(Number(t.dataset.id))));
    setLbImage(f.gallery[0]);
    lbModal.showModal();
  }

  function openLightboxWorkId(id) {
    const w = DATA.works.find((x) => x[0] === id);
    if (!w) return;
    lbTitle.textContent = w[1];
    lbMeta.textContent = `${w[2] || "BI"} · ${w[4]}`;
    lbDesc.textContent = w[5] ? w[5].replace(/#/g, "").split(" ").filter(Boolean).join(" · ") : w[1];
    lbFocus.textContent = "";
    lbLinks.innerHTML = w[6] ? `<a class="mini-btn accent" href="${w[6]}" target="_blank" rel="noopener">사이트 방문 ↗</a>` : "";
    lbThumbs.innerHTML = "";
    setLbImage(id);
    lbModal.showModal();
  }

  document.querySelectorAll("dialog.modal").forEach((dlg) => {
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    dlg.querySelector(".modal-close")?.addEventListener("click", () => dlg.close());
  });

  /* ---------- 10. Copy Email Toast ---------- */
  const copyBtn = document.getElementById("copyEmail");
  const toast = document.getElementById("toast");
  if (copyBtn && toast) {
    copyBtn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText("danielcrayon9@gmail.com"); } catch (_) {}
      toast.classList.add("show");
      setTimeout(() => toast.classList.remove("show"), 2400);
    });
  }

  /* ---------- 11. Mobile Menu & Scroll Reveal ---------- */
  const mDrawer = document.getElementById("mDrawer");
  document.getElementById("mOpen")?.addEventListener("click", () => mDrawer.classList.add("open"));
  document.getElementById("mClose")?.addEventListener("click", () => mDrawer.classList.remove("open"));
  mDrawer?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => mDrawer.classList.remove("open")));

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
})();
