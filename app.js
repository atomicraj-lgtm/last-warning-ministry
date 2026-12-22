const STORAGE_KEY = "lwm_site_data_v1";
const ADMIN_PASS_KEY = "lwm_admin_pass_v1";
const DEFAULT_PASS = "LWM-Admin-2026";

const DEFAULT_DATA = {
  heroSubtitle: "Messages, Bible studies, and ministry updates",
  welcomeLabel: "Phunziro latsopano",
  welcomeMessage:
    "Last Warning Ministry si mpingo ndi utumiki chabe omwe ukuthandizira kufalitsa uthenga wabwino osatha masiku omaliza ano (Chibvumbulutso 14 Vs 6-10). Last Warning Ministry kukozekeletsa anthu kubwelanso kwa Yesu Khristu!!!!",
  lessonTitle: "Chikalata cha Phunziro Latsopano",
  lessonUrl: "files/phunziro-latsopano.pdf",
  lessonFileName: "Phunziro-Latsopano.pdf",
  ziphunzitsoText: "Teachings, sermons, and spiritual reflections from Last Warning Ministry.",
  bibleStudiesText: "Weekly study notes and scripture guides for members.",
  materials: [],
  images: [
    { src: "hero-bg.jpg", caption: "Last Warning Ministry" }
  ]
};

function isSafeUrl(url) {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith("data:")) {
    return /^data:(application\/pdf|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document|text\/plain|image\/(jpeg|png|gif|webp));/i.test(trimmed);
  }
  if (/^(?:\.\/|files\/)?[a-zA-Z0-9._/-]+\.(?:pdf|doc|docx|txt|jpg|jpeg|png|gif|webp)$/i.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed, "https://example.invalid");
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    return {
      ...DEFAULT_DATA,
      ...saved,
      lessonUrl: isSafeUrl(saved.lessonUrl) ? saved.lessonUrl : DEFAULT_DATA.lessonUrl,
      materials: Array.isArray(saved.materials)
        ? saved.materials.filter((m) => m && m.title && isSafeUrl(m.url))
        : DEFAULT_DATA.materials,
      images: Array.isArray(saved.images) && saved.images.length
        ? saved.images.filter((img) => img && isSafeUrl(img.src))
        : DEFAULT_DATA.images
    };
  } catch {
    return { ...DEFAULT_DATA, materials: [], images: [...DEFAULT_DATA.images] };
  }
}

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

let siteData = loadData();
let isUnlocked = false;
let activeTab = "home";

function setActiveNav(tab) {
  document.querySelectorAll(".nav-links a[data-tab]").forEach((link) => {
    link.classList.toggle("active", link.dataset.tab === tab);
  });
}

