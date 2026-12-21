// File purpose: renders routed Admin workspace pages and manages shared navigation and account details.

// Populate the generic section summary and searchable record table for non-instructor routes.
function renderGenericWorkspace() {
  document.title = `${section.title} · Saarathi Admin`;
  workspaceEyebrow.hidden = false;
  workspaceEyebrow.textContent = section.eyebrow;
  workspaceTitle.textContent = section.title;
  workspaceCopy.textContent = section.copy;
  workspaceListTitle.textContent = section.listTitle;
  workspaceListCopy.textContent = section.listCopy;
  workspaceCountElement.textContent = `${section.rows.length} records`;
  currentYearElement.textContent = String(new Date().getFullYear());
  instructorHeaderActions.hidden = true;
  instructorManagement.hidden = true;
  workspaceTableCard.hidden = false;
  workspaceMetrics.replaceChildren();
  section.metrics.forEach(
    ([metricLabelText, metricValueText, metricDetailText]) => {
      const metricCard = document.createElement("article");
      const metricLabel = document.createElement("span");
      const metricValue = document.createElement("strong");
      const metricDetail = document.createElement("small");
      metricCard.className = "workspaceMetricCard";
      metricLabel.textContent = metricLabelText;
      metricValue.textContent = metricValueText;
      metricDetail.textContent = metricDetailText;
      metricCard.append(metricLabel, metricValue, metricDetail);
      workspaceMetrics.append(metricCard);
    },
  );
  tableHeaderRow = document.createElement("tr");
  section.columns.forEach((columnName) => {
    const headerCell = document.createElement("th");
    headerCell.scope = "col";
    headerCell.textContent = columnName;
    tableHeaderRow.append(headerCell);
  });
  workspaceTableHead.replaceChildren(tableHeaderRow);
  workspaceTableBody.replaceChildren();
  section.rows.forEach((record) => {
    const tableRow = document.createElement("tr");
    record.forEach((cellValue) => {
      const tableCell = document.createElement("td");
      tableCell.textContent = cellValue;
      if (
        [
          "Active",
          "Available",
          "In progress",
          "Ready",
          "Booked",
          "In use",
          "Replied",
        ].includes(cellValue)
      ) {
        const statusPill = document.createElement("span");
        statusPill.className = "workspaceStatus workspaceStatusPositive";
        statusPill.textContent = cellValue;
        tableCell.replaceChildren(statusPill);
      } else if (
        [
          "Review",
          "Service due",
          "Unread",
          "Result pending",
          "Unavailable",
        ].includes(cellValue)
      ) {
        const statusPill = document.createElement("span");
        statusPill.className = "workspaceStatus workspaceStatusAttention";
        statusPill.textContent = cellValue;
        tableCell.replaceChildren(statusPill);
      }
      tableRow.append(tableCell);
    });
    workspaceTableBody.append(tableRow);
  });
  workspaceSearch.addEventListener("input", filterGenericWorkspaceRows);
}

// Filter the currently rendered generic workspace table using its visible cell text.
function filterGenericWorkspaceRows() {
  const searchTerm = workspaceSearch.value.trim().toLocaleLowerCase();
  let visibleRowCount = 0;
  workspaceTableBody.querySelectorAll("tr").forEach((tableRow) => {
    const isVisible = tableRow.textContent
      .toLocaleLowerCase()
      .includes(searchTerm);
    tableRow.hidden = !isVisible;
    if (isVisible) visibleRowCount += 1;
  });
  workspaceEmpty.hidden = visibleRowCount > 0;
  workspaceCountElement.textContent = `${visibleRowCount} records`;
}

// Synchronize the shared navigation drawer with its accessibility labels.
function setNavigationOpen(isOpen) {
  sideNav.classList.toggle("isOpen", isOpen);
  navScrim.classList.toggle("isOpen", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute(
    "aria-label",
    isOpen ? "Close navigation" : "Open navigation",
  );
}

// Apply the active route styling and current page accessibility state to navigation links.
function setCurrentWorkspaceNavigation() {
  document.querySelectorAll(".navLink[data-view]").forEach((navLink) => {
    const isCurrentView = navLink.dataset.view === selectedView;
    navLink.classList.toggle("isActive", isCurrentView);
    if (isCurrentView) navLink.setAttribute("aria-current", "page");
    else navLink.removeAttribute("aria-current");
  });
}

// Restore the administrator identity shown in the shared workspace sidebar.
function restoreWorkspaceIdentity() {
  try {
    const previewIdentity = JSON.parse(
      sessionStorage.getItem("saarathiPreviewIdentity") || "null",
    );
    if (previewIdentity?.loginId) {
      accountDisplayName.textContent = previewIdentity.loginId;
      accountType.textContent = `${previewIdentity.loginType === "ic" ? "IC number" : "Mobile number"} · Administrator`;
    }
  } catch {
    accountDisplayName.textContent = "Administrator account";
  }
}

// Initialize the shared workspace route, sidebar navigation, and administrator identity.
function initializeWorkspace() {
  setCurrentWorkspaceNavigation();
  menuButton.addEventListener("click", () =>
    setNavigationOpen(!sideNav.classList.contains("isOpen")),
  );
  navScrim.addEventListener("click", () => setNavigationOpen(false));
  restoreWorkspaceIdentity();
  if (selectedView !== "instructors") renderGenericWorkspace();
}

// Start the shared workspace behavior after the page declarations have loaded.
initializeWorkspace();
