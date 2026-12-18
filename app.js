const app = document.querySelector("#app");
const patients = [];
let editingId = null;
let toastTimer;

function localDateKey() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function field(labelText, name, type = "text", placeholder = "") {
  const wrapper = node("div", "field");
  const label = node("label", "", labelText);
  label.htmlFor = name;
  const input = node(type === "textarea" ? "textarea" : type === "select" ? "select" : "input");
  input.id = name;
  input.name = name;
  if (type !== "textarea" && type !== "select") input.type = type;
  if (placeholder) input.placeholder = placeholder;
  if (type === "textarea") input.rows = 3;
  input.required = ["name", "birthDate", "gender", "visitDate"].includes(name);
  if (type === "select") {
    const placeholderOption = node("option", "", "Pilih jenis kelamin");
    placeholderOption.value = "";
    placeholderOption.disabled = true;
    placeholderOption.selected = true;
    input.append(placeholderOption);
    [["female", "Perempuan"], ["male", "Laki-laki"], ["other", "Tidak ingin menyebutkan"]].forEach(([value, text]) => {
      const option = node("option", "", text);
      option.value = value;
      input.append(option);
    });
  }
  wrapper.append(label, input);
  return wrapper;
}

function makeButton(text, className, type = "button") {
  const button = node("button", className, text);
  button.type = type;
  return button;
}

