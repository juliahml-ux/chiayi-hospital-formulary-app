(() => {
  const CFG = window.FORMULARY_CONFIG || {};
  const CACHE_KEY = "chiayi_formulary_cache_v1";
  const SYNC_META_KEY = "chiayi_formulary_sync_meta_v1";
  const THEME_KEY = "chiayi_formulary_theme_v1";
  const PAGE_SIZE = 80;

  let allDrugs = [];
  let filteredDrugs = [];
  let visibleLimit = PAGE_SIZE;
  let activeFilter = "all";

  const el = {
    searchInput: document.getElementById("searchInput"),
    btnClearSearch: document.getElementById("btnClearSearch"),
    groupSelect: document.getElementById("groupSelect"),
    filterChips: document.querySelectorAll(".filter-chip"),
    resultCount: document.getElementById("resultCount"),
    drugGrid: document.getElementById("drugGrid"),
    emptyState: document.getElementById("emptyState"),
    btnResetFilters: document.getElementById("btnResetFilters"),
    lastUpdatedText: document.getElementById("lastUpdatedText"),
    btnTheme: document.getElementById("btnTheme"),
    detailModal: document.getElementById("detailModal"),
    modalBadges: document.getElementById("modalBadges"),
    modalTitle: document.getElementById("modalTitle"),
    modalSubtitle: document.getElementById("modalSubtitle"),
    modalBody: document.getElementById("modalBody"),
    btnCloseModal: document.getElementById("btnCloseModal"),
    btnQrCode: document.getElementById("btnQrCode"),
    qrMiniBox: document.getElementById("qrMiniBox"),
    qrModal: document.getElementById("qrModal"),
    btnCloseQr: document.getElementById("btnCloseQr"),
    qrCodeBox: document.getElementById("qrCodeBox"),
    btnCopyQrUrl: document.getElementById("btnCopyQrUrl"),
    btnDownloadQr: document.getElementById("btnDownloadQr"),
  };

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isSafeHttpUrl(url) {
    if (!url) return false;
    return /^https?:\/\//i.test(url.trim());
  }

  function isTruthyFlag(val) {
    if (typeof val === "boolean") return val;
    const s = String(val ?? "").trim().toUpperCase();
    return s === "Y" || s === "YES" || s === "TRUE" || s === "1" || s === "是";
  }

  function normalizeItem(raw) {
    return {
      code: String(raw.code ?? "").trim(),
      brand_name: String(raw.brand_name ?? "").trim(),
      chinese_name: String(raw.chinese_name ?? "").trim(),
      rx: String(raw.rx ?? "").trim(),
      atc_code: String(raw.atc_code ?? "").trim(),
      atc_group_1: String(raw.atc_group_1 ?? "").trim(),
      atc_group_2: String(raw.atc_group_2 ?? "").trim(),
      atc_group_3: String(raw.atc_group_3 ?? "").trim(),
      sub_group: String(raw.sub_group ?? "").trim(),
      hepatic_adjust: isTruthyFlag(raw.hepatic_adjust),
      renal_adjust: isTruthyFlag(raw.renal_adjust),
      high_alert: isTruthyFlag(raw.high_alert),
      nti: isTruthyFlag(raw.nti),
      category: String(raw.category ?? "").trim(),
      indication: String(raw.indication ?? "").trim(),
      dosage: String(raw.dosage ?? "").trim(),
      ci: String(raw.ci ?? "").trim(),
      ae: String(raw.ae ?? "").trim(),
      note: String(raw.note ?? "").trim(),
      dispensing_note: String(raw.dispensing_note ?? "").trim(),
      image_url: String(raw.image_url ?? "").trim(),
      leaflet_url: String(raw.leaflet_url ?? "").trim(),
    };
  }

  /** RFC 4180 CSV 解析器（支援引號內逗號與換行） */
  function parseCsv(text) {
    const clean = text.replace(/^\uFEFF/, "");
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      const next = clean[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          field += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ",") {
          row.push(field);
          field = "";
        } else if (ch === "\r" && next === "\n") {
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
          i++;
        } else if (ch === "\n" || ch === "\r") {
          row.push(field);
          rows.push(row);
          row = [];
          field = "";
        } else {
          field += ch;
        }
      }
    }
    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }

    if (rows.length < 2) return [];
    const headers = rows[0].map((h) => h.trim());
    return rows
      .slice(1)
      .filter((r) => r.some((cell) => cell.trim() !== ""))
      .map((r) => {
        const obj = {};
        headers.forEach((h, idx) => {
          obj[h] = r[idx] ?? "";
        });
        return normalizeItem(obj);
      });
  }

  async function fetchWithTimeout(url, timeoutMs) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: ctrl.signal, cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res;
    } finally {
      clearTimeout(timer);
    }
  }

  function getTodayLocalDate() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  function resolveSheetUpdatedDate(csvText, fallbackMeta) {
    const hash = hashString(csvText);
    const metaDate = fallbackMeta && fallbackMeta.generated_at ? String(fallbackMeta.generated_at).slice(0, 10) : "";
    try {
      const prev = JSON.parse(localStorage.getItem(SYNC_META_KEY) || "null");
      if (prev && prev.hash === hash && prev.updatedDate) {
        return prev.updatedDate;
      }
      const nextDate = prev && prev.hash ? getTodayLocalDate() : (metaDate || getTodayLocalDate());
      localStorage.setItem(SYNC_META_KEY, JSON.stringify({ hash, updatedDate: nextDate }));
      return nextDate;
    } catch {
      return metaDate || getTodayLocalDate();
    }
  }

  function updateLastUpdatedDisplay(meta, overrideDate = "") {
    if (!el.lastUpdatedText) return;
    const cfgDate = (CFG.LAST_UPDATED || "").trim();
    const metaDate = meta && meta.generated_at ? String(meta.generated_at).slice(0, 10) : "";
    el.lastUpdatedText.textContent = overrideDate || cfgDate || metaDate || getTodayLocalDate();
  }

  function getSheetUrl() {
    return (CFG.GOOGLE_SHEETS_CSV_URL || "").trim();
  }

  async function loadData() {
    const sheetUrl = getSheetUrl();
    const timeout = CFG.FETCH_TIMEOUT_MS || 6000;
    const fallbackMeta = window.FORMULARY_FALLBACK_DATA && window.FORMULARY_FALLBACK_DATA.meta;
    updateLastUpdatedDisplay(fallbackMeta);

    if (sheetUrl) {
      try {
        const res = await fetchWithTimeout(sheetUrl, timeout);
        const csvText = await res.text();
        const items = parseCsv(csvText);
        if (items.length > 0) {
          allDrugs = items;
          const syncedDate = resolveSheetUpdatedDate(csvText, fallbackMeta);
          updateLastUpdatedDisplay(fallbackMeta, syncedDate);
          localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ savedAt: new Date().toLocaleString("zh-TW"), updatedDate: syncedDate, items })
          );
          onDataReady();
          return;
        }
      } catch (err) {
        console.warn("Google Sheets 同步失敗，嘗試切換離線快取或本地 JSON:", err);
      }

      // 嘗試讀取 localStorage 快取
      try {
        const cachedRaw = localStorage.getItem(CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (Array.isArray(cached.items) && cached.items.length > 0) {
            allDrugs = cached.items.map(normalizeItem);
            if (cached.updatedDate) updateLastUpdatedDisplay(fallbackMeta, cached.updatedDate);
            onDataReady();
            return;
          }
        }
      } catch (_) {}
    }

    // 本地 JSON 備援（HTTP fetch 優先，若為 file:// 直接雙擊開啟則自動改用內嵌 JS 備援）
    try {
      const localUrl = CFG.LOCAL_JSON_URL || "output/formulary.json";
      const res = await fetchWithTimeout(localUrl, timeout);
      const json = await res.json();
      const rawItems = Array.isArray(json) ? json : json.items || [];
      allDrugs = rawItems.map(normalizeItem);
      if (json && json.meta) updateLastUpdatedDisplay(json.meta);
      onDataReady();
    } catch (err) {
      const fb = window.FORMULARY_FALLBACK_DATA;
      const fbItems = fb && Array.isArray(fb.items) ? fb.items : [];
      if (fbItems.length > 0) {
        allDrugs = fbItems.map(normalizeItem);
        updateLastUpdatedDisplay(fb.meta);
        onDataReady();
        return;
      }
      console.error("無法載入處方集資料:", err);
      el.resultCount.textContent = "無法載入資料，請確認 Google Sheets CSV 網址或本地資料檔是否完整。";
    }
  }

  function populateGroupSelect() {
    const current = el.groupSelect.value;
    const groups = Array.from(
      new Set(allDrugs.map((d) => d.atc_group_1).filter(Boolean))
    );
    el.groupSelect.innerHTML = '<option value="">全部藥理大類 (ATC)</option>';
    groups.forEach((g) => {
      const opt = document.createElement("option");
      opt.value = g;
      opt.textContent = g;
      el.groupSelect.appendChild(opt);
    });
    if (groups.includes(current)) el.groupSelect.value = current;
  }

  function onDataReady() {
    populateGroupSelect();
    applyFilters(true);
  }

  function buildSearchHaystack(d) {
    return [
      d.brand_name,
      d.chinese_name,
      d.rx,
      d.code,
      d.atc_code,
      d.indication,
      d.atc_group_1,
      d.atc_group_2,
      d.sub_group,
    ]
      .join(" ")
      .toLowerCase();
  }

  function applyFilters(resetLimit = true) {
    if (resetLimit) visibleLimit = PAGE_SIZE;

    const query = el.searchInput.value.trim().toLowerCase();
    const tokens = query ? query.split(/\s+/).filter(Boolean) : [];
    const selectedGroup = el.groupSelect.value;

    el.btnClearSearch.classList.toggle("hidden", query.length === 0);

    filteredDrugs = allDrugs.filter((d) => {
      if (selectedGroup && d.atc_group_1 !== selectedGroup) return false;
      if (activeFilter === "hepatic" && !d.hepatic_adjust) return false;
      if (activeFilter === "renal" && !d.renal_adjust) return false;
      if (activeFilter === "ham" && !d.high_alert) return false;
      if (activeFilter === "nti" && !d.nti) return false;
      if (tokens.length > 0) {
        const hay = buildSearchHaystack(d);
        for (const tk of tokens) {
          if (!hay.includes(tk)) return false;
        }
      }
      return true;
    });

    renderCards(tokens.length > 0);
  }

  function renderBadges(d) {
    const parts = [];
    if (d.high_alert) parts.push('<span class="badge badge-ham">高警訊</span>');
    if (d.nti) parts.push('<span class="badge badge-nti">狹窄治療</span>');
    if (d.hepatic_adjust) parts.push('<span class="badge badge-hepatic">肝調整</span>');
    if (d.renal_adjust) parts.push('<span class="badge badge-renal">腎調整</span>');
    if (d.category) parts.push(`<span class="badge badge-preg">孕婦: ${escapeHtml(d.category)}</span>`);
    return parts.join("");
  }

  function renderCards(isSearching) {
    const total = filteredDrugs.length;
    el.resultCount.textContent = `共找到 ${total} 筆藥品（總品項 ${allDrugs.length} 筆）`;

    if (total === 0) {
      el.drugGrid.innerHTML = "";
      el.emptyState.classList.remove("hidden");
      return;
    }
    el.emptyState.classList.add("hidden");

    const showList = isSearching ? filteredDrugs : filteredDrugs.slice(0, visibleLimit);
    const html = showList
      .map((d, idx) => {
        const title = d.chinese_name
          ? `${escapeHtml(d.brand_name)}（${escapeHtml(d.chinese_name)}）`
          : escapeHtml(d.brand_name);
        return `
        <article class="drug-card" data-idx="${idx}" tabindex="0" role="button" aria-label="檢視 ${escapeHtml(d.brand_name)}">
          <div class="card-top">
            <h3 class="drug-name">${title}</h3>
            ${d.code ? `<span class="drug-code">${escapeHtml(d.code)}</span>` : ""}
          </div>
          <div class="badges-row">${renderBadges(d)}</div>
          <p class="drug-rx"><strong>Rx:</strong> ${escapeHtml(d.rx || d.note || "（詳見內文）")}</p>
          ${d.dosage ? `<p class="drug-dosage-preview"><strong>Dosage:</strong> ${escapeHtml(d.dosage)}</p>` : ""}
          <div class="card-footer">
            <span>${escapeHtml(d.atc_code ? `ATC: ${d.atc_code}` : "ATC: -")}</span>
            <span>${escapeHtml(d.sub_group || d.atc_group_2 || "")}</span>
          </div>
        </article>`;
      })
      .join("");

    const loadMoreHtml =
      !isSearching && total > visibleLimit
        ? `<div style="grid-column: 1 / -1; text-align: center; padding: 1rem;">
             <button id="btnLoadMore" class="secondary-btn" type="button">
               顯示更多（尚有 ${total - visibleLimit} 筆）
             </button>
           </div>`
        : "";

    el.drugGrid.innerHTML = html + loadMoreHtml;

    el.drugGrid.querySelectorAll(".drug-card").forEach((card) => {
      const open = () => openDetailModal(showList[Number(card.dataset.idx)]);
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });

    const btnMore = document.getElementById("btnLoadMore");
    if (btnMore) {
      btnMore.addEventListener("click", () => {
        visibleLimit += PAGE_SIZE;
        renderCards(false);
      });
    }
  }

  function sectionHtml(label, value, extraClass = "") {
    if (!value) return "";
    return `
      <div class="detail-section ${extraClass}">
        <div class="detail-label">${escapeHtml(label)}</div>
        <div class="detail-value">${escapeHtml(value)}</div>
      </div>`;
  }

  function openDetailModal(d) {
    if (!d) return;
    el.modalBadges.innerHTML = renderBadges(d);
    el.modalTitle.textContent = d.chinese_name
      ? `${d.brand_name}（${d.chinese_name}）`
      : d.brand_name;

    const subParts = [
      d.code ? `院內碼：${d.code}` : "",
      d.atc_code ? `ATC：${d.atc_code}` : "",
      d.atc_group_1,
      d.atc_group_2,
    ].filter(Boolean);
    el.modalSubtitle.textContent = subParts.join(" ｜ ");

    const links = [];
    if (isSafeHttpUrl(d.image_url)) {
      links.push(`<a class="link-btn" href="${escapeHtml(d.image_url)}" target="_blank" rel="noopener noreferrer">藥品外觀圖</a>`);
    }
    if (isSafeHttpUrl(d.leaflet_url)) {
      links.push(`<a class="link-btn" href="${escapeHtml(d.leaflet_url)}" target="_blank" rel="noopener noreferrer">檢視仿單連結</a>`);
    }

    const pregNoteHtml = d.category
      ? `<p class="preg-note">孕婦分級 ${escapeHtml(d.category)}：依原處方集標示，FDA 已於 2015 年改採 PLLR 敘述制</p>`
      : "";

    el.modalBody.innerHTML = [
      pregNoteHtml,
      sectionHtml("藥理分類路徑", [d.atc_group_1, d.atc_group_2, d.atc_group_3, d.sub_group].filter(Boolean).join(" > ")),
      sectionHtml("成分及規格 (Rx)", d.rx),
      sectionHtml("適應症 (Indication)", d.indication),
      sectionHtml("標準用法用量 (Dosage)", d.dosage),
      sectionHtml("使用禁忌 (CI)", d.ci, d.ci ? "alert-danger" : ""),
      sectionHtml("副作用 (AE)", d.ae),
      sectionHtml("注意事項 (Note)", d.note),
      sectionHtml("調劑／給藥注意 (磨粉、避光、配伍)", d.dispensing_note),
      links.length ? `<div class="detail-links">${links.join("")}</div>` : "",
    ].join("");

    el.detailModal.classList.remove("hidden");
    el.btnCloseModal.focus();
  }

  function closeDetailModal() {
    el.detailModal.classList.add("hidden");
  }

  function getShareUrl() {
    const pub = (CFG.PUBLIC_URL || "").trim();
    return pub || window.location.href;
  }

  function drawQrCanvas(container, url, targetSize, quietModules) {
    if (!container) return false;
    container.innerHTML = "";
    const text = String(url || "").trim();
    if (!text) {
      container.innerHTML = '<span class="help-text">請輸入網址以產生 QR Code</span>';
      return false;
    }
    if (typeof window.qrcode !== "function") {
      container.innerHTML = '<span class="help-text">QR Code 模組尚未載入</span>';
      return false;
    }
    try {
      const qr = window.qrcode(0, "M");
      qr.addData(text);
      qr.make();
      const count = qr.getModuleCount();
      // 使用嚴格整數倍像素繪製，避免非整數取整造成黑白方塊缺口或被侵蝕
      const totalModules = count + quietModules * 2;
      const cell = Math.max(2, Math.floor(targetSize / totalModules));
      const quiet = quietModules * cell;
      const actualSize = count * cell + quiet * 2;
      const canvas = document.createElement("canvas");
      canvas.width = actualSize;
      canvas.height = actualSize;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, actualSize, actualSize);
      ctx.fillStyle = "#000000";
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.isDark(r, c)) {
            ctx.fillRect(quiet + c * cell, quiet + r * cell, cell, cell);
          }
        }
      }
      container.appendChild(canvas);
      return true;
    } catch {
      container.innerHTML = '<span class="help-text">網址過長或格式不支援，無法產生 QR Code</span>';
      return false;
    }
  }

  function renderQrCode(url) {
    drawQrCanvas(el.qrCodeBox, url, 280, 4);
  }

  function initMiniQrCode() {
    drawQrCanvas(el.qrMiniBox, getShareUrl(), 120, 2);
  }

  function openQrModal() {
    renderQrCode(getShareUrl());
    el.qrModal.classList.remove("hidden");
    el.btnCloseQr.focus();
  }

  function closeQrModal() {
    el.qrModal.classList.add("hidden");
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      el.btnTheme.textContent = "☀️ 淺色";
    }
    el.btnTheme.addEventListener("click", () => {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      if (isDark) {
        document.documentElement.removeAttribute("data-theme");
        localStorage.setItem(THEME_KEY, "light");
        el.btnTheme.textContent = "🌙 深色";
      } else {
        document.documentElement.setAttribute("data-theme", "dark");
        localStorage.setItem(THEME_KEY, "dark");
        el.btnTheme.textContent = "☀️ 淺色";
      }
    });
  }

  function bindEvents() {
    el.searchInput.addEventListener("input", () => applyFilters(true));
    el.btnClearSearch.addEventListener("click", () => {
      el.searchInput.value = "";
      applyFilters(true);
      el.searchInput.focus();
    });
    el.groupSelect.addEventListener("change", () => applyFilters(true));
    el.filterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        el.filterChips.forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        activeFilter = chip.dataset.filter || "all";
        applyFilters(true);
      });
    });
    el.btnResetFilters.addEventListener("click", () => {
      el.searchInput.value = "";
      el.groupSelect.value = "";
      activeFilter = "all";
      el.filterChips.forEach((c) => c.classList.toggle("active", c.dataset.filter === "all"));
      applyFilters(true);
    });

    el.btnCloseModal.addEventListener("click", closeDetailModal);
    el.detailModal.addEventListener("click", (e) => {
      if (e.target === el.detailModal) closeDetailModal();
    });

    el.btnQrCode.addEventListener("click", openQrModal);
    el.btnCloseQr.addEventListener("click", closeQrModal);
    el.qrModal.addEventListener("click", (e) => {
      if (e.target === el.qrModal) closeQrModal();
    });
    el.btnCopyQrUrl.addEventListener("click", async () => {
      const text = getShareUrl();
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        el.btnCopyQrUrl.textContent = "已複製 ✓";
        setTimeout(() => {
          el.btnCopyQrUrl.textContent = "複製連結";
        }, 1800);
      } catch {
        window.prompt("請複製以下連結：", text);
      }
    });
    el.btnDownloadQr.addEventListener("click", () => {
      const canvas = el.qrCodeBox.querySelector("canvas");
      if (!canvas) return;
      const link = document.createElement("a");
      link.download = "chiayi-formulary-qrcode.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeDetailModal();
        closeQrModal();
      }
    });
  }

  initTheme();
  initMiniQrCode();
  bindEvents();
  loadData();
})();
