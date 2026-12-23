(function () {
  "use strict";

  const API_URL = "/api/index.php";
  let submissions = [];
  let currentUser = null;
  let debounceTimer = null;

  function norm(s) {
    return String(s || "").trim().toLowerCase().replace(/\s+/g, " ");
  }

  function findSubmissionByText(text) {
    const clean = norm(text);
    if (!clean) return null;
    for (let i = 0; i < submissions.length; i++) {
      const s = submissions[i];
      const names = [s.startupName, s.companyName].filter(Boolean);
      for (let j = 0; j < names.length; j++) {
        if (norm(names[j]) === clean) return s;
      }
    }
    return null;
  }

  function injectBusinessLinks() {
    if (!submissions.length) return;
    const headings = document.querySelectorAll("h2, h3, h4");
    headings.forEach(function (h) {
      const match = findSubmissionByText(h.textContent);
      if (!match || !match.id) return;
      const card = h.closest("div.rounded-2xl, div.rounded-3xl, article") || h.parentElement;
      if (!card) return;
      const targetHref = "/business/portfolio/?id=" + encodeURIComponent(match.id);
      const existingLink = card.querySelector('a[data-portfolio-link="1"]');
      if (existingLink) {
        if (existingLink.getAttribute("data-portfolio-id") !== String(match.id)) {
          existingLink.href = targetHref;
          existingLink.setAttribute("data-portfolio-id", String(match.id));
        }
        return;
      }
      h.setAttribute("data-portfolio-linked", "1");

      const link = document.createElement("a");
      link.href = targetHref;
      link.setAttribute("data-portfolio-link", "1");
      link.setAttribute("data-portfolio-id", String(match.id));
      link.textContent = "Lihat Portofolio →";
      link.style.cssText =
        "display:inline-flex;align-items:center;gap:4px;margin-top:10px;padding:6px 12px;" +
        "border-radius:10px;background:#0f3d64;color:#ffffff;font-size:12px;font-weight:600;" +
        "text-decoration:none;width:fit-content;";
      card.appendChild(link);
    });
  }

  function injectAkunShortcut() {
    if (!currentUser) return;
    if (document.querySelector('[data-portfolio-akun-card="1"]')) return;
    const main = document.querySelector("main") || document.body;
    if (!main) return;

    const myBiz = submissions.find(function (s) {
      const sameId = String(s.ownerId || "") && String(s.ownerId) === String(currentUser.id || "");
      const sameEmail = s.ownerEmail && currentUser.email && norm(s.ownerEmail) === norm(currentUser.email);
      return (sameId || sameEmail) && s.isPrimary;
    }) || submissions.find(function (s) {
      const sameId = String(s.ownerId || "") && String(s.ownerId) === String(currentUser.id || "");
      const sameEmail = s.ownerEmail && currentUser.email && norm(s.ownerEmail) === norm(currentUser.email);
      return sameId || sameEmail;
    });

    const href = myBiz
      ? "/business/portfolio/?id=" + encodeURIComponent(myBiz.id) + "&edit=1"
      : "/business/";

    const bar = document.createElement("div");
    bar.setAttribute("data-portfolio-akun-card", "1");
    bar.setAttribute("data-portfolio-linked", "1");
    bar.style.cssText =
      "max-width:768px;margin:16px auto 0;padding:16px 20px;border-radius:18px;" +
      "background:#eff6ff;border:1px solid #bfdbfe;display:flex;align-items:center;" +
      "justify-content:space-between;gap:12px;flex-wrap:wrap;";

    const info = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = "Portofolio Usaha Komunitas";
    title.style.cssText = "display:block;font-size:14px;color:#0f3d64;";
    const sub = document.createElement("span");
    sub.textContent = myBiz
      ? "Lengkapi katalog produk, galeri proyek, dan profil usaha " + (myBiz.startupName || myBiz.companyName || "Anda") + "."
      : "Daftarkan bisnis Anda terlebih dahulu untuk membuka halaman portofolio usaha.";
    sub.style.cssText = "font-size:12.5px;color:#52525b;";
    info.appendChild(title);
    info.appendChild(sub);

    const cta = document.createElement("a");
    cta.href = href;
    cta.textContent = "Kelola Portofolio Bisnis Saya";
    cta.style.cssText =
      "display:inline-flex;align-items:center;padding:9px 14px;border-radius:12px;" +
      "background:#0f3d64;color:#ffffff;font-size:12.5px;font-weight:600;text-decoration:none;";

    bar.appendChild(info);
    bar.appendChild(cta);
    main.insertBefore(bar, main.firstChild);
  }

  function runBridge() {
    const p = window.location.pathname || "";
    if (p.indexOf("/business/portfolio") === 0) return;
    if (p.indexOf("/business") === 0) {
      injectBusinessLinks();
    } else if (p.indexOf("/akun") === 0) {
      injectAkunShortcut();
    }
  }

  async function init() {
    try {
      const res = await fetch(API_URL, { credentials: "include" });
      const json = await res.json();
      currentUser = json.user || null;
      const data = json.data || json;
      submissions = Array.isArray(data.submissions) ? data.submissions : [];

      const observer = new MutationObserver(function () {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(function () {
          observer.disconnect();
          runBridge();
          observer.observe(document.body, { childList: true, subtree: true });
        }, 180);
      });
      runBridge();
      observer.observe(document.body, { childList: true, subtree: true });
    } catch (e) {
      // Fail silently so existing page behavior is never disrupted
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
