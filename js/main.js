/* ===== Fill these in before launch ===== */
const CONFIG = {
  whatsapp: "",      // digits only with country code, e.g. "447123456789"
  phone: "",         // e.g. "+44 7123 456789"
  email: ""          // e.g. "hello@yourdomain.co.uk"
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
document.documentElement.classList.add("js");
$("#year").textContent = new Date().getFullYear();

/* ----- Contact links ----- */
if (CONFIG.whatsapp) {
  $$("[data-whatsapp]").forEach(a => {
    a.href = `https://wa.me/${CONFIG.whatsapp}`;
    a.target = "_blank";
    a.rel = "noopener";
  });
} else {
  $$("[data-whatsapp]").forEach(a => (a.href = "#contact"));
}
if (CONFIG.phone) $$("[data-phone]").forEach(a => { a.href = `tel:${CONFIG.phone.replace(/\s/g, "")}`; a.textContent = CONFIG.phone; });
if (CONFIG.email) $$("[data-email]").forEach(a => { a.href = `mailto:${CONFIG.email}`; a.textContent = CONFIG.email; });

/* ----- Header & mobile menu ----- */
const header = $(".site-header");
addEventListener("scroll", () => header.classList.toggle("scrolled", scrollY > 10), { passive: true });

const toggle = $("#menuToggle");
const nav = $("#mainNav");
const setMenu = open => {
  nav.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", open);
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
};
toggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

/* ----- Scroll reveal & active menu item ----- */
const revealer = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("visible"); revealer.unobserve(en.target); }
  });
}, { threshold: 0.08 });
$$(".reveal").forEach(el => revealer.observe(el));

const spy = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    $$("a:not(.btn)", nav).forEach(a => a.classList.toggle("current", a.getAttribute("href") === `#${en.target.id}`));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
$$("section[id]").forEach(s => spy.observe(s));

/* ----- SVG helpers ----- */
const SVG = "http://www.w3.org/2000/svg";
const svgEl = (tag, attrs, parent) => {
  const el = document.createElementNS(SVG, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  parent.appendChild(el);
  return el;
};
const polar = (r, deg) => {
  const a = (deg - 90) * Math.PI / 180;
  return [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)];
};

/* Hero compass ticks */
for (let d = 0; d < 360; d += 7.5) {
  const a = (d - 90) * Math.PI / 180;
  const inner = d % 45 === 0 ? 78 : 85;
  svgEl("line", {
    x1: 100 + inner * Math.cos(a), y1: 100 + inner * Math.sin(a),
    x2: 100 + 92 * Math.cos(a), y2: 100 + 92 * Math.sin(a)
  }, $(".c-ticks"));
}

/* ----- 16-zone wheel ----- */
const ZONES = [
  ["N", "North", "Traditionally linked with opportunity and work. We look at light, openness and clutter."],
  ["NNE", "North-north-east", "Associated with health and rest. A calm, clean area is preferred."],
  ["NE", "North-east", "Seen as the most serene zone: a favoured spot for a pooja or quiet space."],
  ["ENE", "East-north-east", "Linked with recreation and freshness. Good for relaxed family time."],
  ["E", "East", "Morning light. Often favoured for entrances, living rooms and social space."],
  ["ESE", "East-south-east", "Associated with reflection. We check what is stored or used here."],
  ["SE", "South-east", "The fire zone, traditionally preferred for the kitchen."],
  ["SSE", "South-south-east", "Linked with energy and confidence. Suits active uses."],
  ["S", "South", "Associated with rest and recognition. Often considered for bedrooms."],
  ["SSW", "South-south-west", "Traditionally linked with release. Often considered for toilets or disposal."],
  ["SW", "South-west", "Stability. Usually preferred for the main bedroom."],
  ["WSW", "West-south-west", "Linked with learning. A good candidate for a study."],
  ["W", "West", "Associated with gains and results. Often used for dining or children's rooms."],
  ["WNW", "West-north-west", "Linked with letting go. Utility or laundry can sit here."],
  ["NW", "North-west", "Movement and support. Often used for guest rooms."],
  ["NNW", "North-north-west", "Associated with relationships and attraction. Bedrooms are often considered."]
];