function showTab(tab) {
  activeTab = tab;
  setActiveNav(tab);

  const adminPanel = document.getElementById("admin");
  const publicSite = document.getElementById("publicSite");

  if (tab === "admin") {
    publicSite.hidden = true;
    adminPanel.hidden = false;
    document.getElementById("adminLoginBox").hidden = isUnlocked;
    document.getElementById("adminWorkspace").hidden = !isUnlocked;
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  adminPanel.hidden = true;
  publicSite.hidden = false;

  document.querySelectorAll(".tab-section").forEach((section) => {
    const allowed = (section.dataset.section || "").split(/\s+/);
    section.hidden = !allowed.includes(tab);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderAdminManageLists() {
  const adminMaterialsList = document.getElementById("adminMaterialsList");
  adminMaterialsList.innerHTML = "";
  siteData.materials.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = "admin-manage-item";

    const span = document.createElement("span");
    span.textContent = item.title;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-delete-sm";
    btn.textContent = "Delete";
    btn.addEventListener("click", () => {
      siteData.materials.splice(index, 1);
      saveData(siteData);
      renderSite();
      document.getElementById("adminSaveMsg").textContent = "Material deleted.";
    });

    li.appendChild(span);
    li.appendChild(btn);
    adminMaterialsList.appendChild(li);
  });

  const adminImagesList = document.getElementById("adminImagesList");
  adminImagesList.innerHTML = "";
  siteData.images.forEach((img, index) => {
    const li = document.createElement("li");
    li.className = "admin-manage-item";

    const span = document.createElement("span");
    span.textContent = img.caption || img.src;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-delete-sm";
    btn.textContent = "Delete";
    btn.addEventListener("click", () => {
      siteData.images.splice(index, 1);
      if (!siteData.images.length) {
        siteData.images = [...DEFAULT_DATA.images];
      }
      saveData(siteData);
      renderSite();
      document.getElementById("adminSaveMsg").textContent = "Image deleted.";
    });

    li.appendChild(span);
    li.appendChild(btn);
    adminImagesList.appendChild(li);
  });
}

function renderSite() {
  document.getElementById("heroSubtitle").textContent = siteData.heroSubtitle;
  document.getElementById("welcomeLabel").textContent = siteData.welcomeLabel;
  document.getElementById("welcomeMessage").textContent = siteData.welcomeMessage;
  document.getElementById("lessonTitle").textContent = siteData.lessonTitle;
  document.getElementById("ziphunzitsoText").textContent = siteData.ziphunzitsoText;
  document.getElementById("bibleStudiesText").textContent = siteData.bibleStudiesText;

  const downloadBtn = document.getElementById("downloadLessonBtn");
  downloadBtn.href = isSafeUrl(siteData.lessonUrl) ? siteData.lessonUrl : DEFAULT_DATA.lessonUrl;
  downloadBtn.download = siteData.lessonFileName || "Phunziro-Latsopano.pdf";

  const materialsList = document.getElementById("materialsList");
  materialsList.innerHTML = "";
  siteData.materials.forEach((item) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = item.url;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = item.title;
    li.appendChild(a);
    materialsList.appendChild(li);
  });

  const galleryGrid = document.getElementById("galleryGrid");
  galleryGrid.innerHTML = "";
  siteData.images.forEach((img) => {
    const fig = document.createElement("figure");
    fig.className = "gallery-item";

    const imageEl = document.createElement("img");
    imageEl.src = img.src;
    imageEl.alt = img.caption || "Ministry image";

    const cap = document.createElement("figcaption");
    cap.textContent = img.caption || "Ministry image";

    fig.appendChild(imageEl);
    fig.appendChild(cap);
    galleryGrid.appendChild(fig);
  });

  document.getElementById("inputWelcomeMessage").value = siteData.welcomeMessage;
  document.getElementById("inputLessonTitle").value = siteData.lessonTitle;
  document.getElementById("inputLessonUrl").value = siteData.lessonUrl.startsWith("data:")
    ? ""
    : siteData.lessonUrl;
  document.getElementById("inputHeroSubtitle").value = siteData.heroSubtitle;
  document.getElementById("inputWelcomeLabel").value = siteData.welcomeLabel;
  document.getElementById("inputZiphunzitso").value = siteData.ziphunzitsoText;
  document.getElementById("inputBibleStudies").value = siteData.bibleStudiesText;

  renderAdminManageLists();
}

document.querySelectorAll(".nav-links a[data-tab], .brand[data-tab]").forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    showTab(link.dataset.tab);
  });
});

document.getElementById("adminLoginBtn").addEventListener("click", () => {
  const expected = localStorage.getItem(ADMIN_PASS_KEY) || DEFAULT_PASS;
  const entered = document.getElementById("adminPasswordInput").value;
  const msg = document.getElementById("adminAuthMsg");

  if (entered === expected) {
    isUnlocked = true;
    msg.textContent = "";
    document.getElementById("adminPasswordInput").value = "";
    showTab("admin");
  } else {
    msg.textContent = "Incorrect password.";
  }
});

document.getElementById("adminLockBtn").addEventListener("click", () => {
  isUnlocked = false;
  showTab("admin");
});

