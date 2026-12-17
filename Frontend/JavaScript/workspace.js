// File purpose: renders routed Admin workspace pages from local preview data and handles search and responsive navigation.

document.title = `${section.title} · Saarathi Admin`;
document.getElementById("workspaceEyebrow").textContent = section.eyebrow;
workspaceTitle.textContent = section.title;
document.getElementById("workspaceCopy").textContent = section.copy;
document.getElementById("workspaceListTitle").textContent = section.listTitle;
document.getElementById("workspaceListCopy").textContent = section.listCopy;
document.getElementById("workspaceCount").textContent =
  `${section.rows.length} records`;
document.getElementById("currentYear").textContent = String(
  new Date().getFullYear(),
);

// Build summary cards from the selected page’s sample metrics.
section.metrics.forEach(([label, value, detail]) => {
  const metricCard = document.createElement("article");
  metricCard.className = "workspaceMetricCard";
  const metricLabel = document.createElement("span");
  metricLabel.textContent = label;
  const metricValue = document.createElement("strong");
  metricValue.textContent = value;
  const metricDetail = document.createElement("small");
  metricDetail.textContent = detail;
  metricCard.append(metricLabel, metricValue, metricDetail);
  document.getElementById("workspaceMetrics").append(metricCard);
});

// Create table labels and row values as text so sample records are never interpreted as markup.
section.columns.forEach((columnName) => {
  const headerCell = document.createElement("th");
  headerCell.textContent = columnName;
  tableHeaderRow.append(headerCell);
});
workspaceTableHead.append(tableHeaderRow);
section.rows.forEach((record) => {
  const tableRow = document.createElement("tr");
  record.forEach((value) => {
    const tableCell = document.createElement("td");
    tableCell.textContent = value;
    if (
      [
        "Active",
        "Available",
        "In progress",
        "Ready",
        "Booked",
        "In use",
        "Replied",
      ].includes(value)
    ) {
      const statusPill = document.createElement("span");
      statusPill.className = "workspaceStatus workspaceStatusPositive";
      statusPill.textContent = value;
      tableCell.replaceChildren(statusPill);
    } else if (
      [
        "Review",
        "Service due",
        "Unread",
        "Result pending",
        "Unavailable",
      ].includes(value)
    ) {
      const statusPill = document.createElement("span");
      statusPill.className = "workspaceStatus workspaceStatusAttention";
      statusPill.textContent = value;
      tableCell.replaceChildren(statusPill);
    }
    tableRow.append(tableCell);
  });
  workspaceTableBody.append(tableRow);
});

// Filter the current section’s sample rows while the backend search endpoint is unavailable.
workspaceSearch.addEventListener("input", () => {
  const searchTerm = workspaceSearch.value.trim().toLocaleLowerCase();
  let visibleRows = 0;
  workspaceTableBody.querySelectorAll("tr").forEach((tableRow) => {
    const isMatch = tableRow.textContent
      .toLocaleLowerCase()
      .includes(searchTerm);
    tableRow.hidden = !isMatch;
    if (isMatch) visibleRows += 1;
  });
  workspaceEmpty.hidden = visibleRows > 0;
  document.getElementById("workspaceCount").textContent =
    `${visibleRows} records`;
});

// Keep the current section highlighted and provide the same mobile navigation drawer behavior as the dashboard.
document.querySelectorAll(".navLink[data-view]").forEach((navLink) => {
  const isCurrentView = navLink.dataset.view === selectedView;
  navLink.classList.toggle("isActive", isCurrentView);
  if (isCurrentView) navLink.setAttribute("aria-current", "page");
});
// Synchronize the workspace navigation drawer and its accessibility labels.
function setNavigationOpen(isOpen) {
  sideNav.classList.toggle("isOpen", isOpen);
  navScrim.classList.toggle("isOpen", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute(
    "aria-label",
    isOpen ? "Close navigation" : "Open navigation",
  );
}
menuButton.addEventListener("click", () =>
  setNavigationOpen(!sideNav.classList.contains("isOpen")),
);
navScrim.addEventListener("click", () => setNavigationOpen(false));
try {
  const previewIdentity = JSON.parse(
    sessionStorage.getItem("saarathiPreviewIdentity") || "null",
  );
  if (previewIdentity?.loginId) {
    document.getElementById("accountDisplayName").textContent =
      previewIdentity.loginId;
    document.getElementById("accountType").textContent =
      `${previewIdentity.loginType === "ic" ? "IC number" : "Mobile number"} · Administrator`;
  }
} catch {
  document.getElementById("accountDisplayName").textContent =
    "Administrator account";
}
