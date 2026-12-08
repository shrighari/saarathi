// School registration preview: validate the onboarding route locally until the institution service is ready.
const registrationForm = document.getElementById("registrationForm");
const registrationResult = document.getElementById("registrationResult");
const registrationReview = document.getElementById("registrationReview");
const registrationHeader = document.querySelector(".registrationHeader");
const registrationFeedback = document.getElementById("registrationFeedback");
const institutionCountry = document.getElementById("institutionCountry");
const institutionRegion = document.getElementById("institutionRegion");
const regionLabel = document.getElementById("regionLabel");
const adminPassword = document.getElementById("adminPassword");
const confirmPassword = document.getElementById("confirmPassword");
let registrationPayload = null;

// Set country-aware address hints for India and Sri Lanka while keeping one shared institution form.
institutionCountry.addEventListener("change", () => {
  const isIndia = institutionCountry.value === "India";
  regionLabel.textContent = isIndia ? "State / Union territory" : "Province";
  institutionRegion.placeholder = isIndia
    ? "e.g. Tamil Nadu"
    : "e.g. Northern Province";
  document.getElementById("adminMobile").placeholder = isIndia
    ? "+91 mobile number"
    : "+94 mobile number";
});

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
      mobile: document.getElementById("adminMobile").value.trim(),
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