document.getElementById("resetDefaultsBtn").addEventListener("click", () => {
  siteData = {
    ...DEFAULT_DATA,
    materials: [],
    images: [...DEFAULT_DATA.images]
  };
  saveData(siteData);
  renderSite();
  document.getElementById("adminSaveMsg").textContent = "Reset to defaults.";
});

document.getElementById("contentForm").addEventListener("submit", (e) => {
  e.preventDefault();
  siteData.welcomeMessage = document.getElementById("inputWelcomeMessage").value.trim();
  siteData.lessonTitle = document.getElementById("inputLessonTitle").value.trim();
  siteData.heroSubtitle = document.getElementById("inputHeroSubtitle").value.trim();
  siteData.welcomeLabel = document.getElementById("inputWelcomeLabel").value.trim();
  siteData.ziphunzitsoText = document.getElementById("inputZiphunzitso").value.trim();
  siteData.bibleStudiesText = document.getElementById("inputBibleStudies").value.trim();

  const fileInput = document.getElementById("inputLessonFile");
  const urlInput = document.getElementById("inputLessonUrl").value.trim();

  const finalizeSave = () => {
    const saved = saveData(siteData);
    renderSite();
    fileInput.value = "";
    document.getElementById("adminSaveMsg").textContent = saved
      ? "Cholinga ndi Phunziro Latsopano zasungidwa."
      : "File is too large for browser storage. Upload it to files/ in GitHub and enter its URL.";
  };

  if (fileInput.files && fileInput.files[0]) {
    const file = fileInput.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      siteData.lessonUrl = reader.result;
      siteData.lessonFileName = file.name;
      finalizeSave();
    };
    reader.readAsDataURL(file);
  } else {
    if (urlInput && isSafeUrl(urlInput)) {
      siteData.lessonUrl = urlInput;
      siteData.lessonFileName = urlInput.split("/").pop() || "Phunziro-Latsopano.pdf";
    }
    finalizeSave();
  }
});

document.getElementById("materialForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("inputMaterialTitle").value.trim();
  const url = document.getElementById("inputMaterialUrl").value.trim();

  if (!isSafeUrl(url)) {
    document.getElementById("adminSaveMsg").textContent = "Please enter a valid http:// or https:// link.";
    return;
  }

  siteData.materials.push({ title, url });
  saveData(siteData);
  renderSite();
  e.target.reset();
  document.getElementById("adminSaveMsg").textContent = "Material added.";
});

document.getElementById("imageForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const caption = document.getElementById("inputImageCaption").value.trim();
  const fileInput = document.getElementById("inputImageFile");
  const urlInput = document.getElementById("inputImageUrl").value.trim();

  const finishAdd = (src) => {
    if (!src || !isSafeUrl(src)) {
      document.getElementById("adminSaveMsg").textContent = "Choose an image file or enter a valid image URL.";
      return;
    }
    siteData.images.push({ src, caption });
    const saved = saveData(siteData);
    renderSite();
    e.target.reset();
    document.getElementById("adminSaveMsg").textContent = saved
      ? "Image added to gallery."
      : "Image is too large for browser storage. Upload it to the repo and use its filename.";
  };

  if (fileInput.files && fileInput.files[0]) {
    const reader = new FileReader();
    reader.onload = () => finishAdd(reader.result);
    reader.readAsDataURL(fileInput.files[0]);
  } else {
    finishAdd(urlInput);
  }
});

document.getElementById("passwordForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const expected = localStorage.getItem(ADMIN_PASS_KEY) || DEFAULT_PASS;
  const currentPass = document.getElementById("currentPassInput").value;
  const newPass = document.getElementById("newPassInput").value;
  const msg = document.getElementById("adminSaveMsg");

  if (currentPass !== expected) {
    msg.textContent = "Current password is incorrect.";
    return;
  }

  localStorage.setItem(ADMIN_PASS_KEY, newPass);
  e.target.reset();
  msg.textContent = "Admin password updated in this browser.";
});

document.getElementById("year").textContent = new Date().getFullYear();
renderSite();
showTab(activeTab);
