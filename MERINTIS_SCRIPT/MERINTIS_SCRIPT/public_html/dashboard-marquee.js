(function () {
  "use strict";
  if (typeof window === "undefined") return;

  var COLORS = ["#02539e", "#0f3d64", "#2563eb", "#059669", "#d97706", "#e11d48", "#7c3aed"];

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function initials(name) {
    var words = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
    return String(name || "MB").trim().slice(0, 2).toUpperCase() || "MB";
  }

  function pickColor(seed) {
    var h = 0;
    var s = String(seed || "");
    for (var i = 0; i < s.length; i++) {
      h = (h * 31 + s.charCodeAt(i)) >>> 0;
    }
    return COLORS[h % COLORS.length];
  }

  function safeImg(raw) {
    var t = String(raw || "").trim();
    if (!t) return "";
    if (t.indexOf("/uploads/") === 0 || t.indexOf("/") === 0) return t;
    if (/^https?:\/\//i.test(t)) return t;
    return "";
  }

  function ensureStylesheet() {
    var existing = document.getElementById("gm-dashboard-marquee-css");
    if (existing) {
      if (existing.getAttribute("href") !== "/dashboard-marquee.css?v=2") {
        existing.setAttribute("href", "/dashboard-marquee.css?v=2");
      }
      return;
    }
    var link = document.createElement("link");
    link.id = "gm-dashboard-marquee-css";
    link.rel = "stylesheet";
    link.href = "/dashboard-marquee.css?v=2";
    document.head.appendChild(link);
  }

  function padItems(items, minCount) {
    if (!items || items.length === 0) return [];
    var out = items.slice();
    while (out.length < minCount) {
      out = out.concat(items);
    }
    return out;
  }

  function sampleDiverseMembers(founders, maxCount) {
    if (!Array.isArray(founders) || founders.length === 0) return [];
    var byBatch = {};
    founders.forEach(function (f) {
      if (!f || !f.name) return;
      var b = String(f.batch || 1);
      if (!byBatch[b]) byBatch[b] = [];
      byBatch[b].push(f);
    });
    var keys = Object.keys(byBatch).sort(function (a, b) { return Number(a) - Number(b); });
    var result = [];
    var round = 0;
    while (result.length < maxCount) {
      var added = false;
      for (var i = 0; i < keys.length && result.length < maxCount; i++) {
        var bucket = byBatch[keys[i]];
        if (bucket[round]) {
          result.push(bucket[round]);
          added = true;
        }
      }
      if (!added) break;
      round++;
    }
    return result;
  }

  function extractMembers(payload) {
    var data = (payload && payload.data) || payload || {};
    var founders = Array.isArray(data.founders) ? data.founders : [];
    var picked = sampleDiverseMembers(founders, 20);
    return picked.map(function (f, idx) {
      return {
        id: String(f.id || "m-" + idx),
        name: String(f.name || "Anggota").trim(),
        role: String(f.role || f.position || "Founder Bisnis / Wirausaha").trim(),
        company: String(f.company || "Rintisan Bisnis & Kewirausahaan").trim(),
        sector: String(f.sector || f.roleCategory || "Business & Sales").trim(),
        city: String(f.city || "Yogyakarta").trim(),
        batch: Number(f.batch || 1),
        initials: String(f.initials || initials(f.name || "")).toUpperCase(),
        verified: f.isVerified !== false
      };
    });
  }

  function extractBusinesses(payload) {
    var data = (payload && payload.data) || payload || {};
    var subs = Array.isArray(data.submissions) ? data.submissions : [];
    var founders = Array.isArray(data.founders) ? data.founders : [];
    var list = [];
    var seen = {};

    subs.forEach(function (s, idx) {
      if (!s || String(s.status || "").toLowerCase() !== "approved") return;
      var name = String(s.startupName || s.companyName || "").trim();
      if (!name) return;
      seen[name.toLowerCase()] = true;
      list.push({
        id: String(s.id || "sub-" + idx),
        name: name,
        owner: String(s.founderName || "Anggota").trim(),
        batch: Number(s.batch || 8),
        sector: String(s.category || "Bisnis Anggota").trim(),
        city: String(s.city || "Yogyakarta").trim(),
        logoUrl: safeImg(s.logoUrl || ""),
        href: "/business/portfolio/?id=" + encodeURIComponent(String(s.id))
      });
    });

    var sampled = sampleDiverseMembers(founders, 18);
    sampled.forEach(function (f, idx) {
      var name = String(f.company || "Rintisan Bisnis & Kewirausahaan").trim();
      var owner = String(f.name || "Anggota").trim();
      var key = (name + "|" + owner).toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      list.push({
        id: String(f.id || "fb-" + idx),
        name: name,
        owner: owner,
        batch: Number(f.batch || 1),
        sector: String(f.sector || f.roleCategory || "Business & Sales").trim(),
        city: String(f.city || "Yogyakarta").trim(),
        logoUrl: "",
        href: "/business/"
      });
    });

    return list;
  }

  function extractBatches(payload) {
    var data = (payload && payload.data) || payload || {};
    var batches = Array.isArray(data.batches) ? data.batches : [];
    var founders = Array.isArray(data.founders) ? data.founders : [];
    var counts = {};
    founders.forEach(function (f) {
      var b = Number(f && f.batch);
      if (b) counts[b] = (counts[b] || 0) + 1;
    });
    return batches.map(function (b) {
      var num = Number(b.batchNumber || 0);
      return {
        batchNumber: num,
        period: String(b.period || "").trim(),
        status: String(b.status || "Alumni Lulus").trim(),
        count: counts[num] || 0
      };
    });
  }

  function renderMemberCard(m) {
    var color = pickColor(m.name);
    return (
      '<a class="gm-dm-card" href="/network/">' +
        '<div>' +
          '<div class="gm-dm-top-badges">' +
            '<span class="gm-dm-pill-navy">BATCH ' + esc(m.batch) + '</span>' +
            '<span class="gm-dm-pill-green">Member Aktif</span>' +
          '</div>' +
          '<div class="gm-dm-head" style="margin-top:12px;">' +
            '<div class="gm-dm-avatar" style="background:' + color + '">' + esc(m.initials) + '</div>' +
            '<div class="gm-dm-title-wrap">' +
              '<h4 class="gm-dm-name"><span>' + esc(m.name) + '</span>' + (m.verified ? '<span class="gm-dm-check">✓</span>' : '') + '</h4>' +
              '<p class="gm-dm-sub">' + esc(m.role) + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="gm-dm-box" style="margin-top:12px;">' +
            '<div class="gm-dm-box-title">' + esc(m.company) + '</div>' +
            '<div class="gm-dm-box-sub">' + esc(m.sector) + '</div>' +
          '</div>' +
          '<div class="gm-dm-tags" style="margin-top:10px;">' +
            '<span class="gm-dm-tag">' + esc(m.sector) + '</span>' +
            '<span class="gm-dm-tag">📍 ' + esc(m.city) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="gm-dm-btn-full">Lihat Kohort Batch ' + esc(m.batch) + '</div>' +
      '</a>'
    );
  }

  function renderBusinessCard(b) {
    var color = pickColor(b.name + b.owner);
    var logoHtml = b.logoUrl
      ? '<div class="gm-dm-logo" style="background:#fff"><img class="gm-dm-logo-img" src="' + esc(b.logoUrl) + '" alt="' + esc(b.name) + '" loading="lazy" onerror="this.parentNode.style.background=\'' + color + '\';this.parentNode.textContent=\'' + esc(initials(b.name)) + '\'" /></div>'
      : '<div class="gm-dm-logo" style="background:' + color + '">' + esc(initials(b.owner || b.name)) + '</div>';

    return (
      '<a class="gm-dm-card" href="' + esc(b.href) + '">' +
        '<div>' +
          '<div class="gm-dm-head">' +
            logoHtml +
            '<div class="gm-dm-title-wrap">' +
              '<h4 class="gm-dm-name"><span>' + esc(b.name) + '</span></h4>' +
              '<p class="gm-dm-sub">' + esc(b.owner) + ' • Batch ' + esc(b.batch) + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="gm-dm-tags" style="margin-top:12px;">' +
            '<span class="gm-dm-tag gm-dm-tag-blue">BATCH ' + esc(b.batch) + '</span>' +
            '<span class="gm-dm-tag">' + esc(b.sector) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="gm-dm-btn-primary">Lihat Bisnis</div>' +
      '</a>'
    );
  }

  function renderBatchCard(b) {
    var isActive = b.status.toLowerCase().indexOf("aktif") !== -1 || b.status.toLowerCase().indexOf("buka") !== -1;
    return (
      '<a class="gm-dm-batch-card" href="/network/">' +
        '<div class="gm-dm-top-badges">' +
          '<span class="gm-dm-pill-navy">BATCH ' + esc(b.batchNumber) + '</span>' +
          '<span class="' + (isActive ? "gm-dm-pill-amber" : "gm-dm-pill-green") + '">' + esc(b.status) + '</span>' +
        '</div>' +
        '<div class="gm-dm-batch-meta">' + esc(b.count) + ' Peserta</div>' +
        '<div class="gm-dm-batch-period">' + esc(b.period || "GMEDIA Academy") + '</div>' +
      '</a>'
    );
  }

  function buildMarqueeViewport(id, itemsHtml, trackClass, whiteBg) {
    var wrap = document.createElement("div");
    wrap.id = id;
    wrap.className = "gm-dm-viewport" + (whiteBg ? " gm-dm-viewport-white" : "");
    wrap.innerHTML =
      '<div class="gm-dm-track ' + trackClass + '">' +
        itemsHtml + itemsHtml +
      '</div>';
    return wrap;
  }

  function findSectionAndListByExactHeading(phrases) {
    var main = document.querySelector("main");
    if (!main) return null;
    var headings = main.querySelectorAll("h2");
    for (var i = 0; i < headings.length; i++) {
      var text = (headings[i].textContent || "").toLowerCase().trim();
      var matched = phrases.some(function (p) {
        return text.indexOf(p) !== -1;
      });
      if (!matched) continue;

      // Walk up to the section wrapper that contains both the header and the card list
      var cur = headings[i].parentElement;
      for (var d = 0; d < 4 && cur && cur !== main; d++) {
        // Look for a direct or nested card list container (overflow-x-auto or grid) that does NOT contain the heading itself
        var candidates = cur.querySelectorAll("div");
        for (var j = 0; j < candidates.length; j++) {
          var cand = candidates[j];
          if (cand.contains(headings[i])) continue;
          var cls = String(cand.className || "");
          if (
            cls.indexOf("overflow-x-auto") !== -1 ||
            cls.indexOf("grid-cols-") !== -1 ||
            cls.indexOf("grid-flow-col") !== -1
          ) {
            return { section: cur, listEl: cand };
          }
        }
        cur = cur.parentElement;
      }
    }
    return null;
  }

  function mountAll(members, businesses, batches) {
    // 1. Founder & Alumni Pelatihan -> auto-scroll LEFT
    if (members.length > 0 && !document.getElementById("gm-dm-members-wrap")) {
      var mTarget = findSectionAndListByExactHeading([
        "founder & alumni pelatihan",
        "founder & bisnis lokal",
        "pemilik usaha & bisnis anggota"
      ]);
      if (mTarget && mTarget.listEl) {
        mTarget.listEl.classList.add("gm-dm-hidden-orig");
        var mHtml = padItems(members, 8).map(renderMemberCard).join("");
        var mWrap = buildMarqueeViewport("gm-dm-members-wrap", mHtml, "gm-dm-track-members", false);
        mTarget.listEl.parentNode.insertBefore(mWrap, mTarget.listEl.nextSibling);
      }
    }

    // 2. Sorotan Bisnis Member Real -> auto-scroll RIGHT
    if (businesses.length > 0 && !document.getElementById("gm-dm-businesses-wrap")) {
      var bTarget = findSectionAndListByExactHeading([
        "sorotan bisnis member real",
        "sorotan bisnis member"
      ]);
      if (bTarget && bTarget.listEl) {
        bTarget.listEl.classList.add("gm-dm-hidden-orig");
        var bHtml = padItems(businesses, 8).map(renderBusinessCard).join("");
        var bWrap = buildMarqueeViewport("gm-dm-businesses-wrap", bHtml, "gm-dm-track-businesses", false);
        bTarget.listEl.parentNode.insertBefore(bWrap, bTarget.listEl.nextSibling);
      }
    }

    // 3. Data Member Per Batch (Batch 1 s/d Batch 10) -> auto-scroll LEFT
    if (batches.length > 0 && !document.getElementById("gm-dm-batches-wrap")) {
      var batchTarget = findSectionAndListByExactHeading([
        "data member per batch"
      ]);
      if (batchTarget && batchTarget.listEl) {
        batchTarget.listEl.classList.add("gm-dm-hidden-orig");
        var batchHtml = padItems(batches, 10).map(renderBatchCard).join("");
        var batchWrap = buildMarqueeViewport("gm-dm-batches-wrap", batchHtml, "gm-dm-track-batches", true);
        batchTarget.listEl.parentNode.insertBefore(batchWrap, batchTarget.listEl.nextSibling);
      }
    }
  }

  function init() {
    var path = window.location.pathname || "";
    if (path.indexOf("/dashboard") !== 0) return;

    ensureStylesheet();

    fetch("/api/index.php", { credentials: "include", headers: { Accept: "application/json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (json) {
        var members = extractMembers(json);
        var businesses = extractBusinesses(json);
        var batches = extractBatches(json);

        var tryMount = function () {
          mountAll(members, businesses, batches);
        };

        tryMount();

        var observer = new MutationObserver(function () {
          if (
            !document.getElementById("gm-dm-members-wrap") ||
            !document.getElementById("gm-dm-businesses-wrap") ||
            !document.getElementById("gm-dm-batches-wrap")
          ) {
            tryMount();
          }
        });
        observer.observe(document.body, { childList: true, subtree: true });
        setTimeout(function () { observer.disconnect(); }, 15000);
      })
      .catch(function () {});
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(init, 200); });
  } else {
    setTimeout(init, 200);
  }
})();
