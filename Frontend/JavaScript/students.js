// File purpose: renders student records and manages student creation, editing, invitations, profile photos, and safe deletion previews.

// Update the local portrait preview; the backend will store an uploaded photo URL on the student record.
function setStudentPhoto(photoUrl) {
  selectedStudentPhotoUrl = photoUrl || "";
  studentPhotoPreview.hidden = !selectedStudentPhotoUrl;
  studentPhotoPlaceholder.hidden = Boolean(selectedStudentPhotoUrl);
  if (selectedStudentPhotoUrl)
    studentPhotoPreview.src = selectedStudentPhotoUrl;
  else studentPhotoPreview.removeAttribute("src");
}

// Preview a chosen portrait locally and reject files that are not supported image formats.
studentPhotoInput.addEventListener("change", () => {
  const photoFile = studentPhotoInput.files?.[0];
  if (!photoFile) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(photoFile.type)) {
    studentFormFeedback.textContent = "Choose a JPG, PNG, or WebP image.";
    studentPhotoInput.value = "";
    return;
  }
  selectedStudentPhotoFile = photoFile;
  studentFormFeedback.textContent = "";
  setStudentPhoto(URL.createObjectURL(photoFile));
});

// Use the selected institution country to populate region, licence type, and vehicle class options.
function populateOptions(selectElement, placeholder, options) {
  const placeholderOption = new Option(placeholder, "", true, true);
  placeholderOption.disabled = true;
  selectElement.replaceChildren(placeholderOption);
  options.forEach((option) => {
    const optionItem =
      typeof option === "string"
        ? new Option(option, option)
        : new Option(option.label, option.value);
    selectElement.append(optionItem);
  });
}

studentRegionName.textContent =
  studentInstitutionCountry === "India"
    ? "State / Union territory"
    : "Province";
studentCountry.value = studentInstitutionCountry;
studentMobilePrefix.textContent =
  countryCallingCodeByCountry[studentInstitutionCountry];
populateOptions(
  studentState,
  studentInstitutionCountry === "India"
    ? "Select state or union territory"
    : "Select province",
  regionOptionsByCountry[studentInstitutionCountry],
);
populateOptions(
  document.getElementById("studentLicenceType"),
  "Select licence type",
  licenceTypeOptionsByCountry[studentInstitutionCountry],
);
populateOptions(
  document.getElementById("studentLicenceClass"),
  "Select vehicle class",
  licenceClassOptionsByCountry[studentInstitutionCountry],
);

// Prefer the student’s entered name for confirmations while keeping numbered labels in the directory.
function getStudentDisplayName(student) {
  const studentName = [student.firstName, student.middleName, student.lastName]
    .filter(Boolean)
    .join(" ");
  return (
    studentName || `Student ${String(student.studentNumber).padStart(2, "0")}`
  );
}

// Show the selected student’s identifying and training details before confirming removal.
function openStudentDeleteConfirmation(studentNumber) {
  studentToConfirmDeletion =
    studentRecords.find((student) => student.studentNumber === studentNumber) ||
    null;
  if (!studentToConfirmDeletion) return;
  const studentName = getStudentDisplayName(studentToConfirmDeletion);
  document.getElementById("deleteStudentName").textContent = studentName;
  document.getElementById("deleteStudentAdmission").textContent =
    studentToConfirmDeletion.admissionNumber;
  document.getElementById("deleteStudentModules").textContent =
    studentToConfirmDeletion.modules.join(", ") || "Not allocated";
  document.getElementById("deleteStudentInstructors").textContent =
    studentToConfirmDeletion.instructors.join(", ") || "Not assigned";
  document.getElementById("deleteStudentStatus").textContent =
    studentToConfirmDeletion.status.charAt(0).toLocaleUpperCase() +
    studentToConfirmDeletion.status.slice(1);
  document.getElementById("deleteConfirmTitle").textContent =
    `Delete ${studentName}?`;
  deleteConfirmDialog.showModal();
}

