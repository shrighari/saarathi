// Login prototype interactions: replace the local feedback with API responses when authentication is implemented.
const mobileOption = document.getElementById("mobileOption");
const icOption = document.getElementById("icOption");
const identityLabel = document.getElementById("identityLabel");
const identityInput = document.getElementById("identityInput");
const identityHint = document.getElementById("identityHint");
const passwordInput = document.getElementById("passwordInput");
const togglePassword = document.getElementById("togglePassword");
const loginForm = document.getElementById("loginForm");
const formFeedback = document.getElementById("formFeedback");
const forgotPassword = document.getElementById("forgotPassword");
// Identifier mode keeps mobile and national-ID entry on the same account field.
function setIdentityMode(mode) {
  const isMobile = mode === "mobile";
  mobileOption.classList.toggle("isActive", isMobile);
  mobileOption.setAttribute("aria-pressed", String(isMobile));
  icOption.classList.toggle("isActive", !isMobile);
  icOption.setAttribute("aria-pressed", String(!isMobile));
  identityLabel.textContent = isMobile ? "Mobile number" : "IC number";
  identityInput.placeholder = isMobile
    ? "Enter your mobile number"
    : "Enter your IC number";
  identityInput.autocomplete = isMobile ? "username" : "off";
  identityHint.textContent = isMobile
    ? "Use the mobile number registered with your institution."
    : "Use the identity card number registered with your institution.";
  identityInput.focus();
}
// Identifier controls switch the field prompt while preserving typed content for convenience.
mobileOption.addEventListener("click", () => setIdentityMode("mobile"));
icOption.addEventListener("click", () => setIdentityMode("ic"));
// Password visibility toggle supports keyboard and touch users with an accessible pressed state.
togglePassword.addEventListener("click", () => {
  const isVisible = passwordInput.type === "text";
  passwordInput.type = isVisible ? "password" : "text";
  togglePassword.setAttribute("aria-pressed", String(!isVisible));
  togglePassword.setAttribute(
    "aria-label",
    isVisible ? "Show password" : "Hide password",
  );
});
// BACKEND HANDOFF: POST loginPayload to /api/auth/login; use a Secure, HttpOnly session cookie, never localStorage; route by role and show institution selection when memberships contain more than one school.
loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formFeedback.classList.remove("isError");
  if (!identityInput.value.trim() || !passwordInput.value) {
    formFeedback.textContent = "Enter your registered details to continue.";
    formFeedback.classList.add("isError");
    return;
  }
  const loginPayload = {
    loginId: identityInput.value.trim(),
    loginType: mobileOption.classList.contains("isActive") ? "mobile" : "ic",
    password: passwordInput.value,
    rememberMe: document.getElementById("rememberMe").checked,
  };
  // Keep only the display identity in this tab for the frontend preview; never store the password or an authentication token here.
  try {
    sessionStorage.setItem("saarathiPreviewIdentity", JSON.stringify({ loginId: loginPayload.loginId, loginType: loginPayload.loginType }));
  } catch {
    // Continue the preview if browser storage is unavailable; production identity comes from the authenticated profile API.
  }
  // BACKEND HANDOFF: use the authenticated /api/auth/me profile for the real display name and memberships instead of this preview identity.
  void loginPayload;
  formFeedback.textContent = "Demo mode: opening the Admin preview. Credentials are not verified.";
  // Replace this preview redirect with the auth response route; use institution selection when the user has multiple memberships.
  window.setTimeout(() => window.location.assign("./admin.html"), 500);
});
// Recovery feedback reserves the recovery flow without implying that messages are currently sent.
forgotPassword.addEventListener("click", () => {
  formFeedback.classList.remove("isError");
  formFeedback.textContent =
    "Password recovery will be connected when the account service is ready.";
});
// Current year stays accurate without editing the footer each year.
document.getElementById("currentYear").textContent = String(
  new Date().getFullYear(),
);
