// Admin dashboard interactions: keep this prototype local until the account and school APIs are connected.
const navLinks = document.querySelectorAll(".navLink[data-view], .quietAction[data-view], .alertRow[data-view], .circleArrow[data-view]");
const sideNav = document.getElementById("sideNav");
const menuButton = document.getElementById("menuButton");
const navScrim = document.getElementById("navScrim");
const toastMessage = document.getElementById("toastMessage");
const notificationButton = document.getElementById("notificationButton");
const studentSearch = document.getElementById("studentSearch");
const studentRows = document.querySelectorAll("[data-student-row]");
const emptySearch = document.getElementById("emptySearch");
const currentSection = document.getElementById("currentSection");
const accountMenu = document.getElementById("accountMenu");
const accountDisplayName = document.getElementById("accountDisplayName");
const accountType = document.getElementById("accountType");
const signOutLink = document.getElementById("signOutLink");
let toastTimer;

// Show the actual sign-in identifier in this frontend preview until the profile API supplies the account name.
try {
  const previewIdentity = JSON.parse(sessionStorage.getItem("saarathiPreviewIdentity") || "null");
  if (previewIdentity?.loginId) {
    accountDisplayName.textContent = previewIdentity.loginId;
    accountType.textContent = `${previewIdentity.loginType === "ic" ? "IC number" : "Mobile number"} · Administrator`;
  }
} catch {
  accountDisplayName.textContent = "Administrator account";
}

// Toasts explain prototype controls without implying that data has been saved or sent.
function showToast(message) {
  window.clearTimeout(toastTimer);
  toastMessage.textContent = message;
  toastMessage.classList.add("isVisible");
  toastTimer = window.setTimeout(() => toastMessage.classList.remove("isVisible"), 2800);
}

// Keep the mobile drawer and its scrim synchronized for pointer and keyboard users.
function setNavigationOpen(isOpen) {
  sideNav.classList.toggle("isOpen", isOpen);
  navScrim.classList.toggle("isOpen", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
}

// Update the selected section while making clear that only the overview is implemented in this first pass.
navLinks.forEach((navLink) => {
  navLink.addEventListener("click", () => {
    const selectedView = navLink.dataset.view;
    document.querySelectorAll(".navLink").forEach((item) => item.classList.toggle("isActive", item.dataset.view === selectedView));
    const selectedNavLink = document.querySelector(`.navLink[data-view="${selectedView}"]`);
    const selectedLabel = selectedNavLink?.querySelector("span:nth-child(2)")?.textContent.trim() || "Overview";
    currentSection.textContent = selectedLabel;
    setNavigationOpen(false);
    if (selectedView !== "overview") showToast(`${selectedLabel} is queued for the next Admin portal screen.`);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

// BACKEND HANDOFF: replace this local sample search with GET /api/students?search=... and enforce the authenticated institution scope on the server.
studentSearch.addEventListener("input", () => {
  const searchTerm = studentSearch.value.trim().toLocaleLowerCase();
  let visibleCount = 0;
  studentRows.forEach((studentRow) => {
    const isMatch = studentRow.textContent.toLocaleLowerCase().includes(searchTerm);
    studentRow.hidden = !isMatch;
    if (isMatch) visibleCount += 1;
  });
  emptySearch.hidden = visibleCount !== 0;
});

// The mobile menu button and scrim close the responsive navigation drawer.
menuButton.addEventListener("click", () => setNavigationOpen(!sideNav.classList.contains("isOpen")));
navScrim.addEventListener("click", () => setNavigationOpen(false));

// Dashboard actions provide honest local feedback until their corresponding workflows are built.
notificationButton.addEventListener("click", () => showToast("You have 3 unread school notifications."));
document.getElementById("institutionPicker").addEventListener("click", () => showToast("Institution switching will be available for multi-school accounts."));
document.getElementById("addStudentButton").addEventListener("click", () => showToast("Student registration is the next Admin workflow to build."));
document.getElementById("exportButton").addEventListener("click", () => showToast("Reports and exports will be connected in the Reports workspace."));
document.getElementById("accountMenuButton").addEventListener("click", () => {
  accountMenu.hidden = !accountMenu.hidden;
});
signOutLink.addEventListener("click", () => sessionStorage.removeItem("saarathiPreviewIdentity"));
document.querySelectorAll(".rowMore").forEach((rowButton) => rowButton.addEventListener("click", () => showToast("Student record actions will be available in the student workspace.")));

// Format the date using the device locale until institution time-zone settings are introduced.
const pageDate = document.getElementById("pageDate");
if (pageDate) pageDate.textContent = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date()).toLocaleUpperCase();
document.getElementById("currentYear").textContent = String(new Date().getFullYear());