// Enforce a deliberate one-second pointer or keyboard hold before showing the delete confirmation.
function attachDeleteHold(button, studentNumber) {
  const startDeleteHold = (event) => {
    if (event.type === "pointerdown" && event.button !== 0) return;
    if (
      event.type === "keydown" &&
      (event.repeat || !["Enter", " "].includes(event.key))
    )
      return;
    if (deleteHoldTimer) return;
    if (event.type === "keydown") event.preventDefault();
    activeDeleteButton = button;
    button.classList.add("isHolding");
    button.querySelector("[data-delete-label]").textContent = "Keep holding";
    const completeDeleteHold = () => {
      if (activeDeleteButton !== button) return;
      clearDeleteHold(button);
      openStudentDeleteConfirmation(studentNumber);
    };
    button.onanimationend = (animationEvent) => {
      if (animationEvent.animationName === "studentDeleteHoldFill")
        completeDeleteHold();
    };
    deleteHoldTimer = window.setTimeout(
      completeDeleteHold,
      studentDeleteHoldDuration + 100,
    );
  };
  const cancelDeleteHold = () => clearDeleteHold(button);
  button.addEventListener("pointerdown", startDeleteHold);
  button.addEventListener("pointerup", cancelDeleteHold);
  button.addEventListener("pointerleave", cancelDeleteHold);
  button.addEventListener("pointercancel", cancelDeleteHold);
  button.addEventListener("keydown", startDeleteHold);
  button.addEventListener("keyup", cancelDeleteHold);
  button.addEventListener("blur", cancelDeleteHold);
  button.addEventListener("click", (event) => event.preventDefault());
}

// Reset the visual hold state when the user releases, leaves, or cancels the delete press.
function clearDeleteHold(button) {
  if (activeDeleteButton !== button) return;
  window.clearTimeout(deleteHoldTimer);
  deleteHoldTimer = null;
  activeDeleteButton = null;
  button.classList.remove("isHolding");
  button.onanimationend = null;
  button.querySelector("[data-delete-label]").textContent = "Hold to delete";
}

// Remove a pending record from the preview and keep its original position available for the undo action.
function confirmStudentDeletion() {
  if (!studentToConfirmDeletion) return;
  if (pendingStudentDeletion) finalizeStudentDeletion();
  const studentIndex = studentRecords.findIndex(
    (student) =>
      student.studentNumber === studentToConfirmDeletion.studentNumber,
  );
  if (studentIndex < 0) return;
  const [deletedStudent] = studentRecords.splice(studentIndex, 1);
  const deletedStudentName = getStudentDisplayName(deletedStudent);
  studentToConfirmDeletion = null;
  deleteConfirmDialog.close();
  pendingStudentDeletion = { student: deletedStudent, index: studentIndex };
  renderStudents();
  document.getElementById("deleteUndoMessage").textContent =
    `${deletedStudentName} deleted.`;
  const undoButton = document.getElementById("undoDeleteStudent");
  let secondsRemaining = 5;
  undoButton.textContent = `Undo (${secondsRemaining}s)`;
  document.getElementById("deleteUndoToast").hidden = false;
  pendingDeletionTimer = window.setTimeout(finalizeStudentDeletion, 5000);
  deletionCountdownTimer = window.setInterval(() => {
    secondsRemaining -= 1;
    if (secondsRemaining > 0)
      undoButton.textContent = `Undo (${secondsRemaining}s)`;
  }, 1000);
}

// End the undo period and leave the student removed from this local preview list.
function finalizeStudentDeletion() {
  window.clearTimeout(pendingDeletionTimer);
  window.clearInterval(deletionCountdownTimer);
  pendingDeletionTimer = null;
  deletionCountdownTimer = null;
  pendingStudentDeletion = null;
  document.getElementById("deleteUndoToast").hidden = true;
}

// Restore the removed student to the same position if the undo action is used within five seconds.
function undoStudentDeletion() {
  if (!pendingStudentDeletion) return;
  const { student, index } = pendingStudentDeletion;
  window.clearTimeout(pendingDeletionTimer);
  window.clearInterval(deletionCountdownTimer);
  pendingStudentDeletion = null;
  pendingDeletionTimer = null;
  deletionCountdownTimer = null;
  document.getElementById("deleteUndoToast").hidden = true;
  studentRecords.splice(index, 0, student);
  renderStudents();
  showToast(`${getStudentDisplayName(student)} restored.`);
}

