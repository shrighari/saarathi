// File purpose: manages the Admin instructor directory, profile editor, module qualifications, and weekly availability preview.

// Build a readable instructor name from the profile fields while preserving numbered preview labels.
function getInstructorDisplayName(instructorRecord) {
  return [
    instructorRecord.firstName,
    instructorRecord.middleName,
    instructorRecord.lastName,
  ]
    .filter(Boolean)
    .join(" ");
}

// Create a stable visible identifier for instructor records and confirmation details.
function getInstructorCode(instructorRecord) {
  return `INS-${String(instructorRecord.instructorNumber).padStart(3, "0")}`;
}

// Count allocated learners who have not passed out and left the instructor roster.
function getInstructorStudentCount(instructorRecord) {
  const instructorName = getInstructorDisplayName(instructorRecord);
  return studentRecords.filter(
    (studentRecord) =>
      studentRecord.status !== "passed" &&
      studentRecord.instructors.includes(instructorName),
  ).length;
}

// Format the selected weekdays and hours as a compact directory summary.
function formatInstructorAvailability(instructorRecord) {
  const dayLabels = instructorRecord.availabilityDays.map((dayName) =>
    dayName.slice(0, 3),
  );
  const daySummary = dayLabels.length ? dayLabels.join(", ") : "No days set";
  const hourSummary =
    instructorRecord.availabilityStart && instructorRecord.availabilityEnd
      ? `${instructorRecord.availabilityStart}–${instructorRecord.availabilityEnd}`
      : "Hours not set";
  return `${daySummary} · ${hourSummary}`;
}

// Show the selected instructor portrait and release any unused temporary image URL.
function setInstructorPhotoPreview(photoUrl) {
  const nextPhotoUrl = photoUrl || "";
  if (
    instructorSelectedPhotoUrl.startsWith("blob:") &&
    instructorSelectedPhotoUrl !== nextPhotoUrl &&
    !instructorRecords.some(
      (instructorRecord) =>
        instructorRecord.photoUrl === instructorSelectedPhotoUrl,
    )
  ) {
    URL.revokeObjectURL(instructorSelectedPhotoUrl);
  }
  instructorSelectedPhotoUrl = nextPhotoUrl;
  instructorPhotoPreview.hidden = !instructorSelectedPhotoUrl;
  instructorPhotoPlaceholder.hidden = Boolean(instructorSelectedPhotoUrl);
  if (instructorSelectedPhotoUrl)
    instructorPhotoPreview.src = instructorSelectedPhotoUrl;
  else instructorPhotoPreview.removeAttribute("src");
}

// Prepare a local instructor app link, QR code, and share targets after the profile is saved.
function openInstructorInvitation(instructorRecord) {
  const inviteId =
    window.crypto?.randomUUID?.() ||
    `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
  const inviteUrl = new URL("./instructor-app.html", window.location.href);
  const instructorName = getInstructorDisplayName(instructorRecord);
  const mobileDigits = instructorRecord.mobile.replace(/\D/g, "");
  inviteUrl.searchParams.set("invite", inviteId);
  const inviteMessage = `Open your Saarathi instructor app: ${inviteUrl.href}`;
  instructorInviteDescription.textContent = `Share this instructor app link with ${instructorName} or let them scan the code.`;
  instructorInviteLink.value = inviteUrl.href;
  shareInstructorWhatsapp.href = `https://wa.me/${mobileDigits}?text=${encodeURIComponent(inviteMessage)}`;
  shareInstructorEmail.href = `mailto:${encodeURIComponent(instructorRecord.email || "")}?subject=${encodeURIComponent("Your Saarathi instructor app access")}&body=${encodeURIComponent(inviteMessage)}`;
  shareInstructorMessage.href = `sms:${instructorRecord.mobile}?body=${encodeURIComponent(inviteMessage)}`;
  instructorInviteCopyFeedback.textContent = "";
  instructorInviteQr.replaceChildren();
  const rootStyle = getComputedStyle(document.documentElement);
  const qrSize = Math.round(
    Number.parseFloat(rootStyle.fontSize) *
      Number.parseFloat(rootStyle.getPropertyValue("--sizeStudentQr")),
  );
  new QRCode(instructorInviteQr, {
    text: inviteUrl.href,
    width: qrSize,
    height: qrSize,
    colorDark: rootStyle.getPropertyValue("--colorInk").trim(),
    colorLight: rootStyle.getPropertyValue("--colorPanel").trim(),
    correctLevel: QRCode.CorrectLevel.M,
  });
  instructorInviteDialog.showModal();
}

