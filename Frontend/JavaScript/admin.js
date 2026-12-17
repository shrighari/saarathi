// File purpose: handles dashboard navigation, account preview, search, notifications, and local feedback until backend services are connected.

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

// Keep the mobile navigation drawer in sync while anchor links open their selected Admin page.
navLinks.forEach((navLink) => {
  navLink.addEventListener("click", () => {
    const selectedView = navLink.dataset.view;
    document.querySelectorAll(".navLink").forEach((item) => item.classList.toggle("isActive", item.dataset.view === selectedView));
    setNavigationOpen(false);
    if (selectedView === "overview") window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

// BACKEND HANDOFF: replace this local sample search with GET /api/students?search=... and enforce the authenticated institution scope on the server.
studentSearch.addEventListener("input", () => {
  const searchTerm = studentSearch.value.trim().toLocaleLowerCase();
  let visibleCount = 0;
  adminStudentRows.forEach((studentRow) => {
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
document.getElementById("accountMenuButton").addEventListener("click", () => {
  accountMenu.hidden = !accountMenu.hidden;
});
signOutLink.addEventListener("click", () => sessionStorage.removeItem("saarathiPreviewIdentity"));
// Format the date using the device locale until institution time-zone settings are introduced.
if (pageDate) pageDate.textContent = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date()).toLocaleUpperCase();
document.getElementById("currentYear").textContent = String(new Date().getFullYear());