// Use the sign-in identifier for the preview account card; the backend profile endpoint will provide the real name.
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

// Show prototype feedback without suggesting that data has been sent to or saved by a server.
function showToast(message) {
  window.clearTimeout(toastTimer);
  toastMessage.textContent = message;
  toastMessage.classList.add("isVisible");
  toastTimer = window.setTimeout(
    () => toastMessage.classList.remove("isVisible"),
    3200,
  );
}

// Create a local student invitation preview; the backend will replace this ID and URL with a one-time issued token.
function openStudentInvitation(studentRecord) {
  const inviteId =
    window.crypto?.randomUUID?.() ||
    `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
  const inviteUrl = new URL("./student-app.html", window.location.href);
  inviteUrl.searchParams.set("invite", inviteId);
  const inviteMessage = `Open your Saarathi student app: ${inviteUrl.href}`;
  const studentName =
    [studentRecord.firstName, studentRecord.lastName]
      .filter(Boolean)
      .join(" ") ||
    `Student ${String(studentRecord.studentNumber).padStart(2, "0")}`;
  document.getElementById("studentInviteDescription").textContent =
    `Share this student app link with ${studentName} or let them scan the code.`;
  studentInviteLink.value = inviteUrl.href;
  document.getElementById("shareStudentWhatsapp").href =
    `https://wa.me/?text=${encodeURIComponent(inviteMessage)}`;
  document.getElementById("shareStudentEmail").href =
    `mailto:?subject=${encodeURIComponent("Your Saarathi student app access")}&body=${encodeURIComponent(inviteMessage)}`;
  document.getElementById("shareStudentMessage").href =
    `sms:?body=${encodeURIComponent(inviteMessage)}`;
  studentInviteQr.replaceChildren();
  const rootStyle = getComputedStyle(document.documentElement);
  const qrSize = Math.round(
    Number.parseFloat(rootStyle.fontSize) *
      Number.parseFloat(rootStyle.getPropertyValue("--sizeStudentQr")),
  );
  new QRCode(studentInviteQr, {
    text: inviteUrl.href,
    width: qrSize,
    height: qrSize,
    colorDark: rootStyle.getPropertyValue("--colorInk").trim(),
    colorLight: rootStyle.getPropertyValue("--colorPanel").trim(),
    correctLevel: QRCode.CorrectLevel.M,
  });
  studentInviteDialog.showModal();
}

// Copy the generated student link for sharing in any other communication channel.
async function copyStudentInvitation() {
  try {
    await navigator.clipboard.writeText(studentInviteLink.value);
  } catch {
    studentInviteLink.select();
    document.execCommand("copy");
  }
  document.getElementById("inviteCopyFeedback").textContent =
    "Student app link copied.";
}

// Render student totals and outcome counts from the records currently in the local directory.
function renderStudentSummaryMetrics() {
  const activeStudentCount = studentRecords.filter(
    (studentRecord) => studentRecord.status === "active",
  ).length;
  const passedStudentCount = studentRecords.filter(
    (studentRecord) => studentRecord.status === "passed",
  ).length;
  const failedStudentCount = studentRecords.filter(
    (studentRecord) => studentRecord.status === "failed",
  ).length;
  const studentMetricValues = [
    [
      "Total learners",
      String(studentRecords.length),
      "Across all student statuses",
    ],
    [
      "Active learners",
      String(activeStudentCount),
      "Currently progressing through training",
    ],
    [
      "Passed / failed",
      `${passedStudentCount} / ${failedStudentCount}`,
      "Recorded learner outcomes",
    ],
  ];
  studentSummaryMetrics.replaceChildren();
  studentMetricValues.forEach(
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
      studentSummaryMetrics.append(metricCard);
    },
  );
}

