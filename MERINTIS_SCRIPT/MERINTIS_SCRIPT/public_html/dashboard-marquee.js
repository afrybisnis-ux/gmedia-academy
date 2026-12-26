(function () {
  "use strict";
  if (typeof window === "undefined") return;

  var COLORS = ["#0f3d64", "#2563eb", "#059669", "#d97706", "#e11d48", "#7c3aed", "#18181b"];
  var GENERIC_NAMES = {
    "": true,
    "-": true,
    "rintisan bisnis & kewirausahaan": true,
    "belum ada": true,
    "none": true,
    "n/a": true
  };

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
    if (document.getElementById("gm-dashboard-marquee-css")) return;
    var link = document.createElement("link");
    link.id = "gm-dashboard-marquee-css";
    link.rel = "stylesheet";
    link.href = "/dashboard-marquee.css?v=1";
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

  function extractMembers(payload) {
    var data = (payload && payload.data) || payload || {};
    var founders = Array.isArray(data.founders) ? data.founders : [];
    var users = Array.isArray(data.users) ? data.users : [];
    var source = founders.length > 0 ? founders : users;
    var list = [];
    var seen = {};

    source.forEach(function (item, idx) {
      if (!item || typeof item !== "object") return;
      var name = String(item.name || item.founderName || "").trim();
      if (!name || name.toLowerCase().indexOf("admin") !== -1) return;
      var key = name.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;

      var company = String(item.company || item.startupName || item.businessName || "").trim();
      if (GENERIC_NAMES[company.toLowerCase()]) company = "Anggota Komunitas";

      list.push({
        id: String(item.id || "mem-" + idx),
        name: name,
        role: String(item.role || item.position || "Pemilik Usaha").trim(),
        company: company || "Anggota Komunitas",
        entity: String(item.entityName || item.legalName || "").trim(),
        sector: String(item.sector || item.category || "Komunitas Bisnis").trim(),
        city: String(item.city || "Indonesia").trim(),
        avatarUrl: safeImg(item.avatarUrl || item.photoUrl || ""),
        verified: item.isVerified !== false
      });
    });

    if (list.length === 0) {
      return [
        { id: "fm-1", name: "Sancaka Chasyer", role: "CEO", company: "Lingkar Satwa Indonesia", entity: "PT Lingkar Satwa Indonesia", sector: "Agribisnis", city: "Surabaya", avatarUrl: "", verified: true },
        { id: "fm-2", name: "Zain Al Multazam", role: "CEO", company: "Peduly", entity: "PT Peduly Gotong Royong", sector: "Teknologi & Digital", city: "Surabaya", avatarUrl: "", verified: true },
        { id: "fm-3", name: "Kahfi Muhammad", role: "Managing Director", company: "Eventime Indonesia", entity: "CV Eventime Creative Media", sector: "Jasa & Agensi", city: "Yogyakarta", avatarUrl: "", verified: true },
        { id: "fm-4", name: "Arif Pratama", role: "Owner", company: "KargoCepat Nusantara", entity: "PT Solusi Rantai Distribusi", sector: "Logistik B2B", city: "Surabaya", avatarUrl: "", verified: true }
      ];
    }
    return list;
  }

  function extractBusinesses(payload) {
    var data = (payload && payload.data) || payload || {};
    var subs = Array.isArray(data.submissions) ? data.submissions : [];
    var list = [];
    var seen = {};

    subs.forEach(function (s, idx) {
      if (!s || typeof s !== "object") return;
      if (String(s.status || "").toLowerCase() !== "approved") return;
      var name = String(s.startupName || s.companyName || s.name || "").trim();
      if (!name || GENERIC_NAMES[name.toLowerCase()]) return;
      var key = name.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;

      list.push({
        id: String(s.id || "biz-" + idx),
        name: name,
        legalName: String(s.legalName || "").trim(),
        category: String(s.category || "Bisnis Anggota").trim(),
        city: String(s.city || "Indonesia").trim(),
        tagline: String(s.tagline || s.description || "Terbuka untuk kolaborasi B2B bersama anggota komunitas.").trim(),
        logoUrl: safeImg(s.logoUrl || ""),
        founderName: String(s.founderName || "Anggota MERINTIS").trim(),
        hasPortfolio: Boolean(s.id)
      });
    });

    if (list.length === 0) {
      return [
        { id: "", name: "Reebit", legalName: "PT REEBIT UNTUK WANITA", category: "Ritel & E-Commerce", city: "Jakarta Selatan", tagline: "Brand fashion dan wellness terkurasi untuk perempuan aktif.", logoUrl: "", founderName: "Tim Reebit", hasPortfolio: false },
        { id: "", name: "FUSIONIFY", legalName: "PT FUSIONIFY DIGITAL GROUP", category: "Teknologi & Digital", city: "Bandung", tagline: "Solusi perangkat lunak, sistem operasional, dan cloud bisnis.", logoUrl: "", founderName: "Tim FUSIONIFY", hasPortfolio: false },
        { id: "", name: "Peduly", legalName: "PT Peduly Gotong Royong", category: "Teknologi & Sosial", city: "Surabaya", tagline: "Platform kolaborasi sosial dan donasi transparan.", logoUrl: "", founderName: "Tim Peduly", hasPortfolio: false },
        { id: "", name: "KargoKita", legalName: "PT KargoKita Logistik Nusantara", category: "Logistik B2B", city: "Surabaya", tagline: "Pengiriman kargo darat antarkota Jawa-Bali untuk kebutuhan B2B.", logoUrl: "", founderName: "Tim KargoKita", hasPortfolio: false }
      ];
    }
    return list;
  }

  function renderMemberCard(m) {
    var color = pickColor(m.name);
    var avatarHtml = m.avatarUrl
      ? '<div class="gm-dm-avatar" style="background:' + color + '"><img class="gm-dm-avatar-img" src="' + esc(m.avatarUrl) + '" alt="' + esc(m.name) + '" loading="lazy" onerror="this.parentNode.textContent=\'' + esc(initials(m.name)) + '\'" /></div>'
      : '<div class="gm-dm-avatar" style="background:' + color + '">' + esc(initials(m.name)) + '</div>';

    return (
      '<a class="gm-dm-card" href="/network/">' +
        '<div>' +
          '<div class="gm-dm-head">' +
            avatarHtml +
            '<div class="gm-dm-title-wrap">' +
              '<h4 class="gm-dm-name"><span>' + esc(m.name) + '</span>' + (m.verified ? '<span class="gm-dm-check" title="Terverifikasi">✓</span>' : '') + '</h4>' +
              '<p class="gm-dm-sub">' + esc(m.role) + '</p>' +
            '</div>' +
          '</div>' +
          '<div class="gm-dm-box" style="margin-top:12px;">' +
            '<div class="gm-dm-box-title">' + esc(m.company) + '</div>' +
            '<div class="gm-dm-box-sub">' + esc(m.entity || m.sector) + '</div>' +
          '</div>' +
          '<div class="gm-dm-tags" style="margin-top:10px;">' +
            '<span class="gm-dm-tag gm-dm-tag-blue">' + esc(m.sector) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="gm-dm-foot">' +
          '<span class="gm-dm-city">📍 ' + esc(m.city) + '</span>' +
          '<span class="gm-dm-cta">Lihat Profil &rarr;</span>' +
        '</div>' +
      '</a>'
    );
  }

  function renderBusinessCard(b) {
    var color = pickColor(b.name);
    var href = b.hasPortfolio ? "/business/portfolio/?id=" + encodeURIComponent(b.id) : "/business/";
    var logoHtml = b.logoUrl
      ? '<div class="gm-dm-logo" style="background:#fff"><img class="gm-dm-logo-img" src="' + esc(b.logoUrl) + '" alt="' + esc(b.name) + '" loading="lazy" onerror="this.parentNode.style.background=\'' + color + '\';this.parentNode.textContent=\'' + esc(initials(b.name)) + '\'" /></div>'
      : '<div class="gm-dm-logo" style="background:' + color + '">' + esc(initials(b.name)) + '</div>';

    return (
      '<a class="gm-dm-card" href="' + esc(href) + '">' +
        '<div>' +
          '<div class="gm-dm-head">' +
            logoHtml +
            '<div class="gm-dm-title-wrap">' +
              '<h4 class="gm-dm-name"><span>' + esc(b.name) + '</span><span class="gm-dm-check" title="Terverifikasi">✓</span></h4>' +
              '<p class="gm-dm-sub">' + esc(b.legalName || b.founderName) + '</p>' +
            '</div>' +
          '</div>' +
          '<p class="gm-dm-tagline" style="margin-top:10px;">' + esc(b.tagline) + '</p>' +
          '<div class="gm-dm-tags" style="margin-top:10px;">' +
            '<span class="gm-dm-tag gm-dm-tag-blue">' + esc(b.category) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="gm-dm-foot">' +
          '<span class="gm-dm-city">📍 ' + esc(b.city) + '</span>' +
          '<span class="gm-dm-cta">' + (b.hasPortfolio ? "Portofolio &rarr;" : "Direktori &rarr;") + '</span>' +
        '</div>' +
      '</a>'
    );
  }

  function buildMarqueeViewport(id, itemsHtml, directionClass) {
    var wrap = document.createElement("div");
    wrap.id = id;
    wrap.className = "gm-dm-viewport";
    wrap.innerHTML =
      '<div class="gm-dm-track ' + directionClass + '">' +
        itemsHtml + itemsHtml +
      '</div>';
    return wrap;
  }

  function findSectionGridByHeading(keywords) {
    var main = document.querySelector("main");
    if (!main) return null;
    var headings = main.querySelectorAll("h2, h3");
    for (var i = 0; i < headings.length; i++) {
      var text = (headings[i].textContent || "").toLowerCase();
      var matched = keywords.some(function (kw) {
        return text.indexOf(kw) !== -1;
      });
      if (!matched) continue;
      var section = headings[i].closest("section") || headings[i].parentElement;
      // Walk up until we find a container that holds a .grid
      var cur = section;
      for (var depth = 0; depth < 4 && cur && cur !== main; depth++) {
        var grid = cur.querySelector(".grid");
        if (grid) return { container: cur, grid: grid };
        cur = cur.parentElement;
      }
    }
    return null;
  }

  function mountOnDashboard(members, businesses) {
    var paddedMembers = padItems(members, 6);
    var paddedBusinesses = padItems(businesses, 6);

    var memberHtml = paddedMembers.map(renderMemberCard).join("");
    var businessHtml = paddedBusinesses.map(renderBusinessCard).join("");

    // 1. Mount Member Marquee
    if (!document.getElementById("gm-dm-members-wrap")) {
      var memberTarget = findSectionGridByHeading([
        "founder & bisnis lokal",
        "pemilik usaha & bisnis anggota",
        "direktori founder",
        "direktori member",
        "member komunitas"
      ]);
      if (memberTarget && memberTarget.grid) {
        memberTarget.grid.classList.add("gm-dm-hidden-grid");
        var memberMarquee = buildMarqueeViewport("gm-dm-members-wrap", memberHtml, "gm-dm-track-left");
        memberTarget.grid.parentNode.insertBefore(memberMarquee, memberTarget.grid.nextSibling);
      }
    }

    // 2. Mount Business Marquee
    if (!document.getElementById("gm-dm-businesses-wrap")) {
      var bizTarget = findSectionGridByHeading([
        "sorotan bisnis member",
        "sorotan bisnis",
        "bisnis member",
        "etalase bisnis"
      ]);
      if (bizTarget && bizTarget.grid) {
        bizTarget.grid.classList.add("gm-dm-hidden-grid");
        var bizMarquee = buildMarqueeViewport("gm-dm-businesses-wrap", businessHtml, "gm-dm-track-right");
        bizTarget.grid.parentNode.insertBefore(bizMarquee, bizTarget.grid.nextSibling);
      }
    }
  }

  function init() {
    var path = window.location.pathname || "";
    if (path.indexOf("/dashboard") !== 0) return;

    ensureStylesheet();

    fetch("/api/index.php", { credentials: "include", headers: { Accept: "application/json" } })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (json) {
        var members = extractMembers(json);
        var businesses = extractBusinesses(json);

        var tryMount = function () {
          mountOnDashboard(members, businesses);
        };

        tryMount();

        // Keep mounted across React hydration/re-renders
        var observer = new MutationObserver(function () {
          if (!document.getElementById("gm-dm-members-wrap") || !document.getElementById("gm-dm-businesses-wrap")) {
            tryMount();
          }
        });
        observer.observe(document.body, { childList: true, subtree: true });
        setTimeout(function () {
          observer.disconnect();
        }, 12000);
      })
      .catch(function () {
        mountOnDashboard(extractMembers(null), extractBusinesses(null));
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(init, 200);
    });
  } else {
    setTimeout(init, 200);
  }
})();