// Copy the generated instructor app link, with a selection fallback for browsers without clipboard access.
async function copyInstructorInvitation() {
  try {
    await navigator.clipboard.writeText(instructorInviteLink.value);
  } catch {
    instructorInviteLink.select();
    document.execCommand("copy");
  }
  instructorInviteCopyFeedback.textContent = "Instructor app link copied.";
}

// Update the address region choices using the selected institution’s country.
function populateInstructorRegions() {
  const isIndianInstitution = studentInstitutionCountry === "India";
  const regionLabelText = isIndianInstitution
    ? "State / Union territory"
    : "Province";
  const regionPlaceholder = new Option(
    isIndianInstitution ? "Select state or union territory" : "Select province",
    "",
    true,
    true,
  );
  regionPlaceholder.disabled = true;
  instructorRegionName.textContent = regionLabelText;
  instructorCountry.value = studentInstitutionCountry;
  instructorMobilePrefix.textContent =
    countryCallingCodeByCountry[studentInstitutionCountry];
  instructorState.replaceChildren(regionPlaceholder);
  regionOptionsByCountry[studentInstitutionCountry].forEach((regionName) => {
    instructorState.append(new Option(regionName, regionName));
  });
}

// Draw selected document names with individual remove actions.
function renderInstructorDocumentList() {
  instructorDocumentList.replaceChildren();
  instructorSelectedDocuments.forEach((documentFile, documentIndex) => {
    const documentItem = document.createElement("li");
    const documentName = document.createElement("span");
    const removeDocumentButton = document.createElement("button");
    documentItem.className = "instructorDocumentItem";
    documentName.className = "instructorDocumentItemName";
    documentName.textContent = `${documentFile.name} | ${Math.max(1, Math.round(documentFile.size / 1024))} KB`;
    removeDocumentButton.className = "instructorDocumentRemove";
    removeDocumentButton.type = "button";
    removeDocumentButton.textContent = "Remove";
    removeDocumentButton.setAttribute(
      "aria-label",
      `Remove ${documentFile.name}`,
    );
    removeDocumentButton.addEventListener("click", () =>
      removeInstructorDocument(documentIndex),
    );
    documentItem.append(documentName, removeDocumentButton);
    instructorDocumentList.append(documentItem);
  });
}

// Remove one selected document from the instructor profile before saving.
function removeInstructorDocument(documentIndex) {
  instructorSelectedDocuments.splice(documentIndex, 1);
  renderInstructorDocumentList();
}

// Accept supported instructor documents and report any rejected file types.
function addInstructorDocuments() {
  const selectedFiles = Array.from(instructorDocumentInput.files || []);
  const validFiles = selectedFiles.filter((documentFile) =>
    instructorAllowedDocumentTypes.includes(documentFile.type),
  );
  const invalidFileNames = selectedFiles
    .filter(
      (documentFile) =>
        !instructorAllowedDocumentTypes.includes(documentFile.type),
    )
    .map((documentFile) => documentFile.name);
  validFiles.forEach((documentFile) => {
    const isDuplicate = instructorSelectedDocuments.some(
      (existingFile) =>
        existingFile.name === documentFile.name &&
        existingFile.size === documentFile.size &&
        existingFile.lastModified === documentFile.lastModified,
    );
    if (!isDuplicate) instructorSelectedDocuments.push(documentFile);
  });
  instructorDocumentError.hidden = invalidFileNames.length === 0;
  instructorDocumentError.textContent = invalidFileNames.length
    ? `Unsupported file type: ${invalidFileNames.join(", ")}. Use PDF, JPG, or PNG.`
    : "";
  instructorDocumentInput.value = "";
  renderInstructorDocumentList();
}