// Build table rows with text nodes so entered student details are never interpreted as markup.
function renderStudents() {
  renderStudentSummaryMetrics();
  const query = studentSearch.value.trim().toLocaleLowerCase();
  studentRows.replaceChildren();
  const visibleStudents = studentRecords.filter((student) => {
    const matchesStatus =
      selectedStatus === "all" || student.status === selectedStatus;
    const searchableText = [
      student.admissionNumber,
      student.modules.join(" "),
      student.instructors.join(" "),
      `student ${String(student.studentNumber).padStart(2, "0")}`,
      student.mobile,
    ]
      .join(" ")
      .toLocaleLowerCase();
    return matchesStatus && searchableText.includes(query);
  });
  visibleStudents.forEach((student) => {
    const row = document.createElement("tr");
    const studentCell = document.createElement("td");
    const studentName = document.createElement("span");
    const avatar = document.createElement("span");
    const identity = document.createElement("span");
    const displayName = document.createElement("strong");
    const accountLabel = document.createElement("small");
    const moduleCell = document.createElement("td");
    const instructorCell = document.createElement("td");
    const statusCell = document.createElement("td");
    const statusLabel = document.createElement("span");
    const actionCell = document.createElement("td");
    const rowActions = document.createElement("div");
    const editButton = document.createElement("button");
    const deleteButton = document.createElement("button");
    const numberLabel = String(student.studentNumber).padStart(2, "0");
    studentName.className = "studentNameCell";
    avatar.className = `tableAvatar ${["avatarBlue", "avatarRose", "avatarGold"][student.studentNumber % 3]}`;
    avatar.textContent = numberLabel;
    displayName.textContent = `Student ${numberLabel}`;
    accountLabel.textContent = `Student account ${numberLabel}`;
    identity.append(displayName, accountLabel);
    studentName.append(avatar, identity);
    studentCell.append(studentName);
    moduleCell.textContent = student.modules.length
      ? student.modules.join(", ")
      : "Not allocated";
    instructorCell.textContent = student.instructors.length
      ? student.instructors.join(", ")
      : "Not assigned";
    statusLabel.className = "studentStatus";
    statusLabel.dataset.status = student.status;
    statusLabel.textContent =
      student.status.charAt(0).toLocaleUpperCase() + student.status.slice(1);
    statusCell.append(statusLabel);
    editButton.className = "studentEditButton";
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.setAttribute("aria-label", `Edit Student ${numberLabel}`);
    editButton.addEventListener("click", () =>
      openStudentDialog(student.studentNumber),
    );
    deleteButton.className = "deleteStudentButton";
    deleteButton.type = "button";
    deleteButton.title = `Press and hold for one second to delete Student ${numberLabel}`;
    deleteButton.setAttribute(
      "aria-label",
      `Press and hold for one second to delete Student ${numberLabel}`,
    );
    const deleteIcon = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "svg",
    );
    deleteIcon.setAttribute("viewBox", "0 0 24 24");
    deleteIcon.setAttribute("aria-hidden", "true");
    const deletePath = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "path",
    );
    deletePath.setAttribute(
      "d",
      "M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3",
    );
    deleteIcon.append(deletePath);
    const deleteLabel = document.createElement("span");
    deleteLabel.dataset.deleteLabel = "true";
    deleteLabel.textContent = "Hold to delete";
    deleteButton.append(deleteIcon, deleteLabel);
    attachDeleteHold(deleteButton, student.studentNumber);
    rowActions.className = "studentRowActions";
    rowActions.append(editButton, deleteButton);
    actionCell.append(rowActions);
    row.append(studentCell);
    const admissionCell = document.createElement("td");
    admissionCell.textContent = student.admissionNumber;
    row.append(
      admissionCell,
      moduleCell,
      instructorCell,
      statusCell,
      actionCell,
    );
    studentRows.append(row);
  });
  document.getElementById("emptyStudents").hidden = visibleStudents.length > 0;
}

// Keep the status controls and the rendered list in sync for mouse, touch, and keyboard users.
statusFilters.forEach((filterButton) =>
  filterButton.addEventListener("click", () => {
    selectedStatus = filterButton.dataset.statusFilter;
    statusFilters.forEach((item) => {
      const isSelected = item === filterButton;
      item.classList.toggle("isSelected", isSelected);
      item.setAttribute("aria-pressed", String(isSelected));
    });
    renderStudents();
  }),
);
studentSearch.addEventListener("input", renderStudents);