const wheel = $("#zoneWheel");
svgEl("circle", { r: 204, class: "wheel-outer" }, wheel);
ZONES.forEach(([code, name, text], i) => {
  const mid = i * 22.5, a0 = mid - 11.25, a1 = mid + 11.25;
  const R = 195, r = 82;
  const g = svgEl("g", { class: "zone", tabindex: 0, role: "button", "aria-label": `${name}: ${text}` }, wheel);
  svgEl("path", {
    d: `M ${polar(r, a0)} L ${polar(R, a0)} A ${R} ${R} 0 0 1 ${polar(R, a1)} L ${polar(r, a1)} A ${r} ${r} 0 0 0 ${polar(r, a0)} Z`
  }, g);
  const [x, y] = polar(155, mid);
  svgEl("text", { x, y }, g).textContent = code;
  const select = () => {
    $$(".zone", wheel).forEach(z => z.classList.remove("active"));
    g.classList.add("active");
    $("#zoneInfo .zone-dir").textContent = name;
    $("#zoneInfo .zone-text").textContent = text;
  };
  ["click", "mouseenter", "focus"].forEach(ev => g.addEventListener(ev, select));
  g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(); } });
});
svgEl("circle", { r: 74, class: "wheel-centre" }, wheel);
svgEl("text", { y: -4, class: "wheel-label" }, wheel).textContent = "Brahmasthan";
svgEl("text", { y: 16, class: "wheel-label" }, wheel).textContent = "(centre)";

/* ----- Compass direction picker ----- */
const dial = $("#facingDial");
["N", "NE", "E", "SE", "S", "SW", "W", "NW"].forEach((d, i) => {
  const [x, y] = polar(92, i * 45);
  const label = document.createElement("label");
  label.style.left = `${50 + x / 2.5}%`;
  label.style.top = `${50 + y / 2.5}%`;
  label.innerHTML = `<input type="radio" name="facing" value="${d}" aria-label="${d}"><span>${d}</span>`;
  dial.appendChild(label);
});

/* ----- Snapshot form ----- */
const form = $("#snapshotForm");
const steps = $$(".form-step", form);
const prevBtn = $("#prevBtn"), nextBtn = $("#nextBtn"), submitBtn = $("#submitBtn");
let current = 0;

form.addEventListener("change", e => {
  if (e.target.name === "facing") $("#dialValue").textContent = e.target.value === "Not sure" ? "?" : e.target.value;
  e.target.closest(".field")?.classList.remove("invalid");
  e.target.closest(".field")?.querySelector(".error-msg")?.classList.remove("show");
  if (e.target.id === "fConsent") $("#consentError").classList.remove("show");
});

function showStep(n, scroll = true) {
  current = n;
  steps.forEach((s, i) => s.classList.toggle("active", i === n));
  $$(".progress-labels li").forEach((li, i) => li.classList.toggle("active", i === n));
  $("#progressBar").style.width = `${(n + 1) * 25}%`;
  prevBtn.hidden = n === 0;
  nextBtn.hidden = n === steps.length - 1;
  submitBtn.hidden = n !== steps.length - 1;
  if (scroll) form.scrollIntoView({ block: "start" });
}

function validateFields(scope) {
  let ok = true;
  $$("input, select, textarea", scope).forEach(input => {
    if (input.type === "file" || input.id === "fConsent" || input.name === "facing") return;
    const field = input.closest(".field");
    if (!field) return;
    const valid = input.checkValidity() && !(input.required && input.type === "text" && !input.value.trim());
    if (!valid) { field.classList.add("invalid"); ok = false; }
  });
  return ok;
}

function validateStep(n) {
  let ok = validateFields(steps[n]);
  if (n === 2) {
    const noFiles = files.length === 0;
    $("#fileError").textContent = "Please add at least one plan.";
    $("#fileError").classList.toggle("show", noFiles);
    const noFacing = !$('input[name="facing"]:checked', form);
    if (noFacing) dial.closest(".field").classList.add("invalid");
    ok = ok && !noFiles && !noFacing;
  }
  if (n === 3 && !$("#fConsent").checked) {
    $("#consentError").classList.add("show");
    ok = false;
  }
  if (!ok) $(".invalid, .error-msg.show", steps[n])?.scrollIntoView({ block: "center" });
  return ok;
}

nextBtn.addEventListener("click", () => { if (validateStep(current)) showStep(current + 1); });
prevBtn.addEventListener("click", () => showStep(current - 1));

/* Save text answers in this browser tab so a refresh does not lose them */
const DRAFT = "pukhraj-snapshot-draft";
const draftFields = ["fName", "fEmail", "fPhone", "fAddress", "fNotes"];
try {
  const saved = JSON.parse(sessionStorage.getItem(DRAFT) || "{}");
  draftFields.forEach(id => { if (saved[id]) $(`#${id}`).value = saved[id]; });
} catch { /* storage unavailable */ }
form.addEventListener("input", () => {
  try {
    sessionStorage.setItem(DRAFT, JSON.stringify(Object.fromEntries(draftFields.map(id => [id, $(`#${id}`).value]))));
  } catch { /* storage unavailable */ }
  $("#charCount").textContent = $("#fNotes").value.length;
});
$("#charCount").textContent = $("#fNotes").value.length;