// Preview a supported instructor portrait selected from the device.
function handleInstructorPhotoSelection() {
  const photoFile = instructorPhotoInput.files?.[0];
  if (!photoFile) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(photoFile.type)) {
    instructorPhotoInput.value = "";
    showInstructorToast("Choose a JPG, PNG, or WebP photo.");
    return;
  }
  instructorSelectedPhotoFile = photoFile;
  setInstructorPhotoPreview(URL.createObjectURL(photoFile));
}

// Show the selected instructor’s details before the final delete confirmation.
function openInstructorDeleteConfirmation(instructorNumber) {
  instructorToConfirmDeletion =
    instructorRecords.find(
      (instructorRecord) =>
        instructorRecord.instructorNumber === instructorNumber,
    ) || null;
  if (!instructorToConfirmDeletion) return;
  instructorDeleteName.textContent = getInstructorDisplayName(
    instructorToConfirmDeletion,
  );
  instructorDeleteCode.textContent = getInstructorCode(
    instructorToConfirmDeletion,
  );
  instructorDeleteContact.textContent =
    [instructorToConfirmDeletion.mobile, instructorToConfirmDeletion.email]
      .filter((contactValue) => contactValue && contactValue !== "Not provided")
      .join(" | ") || "No contact details";
  instructorDeleteModules.textContent =
    instructorToConfirmDeletion.modules.join(", ") || "Not allocated";
  instructorDeleteStudents.textContent = String(
    getInstructorStudentCount(instructorToConfirmDeletion),
  );
  instructorDeleteStatus.textContent =
    instructorToConfirmDeletion.status === "active" ? "Active" : "Inactive";
  instructorDeleteTitle.textContent = `Delete ${getInstructorDisplayName(instructorToConfirmDeletion)}?`;
  instructorDeleteConfirmDialog.showModal();
}

// Require a one-second pointer or keyboard hold before presenting instructor deletion details.
function attachInstructorDeleteHold(button, instructorNumber) {
  const startInstructorDeleteHold = (event) => {
    if (event.type === "pointerdown" && event.button !== 0) return;
    if (
      event.type === "keydown" &&
      (event.repeat || !["Enter", " "].includes(event.key))
    )
      return;
    if (instructorDeleteHoldTimer) return;
    if (event.type === "keydown") event.preventDefault();
    activeInstructorDeleteButton = button;
    button.classList.add("isHolding");
    button.querySelector("[data-instructor-delete-label]").textContent =
      "Keep holding";
    const completeInstructorDeleteHold = () => {
      if (activeInstructorDeleteButton !== button) return;
      clearInstructorDeleteHold(button);
      openInstructorDeleteConfirmation(instructorNumber);
    };
    button.onanimationend = (animationEvent) => {
      if (animationEvent.animationName === "instructorDeleteHoldFill")
        completeInstructorDeleteHold();
    };
    instructorDeleteHoldTimer = window.setTimeout(
      completeInstructorDeleteHold,
      instructorDeleteHoldDuration + 100,
    );
  };
  const cancelInstructorDeleteHold = () => clearInstructorDeleteHold(button);
  button.addEventListener("pointerdown", startInstructorDeleteHold);
  button.addEventListener("pointerup", cancelInstructorDeleteHold);
  button.addEventListener("pointerleave", cancelInstructorDeleteHold);
  button.addEventListener("pointercancel", cancelInstructorDeleteHold);
  button.addEventListener("keydown", startInstructorDeleteHold);
  button.addEventListener("keyup", cancelInstructorDeleteHold);
  button.addEventListener("blur", cancelInstructorDeleteHold);
  button.addEventListener("click", (event) => event.preventDefault());
}

// Clear the instructor button’s fill animation when its hold is released or cancelled.
function clearInstructorDeleteHold(button) {
  if (activeInstructorDeleteButton !== button) return;
  window.clearTimeout(instructorDeleteHoldTimer);
  instructorDeleteHoldTimer = null;
  activeInstructorDeleteButton = null;
  button.classList.remove("isHolding");
  button.onanimationend = null;
  button.querySelector("[data-instructor-delete-label]").textContent =
    "Hold to delete";
}