// Reset the profile editor for new records or prefill it for an existing preview student.
function openStudentDialog(studentNumber = null) {
  editingStudentNumber = studentNumber;
  studentForm.reset();
  studentCountry.value = studentInstitutionCountry;
  studentMobilePrefix.textContent =
    countryCallingCodeByCountry[studentInstitutionCountry];
  studentFormFeedback.textContent = "";
  const student = studentRecords.find(
    (record) => record.studentNumber === studentNumber,
  );
  selectedStudentPhotoFile = student?.photoFile || null;
  setStudentPhoto(student?.photoUrl || "");
  document.getElementById("studentDialogTitle").textContent = student
    ? `Edit Student ${String(studentNumber).padStart(2, "0")}`
    : "Add student";
  if (student) {
    document.getElementById("studentSalutation").value = student.salutation;
    document.getElementById("studentFirstName").value = student.firstName;
    document.getElementById("studentMiddleName").value = student.middleName;
    document.getElementById("studentLastName").value = student.lastName;
    document.getElementById("studentDateOfBirth").value = student.dateOfBirth;
    document.getElementById("studentGender").value = student.gender || "";
    document.getElementById("studentAddressLine1").value =
      student.address?.line1 || "";
    document.getElementById("studentAddressLine2").value =
      student.address?.line2 || "";
    document.getElementById("studentCity").value = student.address?.city || "";
    studentState.value = student.address?.state || "";
    studentCountry.value = studentInstitutionCountry;
    document.getElementById("studentPostalCode").value =
      student.address?.postalCode || "";
    document.getElementById("studentNationalId").value = student.nationalId;
    document.getElementById("studentIdType").value = student.idType;
    document.getElementById("studentLearnerLicence").value =
      student.learnerLicence;
    document.getElementById("studentLicenceType").value = student.licenceType;
    document.getElementById("studentLicenceClass").value =
      student.licenceClass || "";
    studentMobile.value = getMobileLocalNumber(
      student.mobile,
      studentMobilePrefix.textContent,
    );
    document.querySelectorAll("[name='studentModules']").forEach((control) => {
      control.checked = student.modules.includes(control.value);
    });
    document
      .querySelectorAll("[name='studentInstructors']")
      .forEach((control) => {
        control.checked = student.instructors.includes(control.value);
      });
    document.getElementById("studentStatus").value =
      student.status.charAt(0).toLocaleUpperCase() + student.status.slice(1);
  }
  studentDialog.showModal();
}

// BACKEND HANDOFF: assign a unique institution-scoped admission number on the server; resolve the selected institution country, load its region and licence references, upload the optional photo, and map student data into POST /api/students or PUT /api/students/{studentId}.
studentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  studentFormFeedback.textContent = "";
  if (!studentForm.reportValidity()) return;
  const modules = Array.from(
    document.querySelectorAll("[name='studentModules']:checked"),
    (control) => control.value,
  );
  if (!modules.length) {
    studentFormFeedback.textContent = "Select at least one driving module.";
    return;
  }
  const isNewStudent = editingStudentNumber === null;
  const studentNumber =
    editingStudentNumber ??
    Math.max(...studentRecords.map((record) => record.studentNumber)) + 1;
  const admissionNumber = isNewStudent
    ? `STU-${String(studentNumber).padStart(3, "0")}`
    : studentRecords.find((student) => student.studentNumber === studentNumber)
        .admissionNumber;
  const status = document
    .getElementById("studentStatus")
    .value.toLocaleLowerCase();
  const studentRecord = {
    studentNumber,
    admissionNumber,
    modules,
    instructors: Array.from(
      document.querySelectorAll("[name='studentInstructors']:checked"),
      (control) => control.value,
    ),
    status,
    salutation: document.getElementById("studentSalutation").value,
    firstName: document.getElementById("studentFirstName").value.trim(),
    middleName: document.getElementById("studentMiddleName").value.trim(),
    lastName: document.getElementById("studentLastName").value.trim(),
    dateOfBirth: document.getElementById("studentDateOfBirth").value,
    gender: document.getElementById("studentGender").value,
    address: {
      line1: document.getElementById("studentAddressLine1").value.trim(),
      line2: document.getElementById("studentAddressLine2").value.trim(),
      city: document.getElementById("studentCity").value.trim(),
      state: studentState.value,
      country: studentInstitutionCountry,
      postalCode: document.getElementById("studentPostalCode").value.trim(),
    },
    nationalId: document.getElementById("studentNationalId").value.trim(),
    idType: document.getElementById("studentIdType").value,
    learnerLicence: document
      .getElementById("studentLearnerLicence")
      .value.trim(),
    licenceType: document.getElementById("studentLicenceType").value,
    licenceClass: document.getElementById("studentLicenceClass").value,
    mobile: studentMobile.value.trim()
      ? `${studentMobilePrefix.textContent}${studentMobile.value.trim()}`
      : "",
    photoFile: selectedStudentPhotoFile,
    photoUrl: selectedStudentPhotoUrl,
  };
  if (editingStudentNumber === null) studentRecords.push(studentRecord);
  else
    studentRecords = studentRecords.map((student) =>
      student.studentNumber === editingStudentNumber ? studentRecord : student,
    );
  studentDialog.close();
  renderStudents();
  if (isNewStudent) openStudentInvitation(studentRecord);
  else
    showToast(
      `Student ${String(studentNumber).padStart(2, "0")} updated in this preview only. Nothing was sent or saved.`,
    );
});

