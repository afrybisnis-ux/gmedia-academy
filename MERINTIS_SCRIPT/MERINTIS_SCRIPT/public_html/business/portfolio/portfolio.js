(function () {
  "use strict";

  const API_URL = "/api/index.php";
  let appState = {
    currentUser: null,
    submissions: [],
    founders: [],
    business: null,
  };

  function escapeHtml(val) {
    return String(val == null ? "" : val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\x22/g, "&quot;")
      .replace(/\x27/g, "&#39;");
  }

  function isHttpUrl(s) {
    const lower = String(s || "").toLowerCase();
    return lower.startsWith("http://") || lower.startsWith("https://");
  }

  function safeUrl(url) {
    const s = String(url || "").trim();
    if (!s) return "";
    if (s.startsWith("/uploads/")) return s;
    if (isHttpUrl(s)) return s;
    return "";
  }

  function formatWaUrl(rawWa, brandName) {
    const digits = String(rawWa || "").replace(/[^0-9]/g, "");
    if (!digits) return "";
    const normalized = digits.startsWith("0") ? "62" + digits.slice(1) : digits;
    const text = encodeURIComponent("Halo " + (brandName || "tim") + ", saya melihat portofolio usaha Anda di Komunitas Bisnis GMEDIA Academy.");
    return "https://wa.me/" + normalized + "?text=" + text;
  }

  function showToast(msg) {
    const el = document.getElementById("pf-toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      el.hidden = true;
    }, 3400);
  }

  function isOwnerOrAdmin(user, biz) {
    if (!user || !biz) return false;
    if (user.role === "admin" || user.role === "super_admin") return true;
    if (String(biz.ownerId || "") && String(biz.ownerId) === String(user.id || "")) return true;
    if (biz.ownerEmail && user.email && String(biz.ownerEmail).toLowerCase() === String(user.email).toLowerCase()) return true;
    return false;
  }

  function isBizOwner(user, biz) {
    if (!user || !biz) return false;
    if (String(biz.ownerId || "") && String(biz.ownerId) === String(user.id || "")) return true;
    if (biz.ownerEmail && user.email && String(biz.ownerEmail).toLowerCase() === String(user.email).toLowerCase()) return true;
    return false;
  }

  async function apiGet() {
    const res = await fetch(API_URL, { credentials: "include" });
    return res.json();
  }

  async function apiPost(payload) {
    const res = await fetch(API_URL, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok || json.status === "error") {
      throw new Error(json.message || "Permintaan gagal diproses.");
    }
    return json;
  }

  function renderNav() {
    const authBtn = document.getElementById("pf-nav-auth-btn");
    if (!authBtn) return;
    if (appState.currentUser) {
      authBtn.href = "/akun/";
      authBtn.textContent = appState.currentUser.name || "Akun Saya";
      authBtn.className = "pf-btn pf-btn-outline";
    } else {
      authBtn.href = "/login/";
      authBtn.textContent = "Masuk Member";
      authBtn.className = "pf-btn pf-btn-primary";
    }
  }

  function renderNotFound() {
    const root = document.getElementById("portfolio-root");
    root.innerHTML =
      '<div class="pf-card pf-empty">' +
        '<h2>Bisnis tidak ditemukan</h2>' +
        '<p>Portofolio usaha yang kamu cari tidak tersedia atau tautannya belum lengkap.</p>' +
        '<a href="/business/" class="pf-btn pf-btn-primary" style="margin-top:12px;">Kembali ke Direktori Bisnis</a>' +
      '</div>';
  }

  function renderPortfolio() {
    renderNav();
    const biz = appState.business;
    const user = appState.currentUser;
    const root = document.getElementById("portfolio-root");

    if (!biz) {
      renderNotFound();
      return;
    }

    const brand = biz.startupName || biz.companyName || "Usaha Member";
    document.title = brand + " — Portofolio Usaha";
    const initials = brand.slice(0, 2).toUpperCase();
    const canEdit = isOwnerOrAdmin(user, biz);
    const ownerSelf = isBizOwner(user, biz);

    const logoSrc = safeUrl(biz.logoUrl);
    const customBannerSrc = safeUrl(biz.bannerUrl);
    const effectiveBannerSrc = customBannerSrc || "/business/portfolio/default-banner.svg";
    const logoHtml = logoSrc
      ? '<img class="pf-logo pf-logo-overlap" src="' + escapeHtml(logoSrc) + '" alt="' + escapeHtml(brand) + '" />'
      : '<div class="pf-logo pf-logo-overlap">' + escapeHtml(initials) + '</div>';

    const bannerHtml =
      '<div class="pf-banner">' +
        '<img class="pf-banner-img" src="' + escapeHtml(effectiveBannerSrc) + '" alt="Banner ' + escapeHtml(brand) + '" />' +
        '<div class="pf-banner-scrim"></div>' +
        (canEdit
          ? '<button type="button" class="pf-btn pf-banner-edit-btn" id="btn-edit-banner">' +
              (customBannerSrc ? 'Ganti Banner' : '+ Ganti Banner Bisnis') +
            '</button>'
          : '') +
      '</div>';

    const highlights = Array.isArray(biz.highlights) ? biz.highlights : [];
    const catalogItems = Array.isArray(biz.catalogItems) ? biz.catalogItems : [];
    const portfolioItems = Array.isArray(biz.portfolioItems) ? biz.portfolioItems : [];
    const endorsements = Array.isArray(biz.endorsements) ? biz.endorsements : [];

    // Action Bar: strict member-login-first gate
    let actionBarHtml = "";
    if (!user) {
      actionBarHtml =
        '<div class="pf-guest-gate">' +
          '<div class="pf-guest-gate-text">' +
            '<strong>Masuk sebagai Member untuk Melihat Kontak Bisnis &amp; Mengajukan Kolaborasi</strong>' +
            '<span>Nomor WhatsApp bisnis, email resmi, pengajuan kolaborasi B2B, dan fitur endorsement khusus untuk member komunitas yang sudah login.</span>' +
          '</div>' +
          '<a href="/login/" class="pf-btn pf-btn-primary">Masuk Sekarang</a>' +
        '</div>';
    } else {
      const waHref = formatWaUrl(biz.whatsappBusiness, brand);
      const webHref = safeUrl(biz.website);
      const igHandle = String(biz.instagramBusiness || "").trim();
      const igHref = igHandle
        ? (isHttpUrl(igHandle) ? igHandle : "https://instagram.com/" + igHandle.replace(/^@/, ""))
        : "";
      const ttHandle = String(biz.tiktokBusiness || "").trim();
      const ttHref = ttHandle
        ? (isHttpUrl(ttHandle) ? ttHandle : "https://tiktok.com/@" + ttHandle.replace(/^@/, ""))
        : "";

      actionBarHtml =
        '<div class="pf-action-group">' +
          (!ownerSelf && biz.ownerId ? '<button type="button" class="pf-btn pf-btn-primary" id="btn-open-collab">Ajukan Kolaborasi B2B</button>' : '') +
          (waHref ? '<a href="' + escapeHtml(waHref) + '" target="_blank" rel="noopener noreferrer" class="pf-btn pf-btn-emerald">Hubungi WA Bisnis</a>' : '') +
          (biz.emailBusiness ? '<a href="mailto:' + escapeHtml(biz.emailBusiness) + '" class="pf-btn pf-btn-outline">Email Bisnis</a>' : '') +
        '</div>' +
        '<div class="pf-action-group">' +
          (webHref ? '<a href="' + escapeHtml(webHref) + '" target="_blank" rel="noopener noreferrer" class="pf-btn pf-btn-outline">Website ↗</a>' : '') +
          (igHref ? '<a href="' + escapeHtml(igHref) + '" target="_blank" rel="noopener noreferrer" class="pf-btn pf-btn-outline">Instagram ↗</a>' : '') +
          (ttHref ? '<a href="' + escapeHtml(ttHref) + '" target="_blank" rel="noopener noreferrer" class="pf-btn pf-btn-outline">TikTok ↗</a>' : '') +
        '</div>';
    }

    // Catalog Section
    let catalogHtml = "";
    if (catalogItems.length > 0) {
      catalogHtml =
        '<section class="pf-card">' +
          '<h2 class="pf-section-title">Katalog Produk &amp; Layanan <span>' + catalogItems.length + ' item</span></h2>' +
          '<div class="pf-grid-3">' +
            catalogItems.map(function (c) {
              return (
                '<div class="pf-item-card">' +
                  '<strong>' + escapeHtml(c.name) + '</strong>' +
                  (c.price ? '<div class="pf-item-price">' + escapeHtml(c.price) + '</div>' : '') +
                  (c.description ? '<p class="pf-desc" style="font-size:13px;">' + escapeHtml(c.description) + '</p>' : '') +
                '</div>'
              );
            }).join("") +
          '</div>' +
        '</section>';
    }

    // Portfolio Projects Section
    const projectsBody = portfolioItems.length > 0
      ? '<div class="pf-grid-2">' +
          portfolioItems.map(function (p) {
            const pImg = safeUrl(p.imageUrl);
            const pUrl = safeUrl(p.projectUrl);
            return (
              '<article class="pf-project-card">' +
                (pImg ? '<img class="pf-project-img" src="' + escapeHtml(pImg) + '" alt="' + escapeHtml(p.title) + '" />' : '') +
                '<div class="pf-project-body">' +
                  '<strong>' + escapeHtml(p.title) + '</strong>' +
                  '<div class="pf-project-meta">' +
                    escapeHtml([p.clientName, p.year].filter(Boolean).join(" • ") || "Proyek Portofolio") +
                  '</div>' +
                  (p.resultSummary ? '<p class="pf-project-result">' + escapeHtml(p.resultSummary) + '</p>' : '') +
                  (pUrl ? '<a href="' + escapeHtml(pUrl) + '" target="_blank" rel="noopener noreferrer" class="pf-btn pf-btn-outline" style="margin-top:8px;align-self:flex-start;">Lihat Detail Proyek ↗</a>' : '') +
                '</div>' +
              '</article>'
            );
          }).join("") +
        '</div>'
      : '<div class="pf-empty">Belum ada studi kasus atau proyek yang diunggah.' +
          (canEdit ? ' Klik <strong>Edit Portofolio Usaha</strong> untuk menambahkan proyek pertama Anda.' : '') +
        '</div>';

    // Endorsement Section
    const myEndorsement = user
      ? endorsements.find(function (e) { return String(e.authorUserId) === String(user.id); })
      : null;

    const endorsementListHtml = endorsements.length > 0
      ? '<div class="pf-endorsement-list">' +
          endorsements.map(function (e) {
            const canDelete = user && (
              String(e.authorUserId) === String(user.id) ||
              ownerSelf ||
              user.role === "admin" ||
              user.role === "super_admin"
            );
            return (
              '<div class="pf-endorsement-item">' +
                '<div class="pf-endorsement-head">' +
                  '<div>' +
                    '<div class="pf-endorsement-author">' + escapeHtml(e.authorName || "Member") + '</div>' +
                    '<div class="pf-endorsement-company">' + escapeHtml(e.authorCompany || "Komunitas Bisnis") + (e.createdAt ? ' • ' + escapeHtml(e.createdAt) : '') + '</div>' +
                  '</div>' +
                  (canDelete ? '<button type="button" class="pf-btn pf-btn-danger-ghost btn-del-end" data-end-id="' + escapeHtml(e.id) + '">Hapus</button>' : '') +
                '</div>' +
                '<p class="pf-desc" style="font-size:13.5px;">' + escapeHtml(e.message) + '</p>' +
              '</div>'
            );
          }).join("") +
        '</div>'
      : '<div class="pf-empty">Belum ada endorsement dari sesama member komunitas.</div>';

    let endorsementFormHtml = "";
    if (user && !ownerSelf) {
      endorsementFormHtml =
        '<form id="pf-endorsement-form" class="pf-form-box">' +
          '<label class="pf-label" for="pf-endorsement-msg">' +
            (myEndorsement ? 'Perbarui Endorsement Anda untuk ' + escapeHtml(brand) : 'Beri Endorsement untuk ' + escapeHtml(brand)) +
          '</label>' +
          '<textarea id="pf-endorsement-msg" class="pf-textarea" maxlength="300" placeholder="Ceritakan pengalaman bekerja sama atau keunggulan usaha ini (minimal 10 karakter)...">' +
            escapeHtml(myEndorsement ? myEndorsement.message : "") +
          '</textarea>' +
          '<div style="margin-top:10px;display:flex;justify-content:flex-end;">' +
            '<button type="submit" class="pf-btn pf-btn-primary">' + (myEndorsement ? 'Simpan Perubahan' : 'Kirim Endorsement') + '</button>' +
          '</div>' +
        '</form>';
    }

    root.innerHTML =
      '<section class="pf-card pf-card-hero">' +
        bannerHtml +
        '<div class="pf-hero-body">' +
          '<div class="pf-hero-top">' +
            '<div class="pf-hero-identity">' +
              logoHtml +
              '<div>' +
                '<h1 class="pf-title">' + escapeHtml(brand) + '</h1>' +
                '<div class="pf-legal">' +
                  escapeHtml([biz.legalName, biz.founderName ? "Founder: " + biz.founderName : ""].filter(Boolean).join(" • ")) +
                '</div>' +
                (biz.tagline ? '<p class="pf-tagline">' + escapeHtml(biz.tagline) + '</p>' : '') +
                '<div class="pf-badges">' +
                  (biz.category ? '<span class="pf-badge pf-badge-blue">' + escapeHtml(biz.category) + '</span>' : '') +
                  (biz.city ? '<span class="pf-badge">' + escapeHtml(biz.city) + '</span>' : '') +
                  (biz.foundedYear ? '<span class="pf-badge">Berdiri ' + escapeHtml(biz.foundedYear) + '</span>' : '') +
                  (biz.teamSize ? '<span class="pf-badge">Tim: ' + escapeHtml(biz.teamSize) + '</span>' : '') +
                  (biz.businessModel ? '<span class="pf-badge pf-badge-green">' + escapeHtml(biz.businessModel) + '</span>' : '') +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="pf-hero-tools">' +
              '<button type="button" class="pf-btn pf-btn-outline" id="btn-share-link">Bagikan Link</button>' +
              (canEdit ? '<button type="button" class="pf-btn pf-btn-primary" id="btn-edit-portfolio">Edit Portofolio Usaha</button>' : '') +
            '</div>' +
          '</div>' +
          '<div class="pf-action-bar">' + actionBarHtml + '</div>' +
        '</div>' +
      '</section>' +

      '<section class="pf-card">' +
        '<h2 class="pf-section-title">Tentang Usaha &amp; Pencapaian</h2>' +
        '<p class="pf-desc">' + escapeHtml(biz.description || "Belum ada deskripsi usaha.") + '</p>' +
        (highlights.length > 0
          ? '<div class="pf-highlights">' +
              highlights.map(function (h) {
                return '<span class="pf-highlight-chip">✓ ' + escapeHtml(h) + '</span>';
              }).join("") +
            '</div>'
          : '') +
      '</section>' +

      catalogHtml +

      '<section class="pf-card">' +
        '<h2 class="pf-section-title">Portofolio Proyek &amp; Studi Kasus <span>' + portfolioItems.length + '/6</span></h2>' +
        projectsBody +
      '</section>' +

      '<section class="pf-card">' +
        '<h2 class="pf-section-title">Endorsement Member Komunitas <span>' + endorsements.length + '</span></h2>' +
        endorsementListHtml +
        endorsementFormHtml +
      '</section>';

    bindPageEvents();
  }

  function bindPageEvents() {
    const shareBtn = document.getElementById("btn-share-link");
    if (shareBtn) {
      shareBtn.addEventListener("click", function () {
        const shareUrl = window.location.origin + "/business/portfolio/?id=" + encodeURIComponent(appState.business.id);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareUrl).then(function () {
            showToast("Link portofolio berhasil disalin!");
          }).catch(function () {
            showToast("Link: " + shareUrl);
          });
        } else {
          showToast("Link: " + shareUrl);
        }
      });
    }

    const editBtn = document.getElementById("btn-edit-portfolio");
    if (editBtn) {
      editBtn.addEventListener("click", openEditModal);
    }

    const editBannerBtn = document.getElementById("btn-edit-banner");
    if (editBannerBtn) {
      editBannerBtn.addEventListener("click", openEditModal);
    }

    const collabBtn = document.getElementById("btn-open-collab");
    if (collabBtn) {
      collabBtn.addEventListener("click", openCollabModal);
    }

    const endForm = document.getElementById("pf-endorsement-form");
    if (endForm) {
      endForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const msg = (document.getElementById("pf-endorsement-msg").value || "").trim();
        if (msg.length < 10) {
          showToast("Pesan endorsement minimal 10 karakter.");
          return;
        }
        try {
          const res = await apiPost({
            action: "add_endorsement",
            businessId: appState.business.id,
            message: msg,
          });
          syncFromApiData(res.data);
          renderPortfolio();
          showToast("Endorsement berhasil disimpan!");
        } catch (err) {
          showToast(err.message);
        }
      });
    }

    document.querySelectorAll(".btn-del-end").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        const endId = btn.getAttribute("data-end-id");
        try {
          const res = await apiPost({
            action: "delete_endorsement",
            businessId: appState.business.id,
            endorsementId: endId,
          });
          syncFromApiData(res.data);
          renderPortfolio();
          showToast("Endorsement dihapus.");
        } catch (err) {
          showToast(err.message);
        }
      });
    });
  }

  function closeModal() {
    document.getElementById("pf-modal-backdrop").hidden = true;
    document.getElementById("pf-modal-content").innerHTML = "";
  }

  function openCollabModal() {
    const biz = appState.business;
    const modal = document.getElementById("pf-modal-content");
    modal.innerHTML =
      '<div class="pf-modal-head">' +
        '<h2>Ajukan Kolaborasi B2B</h2>' +
        '<button type="button" class="pf-btn pf-btn-ghost" id="btn-close-modal">✕</button>' +
      '</div>' +
      '<form id="pf-collab-form" class="pf-form-grid">' +
        '<div class="pf-form-full">' +
          '<label class="pf-label">Tipe Kerja Sama</label>' +
          '<select id="cf-type" class="pf-select">' +
            '<option value="Supplier / Vendor">Supplier / Vendor</option>' +
            '<option value="Reseller / Distributor">Reseller / Distributor</option>' +
            '<option value="Joint Project">Joint Project</option>' +
            '<option value="Jasa / Agency">Jasa / Agency</option>' +
            '<option value="Co-Founder / Equity">Co-Founder / Equity</option>' +
          '</select>' +
        '</div>' +
        '<div class="pf-form-full">' +
          '<label class="pf-label">Peran / Topik Penawaran</label>' +
          '<input id="cf-role" class="pf-input" required placeholder="Misal: Penawaran vendor packaging / kerja sama distribusi" />' +
        '</div>' +
        '<div class="pf-form-full">' +
          '<label class="pf-label">Ringkasan Proposal Singkat</label>' +
          '<textarea id="cf-idea" class="pf-textarea" required placeholder="Jelaskan bentuk kolaborasi yang diinginkan..."></textarea>' +
        '</div>' +
        '<div class="pf-form-full" style="display:flex;justify-content:flex-end;gap:8px;">' +
          '<button type="button" class="pf-btn pf-btn-outline" id="btn-cancel-modal">Batal</button>' +
          '<button type="submit" class="pf-btn pf-btn-primary">Kirim Pengajuan</button>' +
        '</div>' +
      '</form>';

    document.getElementById("pf-modal-backdrop").hidden = false;
    document.getElementById("btn-close-modal").onclick = closeModal;
    document.getElementById("btn-cancel-modal").onclick = closeModal;

    function renderBannerPreview() {
      const prev = document.getElementById("ef-banner-preview");
      const removeBtn = document.getElementById("btn-remove-banner");
      if (!prev) return;
      if (draftBannerUrl) {
        prev.innerHTML = '<img src="' + escapeHtml(draftBannerUrl) + '" alt="Preview Banner Bisnis" />';
        prev.style.padding = "0";
        if (removeBtn) removeBtn.hidden = false;
      } else {
        prev.innerHTML = '<span>Belum ada banner bisnis. Unggah gambar PNG, JPG, atau WebP rasio 16:9 (mis. 1280×720 atau 1344×756 px).</span>';
        prev.style.padding = "12px";
        if (removeBtn) removeBtn.hidden = true;
      }
    }

    renderBannerPreview();

    const bannerFileInput = document.getElementById("ef-banner-file");
    if (bannerFileInput) {
      bannerFileInput.onchange = function () {
        const file = bannerFileInput.files && bannerFileInput.files[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
          showToast("Ukuran foto sampul maksimal 2 MB.");
          return;
        }
        const reader = new FileReader();
        reader.onload = async function () {
          try {
            showToast("Mengunggah banner bisnis...");
            const res = await apiPost({ action: "upload_portfolio_image", imageBase64: reader.result });
            draftBannerUrl = res.imageUrl;
            renderBannerPreview();
            showToast("Banner bisnis berhasil diunggah! Klik Simpan Portofolio.");
          } catch (err) {
            showToast(err.message);
          }
        };
        reader.readAsDataURL(file);
      };
    }

    const removeBannerBtn = document.getElementById("btn-remove-banner");
    if (removeBannerBtn) {
      removeBannerBtn.onclick = function () {
        draftBannerUrl = "";
        if (bannerFileInput) bannerFileInput.value = "";
        renderBannerPreview();
      };
    }
    document.getElementById("pf-collab-form").onsubmit = async function (e) {
      e.preventDefault();
      try {
        await apiPost({
          action: "create_collab",
          request: {
            recipientId: biz.ownerId || "",
            recipientName: biz.founderName || biz.startupName || "",
            collabType: document.getElementById("cf-type").value,
            roleOffered: document.getElementById("cf-role").value,
            ideaSummary: document.getElementById("cf-idea").value,
          },
        });
        closeModal();
        showToast("Ajakan kolaborasi B2B berhasil dikirim!");
      } catch (err) {
        showToast(err.message);
      }
    };
  }

  function openEditModal() {
    const biz = appState.business;
    let draftBannerUrl = safeUrl(biz.bannerUrl) || "";
    const draftCatalog = (Array.isArray(biz.catalogItems) ? biz.catalogItems : []).map(function (c) {
      return { name: c.name || "", price: c.price || "", description: c.description || "" };
    });
    const draftProjects = (Array.isArray(biz.portfolioItems) ? biz.portfolioItems : []).map(function (p) {
      return {
        id: p.id || "",
        title: p.title || "",
        clientName: p.clientName || "",
        year: p.year || "",
        resultSummary: p.resultSummary || "",
        imageUrl: p.imageUrl || "",
        projectUrl: p.projectUrl || "",
      };
    });

    const modal = document.getElementById("pf-modal-content");
    modal.innerHTML =
      '<div class="pf-modal-head">' +
        '<h2>Edit Portofolio Usaha</h2>' +
        '<button type="button" class="pf-btn pf-btn-ghost" id="btn-close-modal">✕</button>' +
      '</div>' +
      '<form id="pf-edit-form" class="pf-form-grid">' +
        '<div class="pf-form-full">' +
          '<label class="pf-label">Foto Sampul / Banner Bisnis (rasio 16:9, mis. 1280×720 atau 1344×756 px, maks. 2 MB)</label>' +
          '<div id="ef-banner-preview" class="pf-banner-preview"></div>' +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">' +
            '<input type="file" id="ef-banner-file" accept="image/png,image/jpeg,image/webp" class="pf-input" style="flex:1;min-width:200px;padding:7px 10px;" />' +
            '<button type="button" class="pf-btn pf-btn-danger-ghost" id="btn-remove-banner" hidden>Hapus Banner</button>' +
          '</div>' +
        '</div>' +
        '<div class="pf-form-full">' +
          '<label class="pf-label">Tagline Usaha (maks. 140 karakter)</label>' +
          '<input id="ef-tagline" class="pf-input" maxlength="140" value="' + escapeHtml(biz.tagline || "") + '" placeholder="Contoh: Solusi logistik B2B tercepat Jawa-Bali" />' +
        '</div>' +
        '<div>' +
          '<label class="pf-label">Tahun Berdiri</label>' +
          '<input id="ef-year" class="pf-input" maxlength="4" value="' + escapeHtml(biz.foundedYear || "") + '" placeholder="2022" />' +
        '</div>' +
        '<div>' +
          '<label class="pf-label">Skala Tim</label>' +
          '<input id="ef-team" class="pf-input" maxlength="40" value="' + escapeHtml(biz.teamSize || "") + '" placeholder="Misal: 11-50 orang" />' +
        '</div>' +
        '<div class="pf-form-full">' +
          '<label class="pf-label">Pencapaian / Traksi (pisahkan dengan koma, maks. 4)</label>' +
          '<input id="ef-highlights" class="pf-input" value="' + escapeHtml((biz.highlights || []).join(", ")) + '" placeholder="100+ klien aktif, Pengiriman 15 kota, Bersertifikat Halal" />' +
        '</div>' +
        '<div class="pf-form-full">' +
          '<label class="pf-label">Deskripsi Usaha</label>' +
          '<textarea id="ef-desc" class="pf-textarea">' + escapeHtml(biz.description || "") + '</textarea>' +
        '</div>' +
        '<div class="pf-form-full">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
            '<span class="pf-label" style="margin:0;">Katalog Produk / Layanan (maks. 6)</span>' +
            '<button type="button" class="pf-btn pf-btn-outline" id="btn-add-cat">+ Tambah Katalog</button>' +
          '</div>' +
          '<div id="ef-catalog-list"></div>' +
        '</div>' +
        '<div class="pf-form-full">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
            '<span class="pf-label" style="margin:0;">Galeri Proyek &amp; Studi Kasus (maks. 6)</span>' +
            '<button type="button" class="pf-btn pf-btn-outline" id="btn-add-proj">+ Tambah Proyek</button>' +
          '</div>' +
          '<div id="ef-project-list"></div>' +
        '</div>' +
        '<div class="pf-form-full" style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px;">' +
          '<button type="button" class="pf-btn pf-btn-outline" id="btn-cancel-modal">Batal</button>' +
          '<button type="submit" class="pf-btn pf-btn-primary">Simpan Portofolio</button>' +
        '</div>' +
      '</form>';

    document.getElementById("pf-modal-backdrop").hidden = false;
    document.getElementById("btn-close-modal").onclick = closeModal;
    document.getElementById("btn-cancel-modal").onclick = closeModal;

    function renderBannerPreview() {
      const prev = document.getElementById("ef-banner-preview");
      const removeBtn = document.getElementById("btn-remove-banner");
      if (!prev) return;
      if (draftBannerUrl) {
        prev.innerHTML = '<img src="' + escapeHtml(draftBannerUrl) + '" alt="Preview Banner Bisnis" />';
        prev.style.padding = "0";
        if (removeBtn) removeBtn.hidden = false;
      } else {
        prev.innerHTML = '<span>Belum ada banner bisnis. Unggah gambar PNG, JPG, atau WebP rasio 16:9 (mis. 1280×720 atau 1344×756 px).</span>';
        prev.style.padding = "12px";
        if (removeBtn) removeBtn.hidden = true;
      }
    }

    renderBannerPreview();

    const bannerFileInput = document.getElementById("ef-banner-file");
    if (bannerFileInput) {
      bannerFileInput.onchange = function () {
        const file = bannerFileInput.files && bannerFileInput.files[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
          showToast("Ukuran foto sampul maksimal 2 MB.");
          return;
        }
        const reader = new FileReader();
        reader.onload = async function () {
          try {
            showToast("Mengunggah banner bisnis...");
            const res = await apiPost({ action: "upload_portfolio_image", imageBase64: reader.result });
            draftBannerUrl = res.imageUrl;
            renderBannerPreview();
            showToast("Banner bisnis berhasil diunggah! Klik Simpan Portofolio.");
          } catch (err) {
            showToast(err.message);
          }
        };
        reader.readAsDataURL(file);
      };
    }

    const removeBannerBtn = document.getElementById("btn-remove-banner");
    if (removeBannerBtn) {
      removeBannerBtn.onclick = function () {
        draftBannerUrl = "";
        if (bannerFileInput) bannerFileInput.value = "";
        renderBannerPreview();
      };
    }

    function renderEditorLists() {
      const catRoot = document.getElementById("ef-catalog-list");
      catRoot.innerHTML = draftCatalog.map(function (c, idx) {
        return (
          '<div class="pf-subcard">' +
            '<div class="pf-form-grid">' +
              '<input class="pf-input cat-name" data-idx="' + idx + '" placeholder="Nama produk/layanan" value="' + escapeHtml(c.name) + '" />' +
              '<input class="pf-input cat-price" data-idx="' + idx + '" placeholder="Kisaran harga" value="' + escapeHtml(c.price) + '" />' +
              '<input class="pf-input pf-form-full cat-desc" data-idx="' + idx + '" placeholder="Deskripsi singkat" value="' + escapeHtml(c.description) + '" />' +
            '</div>' +
            '<button type="button" class="pf-btn pf-btn-danger-ghost cat-del" data-idx="' + idx + '" style="margin-top:6px;">Hapus Item</button>' +
          '</div>'
        );
      }).join("");

      const projRoot = document.getElementById("ef-project-list");
      projRoot.innerHTML = draftProjects.map(function (p, idx) {
        return (
          '<div class="pf-subcard">' +
            '<div class="pf-form-grid">' +
              '<input class="pf-input pf-form-full proj-title" data-idx="' + idx + '" placeholder="Judul proyek / studi kasus" value="' + escapeHtml(p.title) + '" />' +
              '<input class="pf-input proj-client" data-idx="' + idx + '" placeholder="Nama klien / partner" value="' + escapeHtml(p.clientName) + '" />' +
              '<input class="pf-input proj-year" data-idx="' + idx + '" placeholder="Tahun (mis. 2025)" value="' + escapeHtml(p.year) + '" />' +
              '<input class="pf-input pf-form-full proj-result" data-idx="' + idx + '" placeholder="Hasil / dampak yang dicapai" value="' + escapeHtml(p.resultSummary) + '" />' +
              '<input class="pf-input pf-form-full proj-url" data-idx="' + idx + '" placeholder="Link proyek (opsional https://...)" value="' + escapeHtml(p.projectUrl) + '" />' +
              '<div class="pf-form-full">' +
                '<input type="file" accept="image/png,image/jpeg,image/webp" class="proj-file" data-idx="' + idx + '" />' +
                (p.imageUrl ? '<div style="font-size:12px;color:#059669;margin-top:4px;">✓ Foto terpasang: ' + escapeHtml(p.imageUrl) + '</div>' : '') +
              '</div>' +
            '</div>' +
            '<button type="button" class="pf-btn pf-btn-danger-ghost proj-del" data-idx="' + idx + '" style="margin-top:6px;">Hapus Proyek</button>' +
          '</div>'
        );
      }).join("");

      catRoot.querySelectorAll(".cat-name").forEach(function (el) { el.oninput = function () { draftCatalog[+el.dataset.idx].name = el.value; }; });
      catRoot.querySelectorAll(".cat-price").forEach(function (el) { el.oninput = function () { draftCatalog[+el.dataset.idx].price = el.value; }; });
      catRoot.querySelectorAll(".cat-desc").forEach(function (el) { el.oninput = function () { draftCatalog[+el.dataset.idx].description = el.value; }; });
      catRoot.querySelectorAll(".cat-del").forEach(function (el) { el.onclick = function () { draftCatalog.splice(+el.dataset.idx, 1); renderEditorLists(); }; });

      projRoot.querySelectorAll(".proj-title").forEach(function (el) { el.oninput = function () { draftProjects[+el.dataset.idx].title = el.value; }; });
      projRoot.querySelectorAll(".proj-client").forEach(function (el) { el.oninput = function () { draftProjects[+el.dataset.idx].clientName = el.value; }; });
      projRoot.querySelectorAll(".proj-year").forEach(function (el) { el.oninput = function () { draftProjects[+el.dataset.idx].year = el.value; }; });
      projRoot.querySelectorAll(".proj-result").forEach(function (el) { el.oninput = function () { draftProjects[+el.dataset.idx].resultSummary = el.value; }; });
      projRoot.querySelectorAll(".proj-url").forEach(function (el) { el.oninput = function () { draftProjects[+el.dataset.idx].projectUrl = el.value; }; });
      projRoot.querySelectorAll(".proj-del").forEach(function (el) { el.onclick = function () { draftProjects.splice(+el.dataset.idx, 1); renderEditorLists(); }; });
      projRoot.querySelectorAll(".proj-file").forEach(function (el) {
        el.onchange = function () {
          const file = el.files && el.files[0];
          if (!file) return;
          if (file.size > 2 * 1024 * 1024) {
            showToast("Ukuran foto proyek maksimal 2 MB.");
            return;
          }
          const reader = new FileReader();
          reader.onload = async function () {
            try {
              showToast("Mengunggah foto proyek...");
              const res = await apiPost({ action: "upload_portfolio_image", imageBase64: reader.result });
              draftProjects[+el.dataset.idx].imageUrl = res.imageUrl;
              renderEditorLists();
              showToast("Foto proyek berhasil diunggah!");
            } catch (err) {
              showToast(err.message);
            }
          };
          reader.readAsDataURL(file);
        };
      });
    }

    renderEditorLists();
    document.getElementById("btn-add-cat").onclick = function () {
      if (draftCatalog.length >= 6) return showToast("Maksimal 6 item katalog.");
      draftCatalog.push({ name: "", price: "", description: "" });
      renderEditorLists();
    };
    document.getElementById("btn-add-proj").onclick = function () {
      if (draftProjects.length >= 6) return showToast("Maksimal 6 proyek portofolio.");
      draftProjects.push({ id: "", title: "", clientName: "", year: "", resultSummary: "", imageUrl: "", projectUrl: "" });
      renderEditorLists();
    };

    document.getElementById("pf-edit-form").onsubmit = async function (e) {
      e.preventDefault();
      const hlRaw = document.getElementById("ef-highlights").value || "";
      const highlights = hlRaw.split(",").map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 4);
      try {
        const res = await apiPost({
          action: "submit_business",
          submission: Object.assign({}, biz, {
            bannerUrl: draftBannerUrl,
            tagline: document.getElementById("ef-tagline").value,
            foundedYear: document.getElementById("ef-year").value,
            teamSize: document.getElementById("ef-team").value,
            highlights: highlights,
            description: document.getElementById("ef-desc").value,
            catalogItems: draftCatalog,
            portfolioItems: draftProjects,
          }),
        });
        syncFromApiData(res.data);
        closeModal();
        renderPortfolio();
        showToast("Portofolio usaha berhasil disimpan!");
      } catch (err) {
        showToast(err.message);
      }
    };
  }

  function syncFromApiData(data) {
    if (!data) return;
    appState.submissions = Array.isArray(data.submissions) ? data.submissions : [];
    appState.founders = Array.isArray(data.founders) ? data.founders : [];
    const params = new URLSearchParams(window.location.search);
    const targetId = params.get("id") || "";
    appState.business = appState.submissions.find(function (s) {
      return String(s.id) === targetId;
    }) || null;
  }

  async function init() {
    try {
      const res = await apiGet();
      appState.currentUser = res.user || null;
      syncFromApiData(res.data || res);
      renderPortfolio();

      const params = new URLSearchParams(window.location.search);
      if (params.get("edit") === "1" && appState.business && isOwnerOrAdmin(appState.currentUser, appState.business)) {
        openEditModal();
      }
    } catch (err) {
      renderNotFound();
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