// Remove the instructor from the preview list and start its five-second undo period.
function confirmInstructorDeletion() {
  if (!instructorToConfirmDeletion) return;
  if (pendingInstructorDeletion) finalizeInstructorDeletion();
  const instructorIndex = instructorRecords.findIndex(
    (instructorRecord) =>
      instructorRecord.instructorNumber ===
      instructorToConfirmDeletion.instructorNumber,
  );
  if (instructorIndex < 0) return;
  const [deletedInstructor] = instructorRecords.splice(instructorIndex, 1);
  instructorToConfirmDeletion = null;
  instructorDeleteConfirmDialog.close();
  pendingInstructorDeletion = {
    instructor: deletedInstructor,
    index: instructorIndex,
  };
  renderInstructorMetrics();
  renderInstructorDirectory();
  instructorDeleteUndoMessage.textContent = `${getInstructorDisplayName(deletedInstructor)} deleted.`;
  let secondsRemaining = 5;
  instructorDeleteUndoButton.textContent = `Undo (${secondsRemaining}s)`;
  instructorDeleteUndoToast.hidden = false;
  instructorPendingDeletionTimer = window.setTimeout(
    finalizeInstructorDeletion,
    5000,
  );
  instructorDeletionCountdownTimer = window.setInterval(() => {
    secondsRemaining -= 1;
    if (secondsRemaining > 0)
      instructorDeleteUndoButton.textContent = `Undo (${secondsRemaining}s)`;
  }, 1000);
}

// Finish the instructor removal after the undo window expires.
function finalizeInstructorDeletion() {
  window.clearTimeout(instructorPendingDeletionTimer);
  window.clearInterval(instructorDeletionCountdownTimer);
  instructorPendingDeletionTimer = null;
  instructorDeletionCountdownTimer = null;
  pendingInstructorDeletion = null;
  instructorDeleteUndoToast.hidden = true;
}

// Restore the instructor to the original directory position while the undo window remains open.
function undoInstructorDeletion() {
  if (!pendingInstructorDeletion) return;
  const { instructor, index } = pendingInstructorDeletion;
  window.clearTimeout(instructorPendingDeletionTimer);
  window.clearInterval(instructorDeletionCountdownTimer);
  pendingInstructorDeletion = null;
  instructorPendingDeletionTimer = null;
  instructorDeletionCountdownTimer = null;
  instructorDeleteUndoToast.hidden = true;
  instructorRecords.splice(index, 0, instructor);
  renderInstructorMetrics();
  renderInstructorDirectory();
  showInstructorToast(`${getInstructorDisplayName(instructor)} restored.`);
}