function buildPage() {
  const shell = node("div", "shell");
  const topbar = node("header", "topbar");
  const brand = node("a", "brand");
  brand.href = "#beranda";
  const brandMark = node("span", "brand-mark", "u");
  brand.append(brandMark, node("span", "", "ulfithrd"));

  const nav = node("nav", "nav-links");
  nav.setAttribute("aria-label", "Navigasi utama");
  [["Beranda", "#beranda"], ["Data pasien", "#pasien"]].forEach(([text, href]) => {
    const link = node("a", "", text);
    link.href = href;
    nav.append(link);
  });
  const profile = node("div", "profile");
  profile.append(node("span", "avatar", "U"), node("span", "profile-name", "ulfithrd"));
  topbar.append(brand, nav, profile);

  const main = node("main");
  const hero = node("section", "hero");
  hero.id = "beranda";
  const heroCopy = node("div", "hero-copy");
  heroCopy.append(
    node("p", "eyebrow", "Dashboard layanan kesehatan"),
    node("h1", "", "Halo, ulfithrd 👋"),
    node("p", "", "Kelola informasi kunjungan dengan lebih rapi. Semua data demo tersusun dalam satu tempat, agar Anda bisa fokus pada hal yang paling penting: pelayanan."),
  );
  const heroButton = node("a", "button", "Tambah data pasien");
  heroButton.href = "#pasien";
  const heroArt = node("div", "hero-art");
  heroArt.setAttribute("aria-hidden", "true");
  heroArt.append(node("span", "", "+"));
  heroCopy.append(heroButton);
  hero.append(heroCopy, heroArt);

  const heading = node("div", "section-heading");
  const headingCopy = node("div");
  headingCopy.append(node("h2", "", "Ringkasan hari ini"), node("p", "", "Pantau data pasien dan kunjungan Anda."));
  heading.append(headingCopy, node("span", "date-label", new Intl.DateTimeFormat("id-ID", { dateStyle: "full" }).format(new Date())));

  const stats = node("section", "stats");
  stats.setAttribute("aria-label", "Ringkasan data pasien");
  [["P", "Pasien terdaftar", "total-patients"], ["K", "Kunjungan hari ini", "today-visits"], ["+", "Data pasien baru", "new-patients"]].forEach(([icon, label, id]) => {
    const card = node("article", "stat-card");
    card.append(node("span", "stat-icon", icon));
    const details = node("div");
    details.append(node("p", "stat-label", label));
    const value = node("p", "stat-value", "0");
    value.id = id;
    details.append(value);
    card.append(details);
    stats.append(card);
  });

  const notice = node("aside", "notice");
  notice.setAttribute("role", "note");
  notice.append(node("span", "notice-mark", "!"));
  const noticeCopy = node("span");
  const noticeStrong = node("strong", "", "Mode demo — jangan masukkan data pasien nyata. ");
  noticeCopy.append(noticeStrong, document.createTextNode("Data hanya tersimpan sementara di memori browser dan akan hilang saat halaman dimuat ulang."));
  notice.append(noticeCopy);

  const workspace = node("section", "workspace");
  workspace.id = "pasien";
  const formPanel = node("article", "panel");
  const formTitle = node("div", "panel-title");
  const formTitleCopy = node("div");
  formTitleCopy.append(node("h3", "", "Formulir pasien"), node("p", "", "Lengkapi informasi kunjungan."));
  formTitle.append(formTitleCopy);
  const form = node("form", "form-grid");
  form.id = "patient-form";
  form.noValidate = false;
  form.append(
    field("Nama lengkap *", "name", "text", "Contoh: Budi Santoso"),
    field("Tanggal lahir *", "birthDate", "date"),
    field("Jenis kelamin *", "gender", "select"),
    field("Nomor telepon", "phone", "tel", "Contoh: 0812 3456 7890"),
    field("Tanggal kunjungan *", "visitDate", "date"),
    field("Keluhan (opsional)", "complaint", "textarea", "Tuliskan ringkasan keluhan"),
  );
  const actions = node("div", "form-actions");
  const submitButton = makeButton("Simpan data pasien", "button", "submit");
  submitButton.id = "submit-patient";
  const cancelButton = makeButton("Batal", "button button-secondary");
  cancelButton.id = "cancel-edit";
  cancelButton.classList.add("hidden");
  actions.append(submitButton, cancelButton);
  form.append(actions);
  formPanel.append(formTitle, form);

  const listPanel = node("article", "panel list-panel");
  const listTitle = node("div", "panel-title");
  const listCopy = node("div");
  listCopy.append(node("h3", "", "Daftar pasien"), node("p", "", "Data kunjungan yang sudah ditambahkan."));
  const controls = node("div", "list-controls");
  const search = node("input", "search-input");
  search.type = "search";
  search.id = "patient-search";
  search.placeholder = "Cari nama pasien...";
  search.setAttribute("aria-label", "Cari nama pasien");
  controls.append(search);
  listTitle.append(listCopy, controls);
  const tableWrap = node("div", "table-wrap");
  tableWrap.id = "patient-list";
  listPanel.append(listTitle, tableWrap);
  workspace.append(formPanel, listPanel);

  const footer = node("footer");
  footer.append(node("span", "", `© ${new Date().getFullYear()} ulfithrd. Dibuat untuk membantu pelayanan yang lebih teratur.`));
  footer.append(node("span", "", "Dashboard demo · Data tidak dikirim ke server"));
  const toast = node("div", "toast hidden");
  toast.id = "toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  shell.append(topbar, main, footer, toast);
  main.append(hero, heading, stats, notice, workspace);
  app.append(shell);
}

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.add("hidden"), 2600);
}

function createAction(text, action, id, extraClass = "") {
  const button = makeButton(text, `action-button ${extraClass}`);
  button.dataset.action = action;
  button.dataset.id = id;
  return button;
}

