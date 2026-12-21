// File purpose: validates the school registration flow, fills country-specific regions, and presents the local review and result steps.

// Rebuild the region list whenever the country changes and initialize it for browser autofill.
function updateInstitutionRegions() {
  const country = institutionCountry.value;
  const callingCode = countryCallingCodeByCountry[country] || "";
  adminMobilePrefixIcon.hidden = Boolean(callingCode);
  adminMobilePrefixText.hidden = !callingCode;
  adminMobilePrefixText.textContent = callingCode;
  adminMobile.disabled = !callingCode;
  const regions = registrationRegionsByCountry[country] || [];
  const isIndia = country === "India";
  regionLabel.textContent = isIndia ? "State / Union territory" : "Province";
  institutionRegion.replaceChildren();
  const placeholderOption = document.createElement("option");
  placeholderOption.value = "";
  placeholderOption.disabled = true;
  placeholderOption.selected = true;
  placeholderOption.textContent = country
    ? "Select a region"
    : "Select a country first";
  institutionRegion.append(placeholderOption);
  regions.forEach((region) => {
    const regionOption = document.createElement("option");
    regionOption.value = region;
    regionOption.textContent = region;
    institutionRegion.append(regionOption);
  });
  institutionRegion.disabled = regions.length === 0;
}

institutionCountry.addEventListener("change", updateInstitutionRegions);
updateInstitutionRegions();

// Confirm the two password fields match before showing the local review-ready state.
confirmPassword.addEventListener("input", () => {
  confirmPassword.setCustomValidity(
    confirmPassword.value && confirmPassword.value !== adminPassword.value
      ? "Passwords do not match."
      : "",
  );
});
adminPassword.addEventListener("input", () => {
  confirmPassword.setCustomValidity(
    confirmPassword.value && confirmPassword.value !== adminPassword.value
      ? "Passwords do not match."
      : "",
  );
});

// BACKEND HANDOFF: POST this registration payload to /api/institutions/register; return institutionId and pending-review status, then replace the local result with the server response.
registrationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  registrationFeedback.textContent = "";
  registrationForm
    .querySelectorAll(".isInvalid")
    .forEach((field) => field.classList.remove("isInvalid"));
  if (!registrationForm.checkValidity()) {
    registrationForm
      .querySelectorAll(":invalid")
      .forEach((field) => field.classList.add("isInvalid"));
    registrationForm.reportValidity();
    registrationFeedback.textContent =
      "Please complete the required fields and check the highlighted details.";
    return;
  }
  registrationPayload = {
    institutionName: document.getElementById("institutionName").value.trim(),
    displayName: document.getElementById("displayName").value.trim(),
    country: institutionCountry.value,
    region: institutionRegion.value.trim(),
    city: document.getElementById("institutionCity").value.trim(),
    admin: {
      fullName: document.getElementById("adminFullName").value.trim(),
      email: document.getElementById("adminEmail").value.trim(),
      mobile: adminMobile.value.trim()
        ? `${adminMobilePrefixText.textContent}${adminMobile.value.trim()}`
        : "",
      password: adminPassword.value,
    },
    termsAccepted: document.getElementById("termsAccepted").checked,
  };
  document.getElementById("reviewInstitutionName").textContent =
    registrationPayload.institutionName;
  document.getElementById("reviewDisplayName").textContent =
    registrationPayload.displayName;
  document.getElementById("reviewCountry").textContent =
    registrationPayload.country;
  document.getElementById("reviewRegion").textContent =
    registrationPayload.region;
  document.getElementById("reviewCity").textContent = registrationPayload.city;
  document.getElementById("reviewAdminName").textContent =
    registrationPayload.admin.fullName;
  document.getElementById("reviewAdminEmail").textContent =
    registrationPayload.admin.email;
  document.getElementById("reviewAdminMobile").textContent =
    registrationPayload.admin.mobile;
  registrationHeader.hidden = true;
  registrationForm.hidden = true;
  registrationReview.hidden = false;
  document.getElementById("registrationStepOne").classList.remove("isCurrent");
  document.getElementById("registrationStepTwo").classList.add("isCurrent");
  window.scrollTo({ top: 0, behavior: "smooth" });
  document.getElementById("reviewTitle").focus();
});

// Return to the form without discarding the entered details when the review step needs edits.
document.getElementById("editRegistration").addEventListener("click", () => {
  registrationReview.hidden = true;
  registrationHeader.hidden = false;
  registrationForm.hidden = false;
  document.getElementById("registrationStepTwo").classList.remove("isCurrent");
  document.getElementById("registrationStepOne").classList.add("isCurrent");
  window.scrollTo({ top: 0, behavior: "smooth" });
  document.getElementById("institutionName").focus();
});

// BACKEND HANDOFF: submit registrationPayload to /api/institutions/register here and render its pending-review response.
document
  .getElementById("submitRegistrationRequest")
  .addEventListener("click", () => {
    document.getElementById("resultSummary").textContent =
      `${registrationPayload.displayName} is ready for institutional review. The service will assign its school ID after submission.`;
    registrationReview.hidden = true;
    registrationResult.hidden = false;
    document
      .getElementById("registrationStepTwo")
      .classList.remove("isCurrent");
    document.getElementById("registrationStepThree").classList.add("isCurrent");
    registrationPayload.admin.password = "";
    adminPassword.value = "";
    confirmPassword.value = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.getElementById("resultTitle").focus();
  });

// Keep the registration footer year current without depending on a server template.
document.getElementById("registrationYear").textContent = String(
  new Date().getFullYear(),
);
