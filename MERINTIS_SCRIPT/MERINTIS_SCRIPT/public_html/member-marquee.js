(function () {
  if (typeof window === "undefined") return;

  var COLORS = ["#2563eb", "#e11d48", "#9333ea", "#059669", "#d97706", "#27272a"];
  var GENERIC_NAMES = {
    "": true,
    "-": true,
    "rintisan bisnis & kewirausahaan": true,
    "belum ada": true,
    "none": true,
    "n/a": true
  };

  var FALLBACK_BUSINESSES = [
    {
      id: "fb-1",
      name: "Folk Youth Education",
      legalName: "PT Folk Youth Education",
      category: "Pendidikan & Pelatihan",
      city: "Malang",
      tagline: "Inkubator soft-skill dan kepemimpinan pemuda dengan kurikulum praktis berbasis proyek industri.",
      logoUrl: "",
      websiteUrl: "https://folkyouth.id",
      founderName: "Tim Folk Youth"
    },
    {
      id: "fb-2",
      name: "Peduly",
      legalName: "PT. Peduly Gotong Royong",
      category: "Teknologi, Software & AI",
      city: "Surabaya",
      tagline: "Platform donasi dan crowdfunding sosial berbasis teknologi transparansi.",
      logoUrl: "",
      websiteUrl: "https://peduly.com",
      founderName: "Tim Peduly"
    },
    {
      id: "fb-3",
      name: "Reebit",
      legalName: "PT REEBIT UNTUK WANITA",
      category: "Ritel & E-Commerce",
      city: "Jakarta Selatan",
      tagline: "Brand fashion dan wellness terkurasi untuk perempuan aktif di kota-kota besar.",
      logoUrl: "",
      websiteUrl: "https://reebit.co.id",
      founderName: "Tim Reebit"
    },
    {
      id: "fb-4",
      name: "FUSIONIFY",
      legalName: "PT FUSIONIFY DIGITAL GROUP",
      category: "Teknologi, Software & AI",
      city: "Bandung",
      tagline: "Agensi rekayasa perangkat lunak dan arsitektur cloud enterprise untuk klien multinasional.",
      logoUrl: "",
      websiteUrl: "https://fusionify.tech",
      founderName: "Tim FUSIONIFY"
    },
    {
      id: "fb-5",
      name: "KargoKita",
      legalName: "PT KargoKita Logistik Nusantara",
      category: "Logistik & Rantai Pasok",
      city: "Jakarta Barat",
      tagline: "Optimalisasi rute truk antarkota Jawa-Bali dengan sistem marketplace B2B.",
      logoUrl: "",
      websiteUrl: "https://kargokita.id",
      founderName: "Tim KargoKita"
    }
  ];

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function initials(name) {
    var words = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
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

  function safeUrl(raw) {
    var t = String(raw || "").trim();
    if (!t) return "";
    var low = t.toLowerCase();
    if (low.indexOf("javascript:") === 0 || low.indexOf("data:") === 0) return "";
    var candidate = /^https?:\/\//i.test(t) ? t : "https://" + t;
    try {
      var u = new URL(candidate);
      if (u.protocol === "http:" || u.protocol === "https:") {
        return u.toString().replace(/\/$/, "");
      }
    } catch (e) {}
    return "";
  }

  function extractBusinesses(payload) {
    var data = (payload && payload.data) || payload || {};
    var subs = Array.isArray(data.submissions) ? data.submissions : [];
    var users = Array.isArray(data.users) ? data.users : [];
    var list = [];
    var seen = {};

    subs.forEach(function (s, idx) {
      if (!s || s.status !== "approved") return;
      var name = String(s.startupName || s.companyName || "").trim();
      if (!name) return;
      var key = name.toLowerCase();
      seen[key] = true;
      list.push({
        id: String(s.id || "sub-" + idx),
        name: name,
        legalName: String(s.legalName || "").trim(),
        category: String(s.category || s.businessModel || "Bisnis Member").trim(),
        city: String(s.city || s.stage || "Indonesia").trim(),
        tagline: String(s.tagline || s.description || "Usaha member aktif di ekosistem GMEDIA Academy.").trim(),
        logoUrl: String(s.logoUrl || "").trim(),
        websiteUrl: safeUrl(s.website),
        founderName: String(s.founderName || "Member Founder").trim()
      });
    });

    users.forEach(function (u, idx) {
      if (!u) return;
      var co = String(u.company || "").trim();
      var key = co.toLowerCase();
      if (!co || GENERIC_NAMES[key] || seen[key]) return;
      seen[key] = true;
      list.push({
        id: "usr-" + (u.id || idx),
        name: co,
        legalName: "",
        category: String(u.sector || "Bisnis Member").trim(),
        city: String(u.city || "Indonesia").trim(),
        tagline: String(u.bio || "Usaha member aktif dalam jaringan kolaborasi GMEDIA Academy.").trim(),
        logoUrl: String(u.businessLogoUrl || "").trim(),
        websiteUrl: safeUrl(u.website),
        founderName: String(u.name || "Member Founder").trim()
      });
    });

    var liveCount = list.length;
    if (list.length < 6) {
      FALLBACK_BUSINESSES.forEach(function (fb) {
        if (!seen[fb.name.toLowerCase()]) {
          seen[fb.name.toLowerCase()] = true;
          list.push(fb);
        }
      });
    }

    return { items: list, liveCount: liveCount };
  }

  function padTrack(arr, minLen) {
    if (!arr.length) return [];
    var out = [];
    while (out.length < minLen) {
      for (var i = 0; i < arr.length; i++) out.push(arr[i]);
    }
    return out;
  }

  function renderCard(b) {
    var color = pickColor(b.name);
    var init = initials(b.name);
    var logoHtml = b.logoUrl
      ? '<div class="gm-biz-logo-wrap"><img class="gm-biz-logo-img" src="' + esc(b.logoUrl) + '" alt="Logo ' + esc(b.name) + '" loading="lazy" onerror="this.parentNode.outerHTML=\'<div class=gm-biz-initials style=background:' + color + '>' + esc(init) + '</div>\'"/></div>'
      : '<div class="gm-biz-initials" style="background:' + color + '">' + esc(init) + "</div>";

    var linkHtml = b.websiteUrl
      ? '<a class="gm-biz-link" href="' + esc(b.websiteUrl) + '" target="_blank" rel="noopener noreferrer">Website &rarr;</a>'
      : '<a class="gm-biz-link" href="/business/">Direktori &rarr;</a>';

    return (
      '<article class="gm-biz-card">' +
      '<div>' +
      '<div class="gm-biz-top">' +
      logoHtml +
      '<div class="gm-biz-meta">' +
      '<div class="gm-biz-name-row"><h3 class="gm-biz-name">' + esc(b.name) + '</h3><span class="gm-biz-verified" title="Terverifikasi">&#10004;</span></div>' +
      '<p class="gm-biz-legal">' + esc(b.legalName || b.category) + "</p>" +
      "</div></div>" +
      '<div class="gm-biz-pills" style="margin-top:0.65rem">' +
      '<span class="gm-biz-pill">' + esc(b.category) + "</span>" +
      '<span class="gm-biz-pill">' + esc(b.city) + "</span>" +
      "</div>" +
      '<p class="gm-biz-tagline" style="margin-top:0.6rem">' + esc(b.tagline) + "</p>" +
      "</div>" +
      '<div class="gm-biz-footer">' +
      '<span class="gm-biz-founder">Oleh <strong>' + esc(b.founderName) + "</strong></span>" +
      linkHtml +
      "</div>" +
      "</article>"
    );
  }

  function buildTrack(items, trackClass) {
    var copy = '<div class="gm-marquee-copy">' + items.map(renderCard).join("") + "</div>";
    var hiddenCopy = '<div class="gm-marquee-copy" aria-hidden="true">' + items.map(renderCard).join("") + "</div>";
    return '<div class="gm-marquee-group gm-marquee-mask"><div class="' + trackClass + '">' + copy + hiddenCopy + "</div></div>";
  }

  function mountMarquee(result) {
    if (document.getElementById("bisnis-member")) return;
    var items = result.items;
    var topSeed = [];
    var bottomSeed = [];
    items.forEach(function (it, idx) {
      if (idx % 2 === 0) topSeed.push(it);
      else bottomSeed.push(it);
    });
    var topRow = padTrack(topSeed, 6);
    var bottomRow = padTrack(bottomSeed.length ? bottomSeed : topSeed, 6);

    var section = document.createElement("section");
    section.id = "bisnis-member";
    section.className = "gm-marquee-section";
    section.innerHTML =
      '<div class="gm-marquee-header">' +
      "<div>" +
      '<div class="gm-marquee-eyebrow"><span class="gm-marquee-dot"></span><span>Ekosistem Bisnis Member</span></div>' +
      '<h2 class="gm-marquee-title">Usaha &amp; Startup Member GMEDIA Academy</h2>' +
      '<p class="gm-marquee-subtitle" id="gm-marquee-subtitle">' +
      (result.liveCount > 0
        ? esc(result.liveCount + " bisnis member terkurasi &amp; mitra aktif lintas sektor yang siap berkolaborasi.")
        : "Portofolio usaha terkurasi dari member aktif lintas sektor di Indonesia.") +
      "</p>" +
      "</div>" +
      '<div class="gm-marquee-header-actions">' +
      '<div class="gm-marquee-search-wrap">' +
      '<span class="gm-marquee-search-icon" aria-hidden="true">&#128269;</span>' +
      '<input type="search" id="gm-marquee-search" class="gm-marquee-search-input" placeholder="Cari bisnis, kategori, kota..." autocomplete="off" autocapitalize="none" autocorrect="off" enterkeyhint="search" aria-label="Cari bisnis member"/>' +
      '<button type="button" id="gm-marquee-clear" class="gm-marquee-search-clear" aria-label="Hapus pencarian">&times;</button>' +
      "</div>" +
      '<a class="gm-marquee-cta" href="/business/">Lihat Direktori &rarr;</a>' +
      "</div>" +
      "</div>" +
      '<div id="gm-marquee-stage">' +
      '<div class="gm-marquee-rows">' +
      buildTrack(topRow, "gm-marquee-track-left") +
      buildTrack(bottomRow, "gm-marquee-track-right") +
      "</div>" +
      "</div>";

    var defaultMarqueeHtml = section.querySelector("#gm-marquee-stage").innerHTML;
    var defaultSubtitle = section.querySelector("#gm-marquee-subtitle").innerHTML;
    var searchInput = section.querySelector("#gm-marquee-search");
    var clearBtn = section.querySelector("#gm-marquee-clear");
    var stage = section.querySelector("#gm-marquee-stage");
    var subtitleEl = section.querySelector("#gm-marquee-subtitle");

    function applyFilter() {
      var q = String(searchInput.value || "").trim().toLowerCase();
      clearBtn.style.display = q ? "inline-flex" : "none";
      if (!q) {
        stage.innerHTML = defaultMarqueeHtml;
        subtitleEl.innerHTML = defaultSubtitle;
        return;
      }

      var matched = items.filter(function (b) {
        var hay = [b.name, b.legalName, b.category, b.city, b.tagline, b.founderName]
          .join(" ")
          .toLowerCase();
        return hay.indexOf(q) !== -1;
      });

      subtitleEl.textContent =
        'Menampilkan ' + matched.length + ' bisnis cocok untuk "' + searchInput.value.trim() + '"';

      if (matched.length === 0) {
        stage.innerHTML =
          '<div style="padding:0 1.5rem"><div class="gm-marquee-empty">' +
          '<p>Tidak ada bisnis yang cocok dengan kata kunci <strong>"' + esc(searchInput.value.trim()) + '"</strong>.</p>' +
          '<button type="button" class="gm-marquee-cta" id="gm-marquee-reset">Reset Pencarian</button>' +
          "</div></div>";
        var resetBtn = stage.querySelector("#gm-marquee-reset");
        if (resetBtn) {
          resetBtn.addEventListener("click", function () {
            searchInput.value = "";
            applyFilter();
            searchInput.focus();
          });
        }
        return;
      }

      stage.innerHTML =
        '<div class="gm-marquee-results-grid">' + matched.map(renderCard).join("") + "</div>";
    }

    searchInput.addEventListener("input", applyFilter);
    clearBtn.addEventListener("click", function () {
      searchInput.value = "";
      applyFilter();
      searchInput.focus();
    });

    var anchor = document.getElementById("direktori");
    if (anchor && anchor.parentNode) {
      var hostSection = anchor.closest("section") || anchor.parentNode;
      if (hostSection && hostSection.parentNode) {
        hostSection.parentNode.insertBefore(section, hostSection.nextSibling);
        return;
      }
    }

    var mainEl = document.querySelector("main");
    if (mainEl) {
      mainEl.insertBefore(section, mainEl.children[1] || null);
    }
  }

  function ensureStylesheet() {
    if (document.getElementById("gm-marquee-css")) return;
    var link = document.createElement("link");
    link.id = "gm-marquee-css";
    link.rel = "stylesheet";
    link.href = "/member-marquee.css?v=5";
    document.head.appendChild(link);
  }

  function hideRemovedSections() {
    var targets = document.querySelectorAll(
      'section[aria-label="Ringkasan Kapabilitas Platform"], section#fitur'
    );
    targets.forEach(function (el) {
      el.style.display = "none";
      el.setAttribute("aria-hidden", "true");
    });
  }

  function init() {
    if (window.location.pathname !== "/" && window.location.pathname !== "/index.html") {
      return;
    }

    ensureStylesheet();
    hideRemovedSections();

    fetch("/api/index.php", { headers: { Accept: "application/json" } })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (json) {
        mountMarquee(extractBusinesses(json));
      })
      .catch(function () {
        mountMarquee(extractBusinesses(null));
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      setTimeout(init, 250);
    });
  } else {
    setTimeout(init, 250);
  }
})();