// Draw summary metrics from the current institution’s instructor and learner records.
function renderInstructorMetrics() {
  const activeInstructorRecords = instructorRecords.filter(
    (instructorRecord) => instructorRecord.status === "active",
  );
  const availableInstructorCount = activeInstructorRecords.filter(
    (instructorRecord) => instructorRecord.availabilityDays.length > 0,
  ).length;
  const allocatedStudentRecords = studentRecords.filter(
    (studentRecord) =>
      studentRecord.status !== "passed" &&
      studentRecord.instructors.some((instructorName) =>
        activeInstructorRecords.some(
          (instructorRecord) =>
            getInstructorDisplayName(instructorRecord) === instructorName,
        ),
      ),
  );
  const coveredModules = new Set(
    activeInstructorRecords.flatMap(
      (instructorRecord) => instructorRecord.modules,
    ),
  );
  const metricValues = [
    [
      "Instructors",
      String(instructorRecords.length),
      `${activeInstructorRecords.length} active · ${instructorRecords.length - activeInstructorRecords.length} inactive`,
    ],
    [
      "Available this week",
      String(availableInstructorCount),
      "Active profiles with days set",
    ],
    [
      "Students allocated",
      String(allocatedStudentRecords.length),
      `${coveredModules.size} teaching modules covered`,
    ],
  ];
  workspaceMetrics.replaceChildren();
  metricValues.forEach(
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
}

// Render the searchable instructor table using text nodes for all profile values.
function renderInstructorDirectory() {
  const searchTerm = workspaceSearch.value.trim().toLocaleLowerCase();
  const visibleInstructorRecords = instructorRecords.filter(
    (instructorRecord) => {
      const matchesStatus =
        selectedInstructorStatus === "all" ||
        instructorRecord.status === selectedInstructorStatus;
      const searchableValue = [
        getInstructorDisplayName(instructorRecord),
        instructorRecord.email,
        instructorRecord.mobile,
        instructorRecord.modules.join(" "),
        formatInstructorAvailability(instructorRecord),
      ]
        .join(" ")
        .toLocaleLowerCase();
      return matchesStatus && searchableValue.includes(searchTerm);
    },
  );
  instructorDirectoryRows.replaceChildren();
  instructorEmpty.hidden = visibleInstructorRecords.length > 0;
  visibleInstructorRecords.forEach((instructorRecord) => {
    const tableRow = document.createElement("tr");
    const instructorCell = document.createElement("td");
    const instructorIdentity = document.createElement("span");
    const instructorName = document.createElement("strong");
    const instructorCode = document.createElement("small");
    const contactCell = document.createElement("td");
    const contactDetails = document.createElement("span");
    const instructorEmailText = document.createElement("small");
    const moduleCell = document.createElement("td");
    const moduleTags = document.createElement("span");
    const studentCell = document.createElement("td");
    const availabilityCell = document.createElement("td");
    const statusCell = document.createElement("td");
    const statusPill = document.createElement("span");
    const actionCell = document.createElement("td");
    const editButton = document.createElement("button");
    const deleteButton = document.createElement("button");
    const instructorNumber = String(instructorRecord.instructorNumber).padStart(
      2,
      "0",
    );
    instructorIdentity.className = "instructorIdentityCell";
    instructorName.textContent = getInstructorDisplayName(instructorRecord);
    instructorCode.textContent = getInstructorCode(instructorRecord);
    instructorIdentity.append(instructorName, instructorCode);
    instructorCell.append(instructorIdentity);
    contactDetails.className = "instructorContactCell";
    contactDetails.textContent =
      instructorRecord.mobile || "Mobile not provided";
    instructorEmailText.textContent =
      instructorRecord.email || "Email not provided";
    contactDetails.append(instructorEmailText);
    contactCell.append(contactDetails);
    moduleTags.className = "instructorModuleTags";
    instructorRecord.modules.forEach((moduleName) => {
      const moduleTag = document.createElement("span");
      moduleTag.className = "instructorModuleTag";
      moduleTag.textContent = moduleName;
      moduleTags.append(moduleTag);
    });
    moduleCell.append(moduleTags);
    studentCell.className = "instructorStudentCount";
    studentCell.textContent = String(
      getInstructorStudentCount(instructorRecord),
    );
    availabilityCell.className = "instructorAvailabilitySummary";
    availabilityCell.textContent =
      formatInstructorAvailability(instructorRecord);
    statusPill.className =
      instructorRecord.status === "active"
        ? "workspaceStatus workspaceStatusPositive"
        : "workspaceStatus workspaceStatusAttention";
    statusPill.textContent =
      instructorRecord.status === "active" ? "Active" : "Inactive";
    statusCell.append(statusPill);
    editButton.className = "instructorEditButton";
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.setAttribute(
      "aria-label",
      `Edit ${getInstructorDisplayName(instructorRecord)}`,
    );
    editButton.addEventListener("click", () =>
      openInstructorDialog(instructorRecord.instructorNumber),
    );
    deleteButton.className = "instructorDeleteButton";
    deleteButton.type = "button";
    deleteButton.title = `Press and hold for one second to delete Instructor ${instructorNumber}`;
    deleteButton.setAttribute(
      "aria-label",
      `Press and hold for one second to delete Instructor ${instructorNumber}`,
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
    deleteLabel.dataset.instructorDeleteLabel = "true";
    deleteLabel.textContent = "Hold to delete";
    deleteButton.append(deleteIcon, deleteLabel);
    attachInstructorDeleteHold(deleteButton, instructorRecord.instructorNumber);
    const rowActions = document.createElement("div");
    rowActions.className = "instructorRowActions";
    rowActions.append(editButton, deleteButton);
    actionCell.append(rowActions);
    tableRow.append(
      instructorCell,
      contactCell,
      moduleCell,
      studentCell,
      availabilityCell,
      statusCell,
      actionCell,
    );
    instructorDirectoryRows.append(tableRow);
  });
  workspaceCountElement.textContent = `${visibleInstructorRecords.length} instructors`;
}

// Reset the editor for a new profile or fill it with the selected instructor’s current details.
function openInstructorDialog(instructorNumber = null) {
  editingInstructorNumber = instructorNumber;
  instructorForm.reset();
  instructorPhotoInput.value = "";
  instructorMobilePrefix.textContent =
    countryCallingCodeByCountry[studentInstitutionCountry];
  instructorDocumentError.hidden = true;
  instructorDocumentError.textContent = "";
  instructorSelectedDocuments = [];
  instructorSelectedPhotoFile = null;
  instructorCountry.value = studentInstitutionCountry;
  setInstructorPhotoPreview("");
  instructorModuleChoices.forEach((moduleInput) => {
    moduleInput.checked = false;
  });
  instructorAvailabilityChoices.forEach((dayInput) => {
    dayInput.checked = false;
  });
  instructorModuleError.hidden = true;
  instructorAvailabilityError.hidden = true;
  instructorMobile.setCustomValidity("");
  instructorEmail.setCustomValidity("");
  instructorEndTime.setCustomValidity("");
  if (instructorNumber === null) {
    instructorDialogTitle.textContent = "Add instructor";
    instructorDialogCopy.textContent =
      "Enter the instructor’s contact details, teaching modules, and weekly availability.";
    instructorStatus.value = "active";
    instructorStartTime.value = "08:00";
    instructorEndTime.value = "17:00";
  } else {
    const instructorRecord = instructorRecords.find(
      (record) => record.instructorNumber === instructorNumber,
    );
    if (!instructorRecord) return;
    instructorDialogTitle.textContent = `Edit ${getInstructorDisplayName(instructorRecord)}`;
    instructorDialogCopy.textContent =
      "Update contact details, teaching modules, or weekly availability.";
    instructorFirstName.value = instructorRecord.firstName;
    instructorMiddleName.value = instructorRecord.middleName;
    instructorLastName.value = instructorRecord.lastName;
    instructorGender.value = instructorRecord.gender || "";
    instructorMobile.value = getMobileLocalNumber(
      instructorRecord.mobile === "Not provided" ? "" : instructorRecord.mobile,
      instructorMobilePrefix.textContent,
    );
    instructorEmail.value = instructorRecord.email.endsWith("@example.test")
      ? ""
      : instructorRecord.email;
    instructorStatus.value = instructorRecord.status;
    instructorAddressLine1.value = instructorRecord.address?.line1 || "";
    instructorAddressLine2.value = instructorRecord.address?.line2 || "";
    instructorCity.value = instructorRecord.address?.city || "";
    instructorState.value = instructorRecord.address?.state || "";
    instructorCountry.value =
      instructorRecord.address?.country || studentInstitutionCountry;
    instructorPostalCode.value = instructorRecord.address?.postalCode || "";
    instructorStartTime.value = instructorRecord.availabilityStart;
    instructorEndTime.value = instructorRecord.availabilityEnd;
    instructorSelectedPhotoFile = instructorRecord.photoFile || null;
    instructorSelectedDocuments = [...(instructorRecord.documents || [])];
    setInstructorPhotoPreview(instructorRecord.photoUrl || "");
    instructorModuleChoices.forEach((moduleInput) => {
      moduleInput.checked = instructorRecord.modules.includes(
        moduleInput.value,
      );
    });
    instructorAvailabilityChoices.forEach((dayInput) => {
      dayInput.checked = instructorRecord.availabilityDays.includes(
        dayInput.value,
      );
    });
  }
  renderInstructorDocumentList();
  instructorDialog.showModal();
  instructorFirstName.focus();
}

// Validate profile, modules, and availability before adding or updating a local instructor record.
function saveInstructor(event) {
  event.preventDefault();
  instructorModuleError.hidden = true;
  instructorAvailabilityError.hidden = true;
  instructorMobile.setCustomValidity("");
  instructorEmail.setCustomValidity("");
  instructorEndTime.setCustomValidity("");
  const selectedModules = Array.from(instructorModuleChoices)
    .filter((moduleInput) => moduleInput.checked)
    .map((moduleInput) => moduleInput.value);
  const selectedDays = Array.from(instructorAvailabilityChoices)
    .filter((dayInput) => dayInput.checked)
    .map((dayInput) => dayInput.value);
  if (!selectedModules.length) instructorModuleError.hidden = false;
  if (!selectedDays.length) instructorAvailabilityError.hidden = false;
  if (
    instructorStartTime.value &&
    instructorEndTime.value &&
    instructorEndTime.value <= instructorStartTime.value
  ) {
    instructorEndTime.setCustomValidity(
      "End time must be later than start time.",
    );
  }
  if (
    !instructorForm.checkValidity() ||
    !selectedModules.length ||
    !selectedDays.length
  ) {
    instructorForm.reportValidity();
    return;
  }
  const normalizedMobile = `${instructorMobilePrefix.textContent}${instructorMobile.value.trim()}`;
  const normalizedEmail = instructorEmail.value.trim().toLocaleLowerCase();
  const duplicateInstructor = instructorRecords.find(
    (instructorRecord) =>
      instructorRecord.instructorNumber !== editingInstructorNumber &&
      (instructorRecord.mobile === normalizedMobile ||
        (normalizedEmail &&
          instructorRecord.email.toLocaleLowerCase() === normalizedEmail)),
  );
  if (duplicateInstructor) {
    instructorMobile.setCustomValidity(
      duplicateInstructor.mobile === normalizedMobile
        ? "This mobile number is already assigned to an instructor."
        : "",
    );
    instructorEmail.setCustomValidity(
      normalizedEmail &&
        duplicateInstructor.email.toLocaleLowerCase() === normalizedEmail
        ? "This email address is already assigned to an instructor."
        : "",
    );
    instructorForm.reportValidity();
    return;
  }
  const isNewInstructor = editingInstructorNumber === null;
  const instructorNumber =
    editingInstructorNumber ??
    Math.max(
      0,
      ...instructorRecords.map((record) => record.instructorNumber),
      pendingInstructorDeletion?.instructor.instructorNumber ?? 0,
    ) + 1;
  const instructorRecord = {
    instructorNumber,
    firstName: instructorFirstName.value.trim(),
    middleName: instructorMiddleName.value.trim(),
    lastName: instructorLastName.value.trim(),
    gender: instructorGender.value,
    mobile: normalizedMobile,
    email: normalizedEmail,
    address: {
      line1: instructorAddressLine1.value.trim(),
      line2: instructorAddressLine2.value.trim(),
      city: instructorCity.value.trim(),
      state: instructorState.value,
      country: studentInstitutionCountry,
      postalCode: instructorPostalCode.value.trim(),
    },
    photoFile: instructorSelectedPhotoFile,
    photoUrl: instructorSelectedPhotoUrl,
    documents: [...instructorSelectedDocuments],
    modules: selectedModules,
    availabilityDays: selectedDays,
    availabilityStart: instructorStartTime.value,
    availabilityEnd: instructorEndTime.value,
    status: instructorStatus.value,
  };
  if (isNewInstructor) {
    instructorRecords.push(instructorRecord);
    workspaceSearch.value = "";
    selectedInstructorStatus = "all";
    instructorStatusFilters.forEach((filterButton) => {
      const isSelected = filterButton.dataset.instructorFilter === "all";
      filterButton.classList.toggle("isSelected", isSelected);
      filterButton.setAttribute("aria-pressed", String(isSelected));
    });
  } else {
    instructorRecords = instructorRecords.map((record) =>
      record.instructorNumber === editingInstructorNumber
        ? instructorRecord
        : record,
    );
  }
  instructorDialog.close();
  renderInstructorMetrics();
  renderInstructorDirectory();
  showInstructorToast(
    isNewInstructor ? "Instructor added." : "Instructor details updated.",
  );
  if (isNewInstructor) openInstructorInvitation(instructorRecord);
}

// Announce local instructor changes without implying that a server saved them.
function showInstructorToast(message) {
  window.clearTimeout(toastTimer);
  toastMessage.textContent = message;
  toastMessage.classList.add("isVisible");
  toastTimer = window.setTimeout(
    () => toastMessage.classList.remove("isVisible"),
    2800,
  );
}

// Prepare the instructor route and render institution-scoped metrics and records.
function initializeInstructorManagement() {
  document.title = "Instructors · Saarathi Admin";
  workspaceEyebrow.hidden = true;
  workspaceTitle.textContent = "Instructors";
  workspaceCopy.textContent =
    "Manage instructor profiles, teaching modules, and weekly availability.";
  workspaceMetrics.setAttribute("aria-label", "Instructor summary");
  instructorHeaderActions.hidden = false;
  instructorManagement.hidden = false;
  workspaceTableCard.hidden = true;
  currentYearElement.textContent = String(new Date().getFullYear());
  populateInstructorRegions();
  renderInstructorMetrics();
  renderInstructorDirectory();
}

// Keep status filters synchronized and redraw the directory for the selected status.
instructorStatusFilters.forEach((filterButton) => {
  filterButton.addEventListener("click", () => {
    selectedInstructorStatus = filterButton.dataset.instructorFilter;
    instructorStatusFilters.forEach((statusButton) => {
      const isSelected = statusButton === filterButton;
      statusButton.classList.toggle("isSelected", isSelected);
      statusButton.setAttribute("aria-pressed", String(isSelected));
    });
    renderInstructorDirectory();
  });
});

// Search instructors by name, contact details, teaching modules, or availability.
workspaceSearch.addEventListener("input", renderInstructorDirectory);

// Open the blank instructor profile editor from the route header action.
addInstructorButton.addEventListener("click", () => openInstructorDialog());

// Close the instructor editor without saving its current form values.
closeInstructorDialogButton.addEventListener("click", () =>
  instructorDialog.close(),
);
cancelInstructorDialogButton.addEventListener("click", () =>
  instructorDialog.close(),
);

// Close the instructor dialog when a user clicks outside its panel.
instructorDialog.addEventListener("click", (event) => {
  if (event.target === instructorDialog) instructorDialog.close();
});

// Save the profile only after validating module and availability selections.
instructorForm.addEventListener("submit", saveInstructor);

// Close the instructor access invitation without affecting the saved profile.
closeInstructorInviteButton.addEventListener("click", () =>
  instructorInviteDialog.close(),
);
finishInstructorInviteButton.addEventListener("click", () =>
  instructorInviteDialog.close(),
);

// Copy the instructor app link from the invitation panel.
copyInstructorInviteButton.addEventListener("click", copyInstructorInvitation);

// Close the instructor access invitation when the dialog backdrop is clicked.
instructorInviteDialog.addEventListener("click", (event) => {
  if (event.target === instructorInviteDialog) instructorInviteDialog.close();
});

// Populate the instructor form’s header portrait after a file is selected.
instructorPhotoInput.addEventListener("change", handleInstructorPhotoSelection);

// Add selected instructor credentials or supporting documents to the preview list.
instructorDocumentInput.addEventListener("change", addInstructorDocuments);

// Begin reversible instructor deletion after the record details are confirmed.
instructorDeleteConfirmButton.addEventListener(
  "click",
  confirmInstructorDeletion,
);

// Cancel the instructor deletion confirmation and discard the selected row.
instructorDeleteCancelButton.addEventListener("click", () => {
  instructorToConfirmDeletion = null;
  instructorDeleteConfirmDialog.close();
});

// Close the instructor deletion confirmation without changing the directory.
instructorDeleteCloseButton.addEventListener("click", () => {
  instructorToConfirmDeletion = null;
  instructorDeleteConfirmDialog.close();
});

// Close the instructor deletion confirmation when the dialog backdrop is selected.
instructorDeleteConfirmDialog.addEventListener("click", (event) => {
  if (event.target === instructorDeleteConfirmDialog) {
    instructorToConfirmDeletion = null;
    instructorDeleteConfirmDialog.close();
  }
});

// Restore the removed instructor before the five-second undo period expires.
instructorDeleteUndoButton.addEventListener("click", undoInstructorDeletion);

// Recheck the instructor route after the shared workspace behavior skips its generic table.
if (selectedView === "instructors") initializeInstructorManagement();