function renderPatients() {
  const target = document.querySelector("#patient-list");
  target.replaceChildren();
  const query = document.querySelector("#patient-search").value.trim().toLocaleLowerCase("id-ID");
  const visible = patients.filter((patient) => patient.name.toLocaleLowerCase("id-ID").includes(query));
  if (visible.length === 0) {
    const empty = node("div", "empty-state");
    empty.append(
      node("strong", "", query ? "Pasien tidak ditemukan" : "Belum ada data pasien"),
      node("span", "", query ? "Coba kata kunci nama yang lain." : "Isi formulir untuk menambahkan kunjungan pertama."),
    );
    target.append(empty);
    updateStats();
    return;
  }

  const table = node("table");
  const head = node("thead");
  const headerRow = node("tr");
  ["Nama pasien", "Kunjungan", "Jenis kelamin", "Keluhan", "Aksi"].forEach((label) => headerRow.append(node("th", "", label)));
  head.append(headerRow);
  const body = node("tbody");
  visible.slice().sort((a, b) => b.visitDate.localeCompare(a.visitDate)).forEach((patient) => {
    const row = node("tr");
    const nameCell = node("td");
    nameCell.append(node("span", "patient-name", patient.name), node("span", "patient-meta", `Lahir ${formatDate(patient.birthDate)}`));
    const visitCell = node("td", "", formatDate(patient.visitDate));
    const genderCell = node("td");
    const genderLabel = { female: "Perempuan", male: "Laki-laki", other: "Tidak disebutkan" }[patient.gender];
    genderCell.append(node("span", "pill", genderLabel));
    const complaintCell = node("td", "", patient.complaint || "—");
    const actionCell = node("td");
    const buttons = node("div", "row-actions");
    buttons.append(createAction("Ubah", "edit", patient.id), createAction("Hapus", "delete", patient.id, "delete"));
    actionCell.append(buttons);
    row.append(nameCell, visitCell, genderCell, complaintCell, actionCell);
    body.append(row);
  });
  table.append(head, body);
  target.append(table);
  updateStats();
}

function updateStats() {
  const today = localDateKey();
  const todayVisits = patients.filter((patient) => patient.visitDate === today).length;
  const newPatients = patients.filter((patient) => patient.createdAt === today).length;
  document.querySelector("#total-patients").textContent = String(patients.length);
  document.querySelector("#today-visits").textContent = String(todayVisits);
  document.querySelector("#new-patients").textContent = String(newPatients);
}

function resetForm() {
  document.querySelector("#patient-form").reset();
  document.querySelector("#visitDate").value = localDateKey();
  editingId = null;
  document.querySelector("#submit-patient").textContent = "Simpan data pasien";
  document.querySelector("#cancel-edit").classList.add("hidden");
}

function handleSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  const data = {
    name: String(values.get("name")).trim(),
    birthDate: String(values.get("birthDate")),
    gender: String(values.get("gender")),
    phone: String(values.get("phone")).trim(),
    visitDate: String(values.get("visitDate")),
    complaint: String(values.get("complaint")).trim(),
  };
  if (!data.name) {
    form.elements.name.focus();
    return;
  }

  if (editingId) {
    const patient = patients.find((item) => item.id === editingId);
    if (!patient) {
      resetForm();
      showToast("Data pasien tidak ditemukan.");
      return;
    }
    Object.assign(patient, data);
    showToast("Data pasien berhasil diperbarui.");
  } else {
    patients.push({ ...data, id: crypto.randomUUID(), createdAt: localDateKey() });
    showToast("Data pasien berhasil ditambahkan.");
  }
  resetForm();
  renderPatients();
}

function handleListClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const patient = patients.find((item) => item.id === button.dataset.id);
  if (!patient) return;
  if (button.dataset.action === "delete") {
    if (!window.confirm(`Hapus data ${patient.name}?`)) return;
    patients.splice(patients.indexOf(patient), 1);
    if (editingId === patient.id) resetForm();
    renderPatients();
    showToast("Data pasien telah dihapus.");
    return;
  }
  editingId = patient.id;
  Object.entries(patient).forEach(([key, value]) => {
    const input = document.querySelector(`#${key}`);
    if (input) input.value = value;
  });
  document.querySelector("#submit-patient").textContent = "Simpan perubahan";
  document.querySelector("#cancel-edit").classList.remove("hidden");
  document.querySelector("#name").focus();
}

buildPage();
document.querySelector("#visitDate").value = localDateKey();
document.querySelector("#patient-form").addEventListener("submit", handleSubmit);
document.querySelector("#patient-search").addEventListener("input", renderPatients);
document.querySelector("#patient-list").addEventListener("click", handleListClick);
document.querySelector("#cancel-edit").addEventListener("click", resetForm);
renderPatients();
