(() => {
  const CFG = window.FORMULARY_CONFIG || {};
  const CACHE_KEY = "chiayi_formulary_cache_v1";
  const SHEET_URL_KEY = "chiayi_formulary_sheet_url_v1";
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
    syncStatus: document.getElementById("syncStatus"),
    syncText: document.getElementById("syncText"),
    btnTheme: document.getElementById("btnTheme"),
    detailModal: document.getElementById("detailModal"),
    modalBadges: document.getElementById("modalBadges"),
    modalTitle: document.getElementById("modalTitle"),
    modalSubtitle: document.getElementById("modalSubtitle"),
    modalBody: document.getElementById("modalBody"),
    btnCloseModal: document.getElementById("btnCloseModal"),
    btnDataSource: document.getElementById("btnDataSource"),
    sourceModal: document.getElementById("sourceModal"),
    btnCloseSource: document.getElementById("btnCloseSource"),
    sheetUrlInput: document.getElementById("sheetUrlInput"),
    btnSaveSource: document.getElementById("btnSaveSource"),
    btnReloadData: document.getElementById("btnReloadData"),
    btnQrCode: document.getElementById("btnQrCode"),
    qrMiniBox: document.getElementById("qrMiniBox"),
    qrModal: document.getElementById("qrModal"),
    btnCloseQr: document.getElementById("btnCloseQr"),
    qrCodeBox: document.getElementById("qrCodeBox"),
    qrLocalHint: document.getElementById("qrLocalHint"),
    qrUrlInput: document.getElementById("qrUrlInput"),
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

  function setSyncState(mode, label) {
    el.syncStatus.classList.remove("offline", "error");
    if (mode === "offline") el.syncStatus.classList.add("offline");
    if (mode === "error") el.syncStatus.classList.add("error");
    el.syncText.textContent = label;
  }

  function getSheetUrl() {
    const saved = localStorage.getItem(SHEET_URL_KEY);
    if (saved !== null && saved.trim() !== "") return saved.trim();
    return (CFG.GOOGLE_SHEETS_CSV_URL || "").trim();
  }

  async function loadData() {
    const sheetUrl = getSheetUrl();
    const timeout = CFG.FETCH_TIMEOUT_MS || 6000;

    if (sheetUrl) {
      setSyncState("online", "雲端同步中...");
      try {
        const res = await fetchWithTimeout(sheetUrl, timeout);
        const csvText = await res.text();
        const items = parseCsv(csvText);
        if (items.length > 0) {
          allDrugs = items;
          localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ savedAt: new Date().toLocaleString("zh-TW"), items })
          );
          setSyncState("online", `Google Sheets 已同步 (${items.length})`);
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
            setSyncState("offline", `離線快取 (${cached.savedAt || "已快取"})`);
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
      const label = sheetUrl
        ? `雲端異常·已切本地備援 (${allDrugs.length})`
        : `本地 JSON (${allDrugs.length} 筆)`;
      setSyncState(sheetUrl ? "offline" : "online", label);
      onDataReady();
    } catch (err) {
      const fb = window.FORMULARY_FALLBACK_DATA;
      const fbItems = fb && Array.isArray(fb.items) ? fb.items : [];
      if (fbItems.length > 0) {
        allDrugs = fbItems.map(normalizeItem);
        const label = sheetUrl
          ? `雲端異常·離線備援 (${allDrugs.length})`
          : `離線模式 (${allDrugs.length} 筆)`;
        setSyncState(sheetUrl ? "offline" : "online", label);
        onDataReady();
        return;
      }
      console.error("無法載入處方集資料:", err);
      setSyncState("error", "資料載入失敗");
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
    if (d.high_alert) parts.push('<span class="badge badge-ham">高警訊 HAM</span>');
    if (d.nti) parts.push('<span class="badge badge-nti">狹窄治療 NTI</span>');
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

    el.modalBody.innerHTML = [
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

  function drawQrCanvas(container, url, size, quiet) {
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
      const cell = (size - quiet * 2) / count;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = "#0f172a";
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.isDark(r, c)) {
            ctx.fillRect(
              Math.floor(quiet + c * cell),
              Math.floor(quiet + r * cell),
              Math.ceil(cell),
              Math.ceil(cell)
            );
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
    drawQrCanvas(el.qrCodeBox, url, 240, 16);
  }

  function initMiniQrCode() {
    drawQrCanvas(el.qrMiniBox, window.location.href, 96, 4);
  }

  function openQrModal() {
    const currentUrl = window.location.href;
    el.qrUrlInput.value = currentUrl;
    const isLocal = /^(file:|https?:\/\/(localhost|127\.0\.0\.1))/i.test(currentUrl);
    el.qrLocalHint.classList.toggle("hidden", !isLocal);
    renderQrCode(currentUrl);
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

    el.btnDataSource.addEventListener("click", () => {
      el.sheetUrlInput.value = getSheetUrl();
      el.sourceModal.classList.remove("hidden");
    });
    el.btnCloseSource.addEventListener("click", () => el.sourceModal.classList.add("hidden"));
    el.sourceModal.addEventListener("click", (e) => {
      if (e.target === el.sourceModal) el.sourceModal.classList.add("hidden");
    });
    el.btnSaveSource.addEventListener("click", () => {
      localStorage.setItem(SHEET_URL_KEY, el.sheetUrlInput.value.trim());
      el.sourceModal.classList.add("hidden");
      loadData();
    });
    el.btnReloadData.addEventListener("click", () => {
      el.sourceModal.classList.add("hidden");
      loadData();
    });

    el.btnQrCode.addEventListener("click", openQrModal);
    el.btnCloseQr.addEventListener("click", closeQrModal);
    el.qrModal.addEventListener("click", (e) => {
      if (e.target === el.qrModal) closeQrModal();
    });
    el.qrUrlInput.addEventListener("input", () => {
      const val = el.qrUrlInput.value.trim();
      const isLocal = /^(file:|https?:\/\/(localhost|127\.0\.0\.1))/i.test(val);
      el.qrLocalHint.classList.toggle("hidden", !isLocal);
      renderQrCode(val);
    });
    el.btnCopyQrUrl.addEventListener("click", async () => {
      const text = el.qrUrlInput.value.trim();
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        el.btnCopyQrUrl.textContent = "已複製 ✓";
        setTimeout(() => {
          el.btnCopyQrUrl.textContent = "複製連結";
        }, 1800);
      } catch {
        el.qrUrlInput.select();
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
        el.sourceModal.classList.add("hidden");
        closeQrModal();
      }
    });
  }

  initTheme();
  initMiniQrCode();
  bindEvents();
  loadData();
})();