/* File upload with previews */
const dropzone = $("#dropzone"), fileInput = $("#fFiles"), fileList = $("#fileList");
let files = [];

function addFiles(list) {
  const errors = [];
  [...list].forEach(f => {
    if (!/\.(pdf|jpe?g|png|heic)$/i.test(f.name)) errors.push(`${f.name}: file type not accepted.`);
    else if (f.size > 15 * 1024 * 1024) errors.push(`${f.name}: larger than 15 MB.`);
    else if (files.length >= 5) errors.push("Maximum 5 files.");
    else files.push(f);
  });
  $("#fileError").textContent = errors[0] || "";
  $("#fileError").classList.toggle("show", errors.length > 0);
  renderFiles();
}

function renderFiles() {
  fileList.innerHTML = "";
  files.forEach((f, i) => {
    const li = document.createElement("li");
    if (/\.(jpe?g|png)$/i.test(f.name)) {
      const img = document.createElement("img");
      img.src = URL.createObjectURL(f);
      img.onload = () => URL.revokeObjectURL(img.src);
      img.alt = "";
      li.appendChild(img);
    }
    li.appendChild(document.createTextNode(`${f.name} (${(f.size / 1048576).toFixed(1)} MB)`));
    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "×";
    del.setAttribute("aria-label", `Remove ${f.name}`);
    del.onclick = () => { files.splice(i, 1); renderFiles(); };
    li.appendChild(del);
    fileList.appendChild(li);
  });
}

fileInput.addEventListener("change", () => { addFiles(fileInput.files); fileInput.value = ""; });
["dragenter", "dragover"].forEach(ev => dropzone.addEventListener(ev, e => { e.preventDefault(); dropzone.classList.add("drag"); }));
["dragleave", "drop"].forEach(ev => dropzone.addEventListener(ev, e => { e.preventDefault(); dropzone.classList.remove("drag"); }));
dropzone.addEventListener("drop", e => addFiles(e.dataTransfer.files));

/* Location: asked only when the button is pressed */
$("#useLocation").addEventListener("click", () => {
  const hint = $("#locHint");
  if (!navigator.geolocation) { hint.textContent = "Location isn't available. Please type your postcode or town."; return; }
  hint.textContent = "Finding your location…";
  navigator.geolocation.getCurrentPosition(
    pos => {
      $("#fAddress").value = `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
      $("#fAddress").closest(".field").classList.remove("invalid");
      hint.textContent = "Location added. You can replace it with a postcode or town.";
    },
    () => { hint.textContent = "We couldn't get your location. Please type your postcode or town."; }
  );
});

/* Sending */
async function send(endpoint, data) {
  if (location.protocol === "file:" || location.hostname.endsWith(".github.io")) return false; // no backend to receive it
  const res = await fetch(endpoint, { method: "POST", body: data });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || "Sorry, that didn't send. Please try again.");
  }
  return true;
}

form.addEventListener("submit", async e => {
  e.preventDefault();
  if (current < steps.length - 1) { nextBtn.click(); return; }
  if (!validateStep(current)) return;
  const data = new FormData(form);
  data.delete("files");
  files.forEach(f => data.append("files", f));
  submitBtn.disabled = true;
  try {
    const sent = await send("/api/snapshot", data);
    steps.forEach(s => s.classList.remove("active"));
    $$(".progress, .progress-labels, .form-nav", form).forEach(el => (el.hidden = true));
    const success = $("#formSuccess");
    if (!sent) {
      $("h3", success).textContent = "Preview only — nothing was sent.";
      $("h3 + p", success).textContent = "Online forms are not active on this preview yet, so your details and files stayed on your device.";
    } else {
      try { sessionStorage.removeItem(DRAFT); } catch { /* storage unavailable */ }
    }
    success.hidden = false;
    form.scrollIntoView({ block: "start" });
  } catch (err) {
    alert(err.message);
  } finally {
    submitBtn.disabled = false;
  }
});

/* ----- Contact form ----- */
const contact = $("#contactForm");
contact.addEventListener("input", e => e.target.closest(".field")?.classList.remove("invalid"));
contact.addEventListener("submit", async e => {
  e.preventDefault();
  if (!validateFields(contact)) return;
  const toast = $("#contactToast");
  const data = new FormData();
  data.append("name", $("#cName").value);
  data.append("email", $("#cEmail").value);
  data.append("service", $("#cService").value);
  data.append("message", $("#cMsg").value);
  data.append("website", contact.elements.website.value);
  try {
    if (await send("/api/contact", data)) {
      contact.reset();
      toast.textContent = "Thank you — we'll be in touch soon.";
    } else {
      toast.textContent = "Preview only — your message was not sent.";
    }
  } catch (err) {
    toast.textContent = err.message;
  }
  toast.hidden = false;
});