// Keep dialog controls, mobile navigation, and local account cleanup connected to their visible actions.
document
  .getElementById("addStudentButton")
  .addEventListener("click", () => openStudentDialog());
document
  .getElementById("closeStudentDialog")
  .addEventListener("click", () => studentDialog.close());
document
  .getElementById("cancelStudentDialog")
  .addEventListener("click", () => studentDialog.close());
studentDialog.addEventListener("click", (event) => {
  if (event.target === studentDialog) studentDialog.close();
});
document
  .getElementById("closeStudentInvite")
  .addEventListener("click", () => studentInviteDialog.close());
document
  .getElementById("finishStudentInvite")
  .addEventListener("click", () => studentInviteDialog.close());
document
  .getElementById("copyStudentInvite")
  .addEventListener("click", copyStudentInvitation);
studentInviteDialog.addEventListener("click", (event) => {
  if (event.target === studentInviteDialog) studentInviteDialog.close();
});
// BACKEND HANDOFF: mark a deletion reversible during the five-second window, then finalize DELETE /api/students/{studentId} only after it expires.
document
  .getElementById("confirmDeleteStudent")
  .addEventListener("click", confirmStudentDeletion);
document.getElementById("cancelDeleteStudent").addEventListener("click", () => {
  studentToConfirmDeletion = null;
  deleteConfirmDialog.close();
});
document.getElementById("closeDeleteConfirm").addEventListener("click", () => {
  studentToConfirmDeletion = null;
  deleteConfirmDialog.close();
});
deleteConfirmDialog.addEventListener("click", (event) => {
  if (event.target === deleteConfirmDialog) {
    studentToConfirmDeletion = null;
    deleteConfirmDialog.close();
  }
});
document
  .getElementById("undoDeleteStudent")
  .addEventListener("click", undoStudentDeletion);
menuButton.addEventListener("click", () => {
  const isOpen = !sideNav.classList.contains("isOpen");
  sideNav.classList.toggle("isOpen", isOpen);
  navScrim.classList.toggle("isOpen", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute(
    "aria-label",
    isOpen ? "Close navigation" : "Open navigation",
  );
});
navScrim.addEventListener("click", () => {
  sideNav.classList.remove("isOpen");
  navScrim.classList.remove("isOpen");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
});
document
  .getElementById("institutionPicker")
  .addEventListener("click", () =>
    showToast(
      "Institution switching will connect when multi-school accounts are enabled.",
    ),
  );
document.getElementById("accountMenuButton").addEventListener("click", () => {
  accountMenu.hidden = !accountMenu.hidden;
});
document.getElementById("signOutLink").addEventListener("click", () => {
  try {
    sessionStorage.removeItem("saarathiPreviewIdentity");
  } catch {
    /* The server session will be cleared by the connected logout endpoint. */
  }
});
document.getElementById("currentYear").textContent = String(
  new Date().getFullYear(),
);
renderStudents();
// Open a selected dashboard student record after following its contextual More link.
if (
  requestedStudentNumber &&
  studentRecords.some(
    (student) => student.studentNumber === requestedStudentNumber,
  )
)
  openStudentDialog(requestedStudentNumber);
