// File purpose: handles administrator sign-in controls, identity selection, password visibility, and the local preview redirect.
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
  identityInput.inputMode = isMobile ? "numeric" : "text";
  if (isMobile) {
    identityInput.setAttribute("data-mobile-number", "");
    identityInput.setAttribute("pattern", "[0-9]*");
    identityInput.setAttribute("maxlength", "15");
  } else {
    identityInput.removeAttribute("data-mobile-number");
    identityInput.removeAttribute("pattern");
    identityInput.removeAttribute("maxlength");
  }
  loginCountryCodeWrap.hidden = !isMobile;
  identityHint.textContent = isMobile
    ? "Use the mobile number registered with your institution."
    : "Use the identity card number registered with your institution.";
  identityInput.focus();
}

// Set the visible calling code and close the custom country code menu.
function setLoginCountryCode(countryCode) {
  loginCountryCode.value = countryCode;
  loginCountryCodeLabel.textContent = countryCode;
  loginCountryCodeOptions.forEach((countryCodeOption) => {
    countryCodeOption.setAttribute("aria-selected", String(countryCodeOption.dataset.countryCode === countryCode));
  });
  loginCountryCodeMenu.hidden = true;
  loginCountryCodeButton.setAttribute("aria-expanded", "false");
}

// Identifier controls switch the field prompt while preserving typed content for convenience.
mobileOption.addEventListener("click", () => setIdentityMode("mobile"));
icOption.addEventListener("click", () => setIdentityMode("ic"));
// Toggle the custom country code menu without invoking a browser-native select box.
loginCountryCodeButton.addEventListener("click", () => {
  const isExpanded = loginCountryCodeButton.getAttribute("aria-expanded") === "true";
  loginCountryCodeMenu.hidden = isExpanded;
  loginCountryCodeButton.setAttribute("aria-expanded", String(!isExpanded));
  if (!isExpanded) {
    const selectedCountryOption = Array.from(loginCountryCodeOptions).find((countryCodeOption) => countryCodeOption.dataset.countryCode === loginCountryCode.value);
    selectedCountryOption?.focus();
  }
});
// Apply a selected country code and close its custom menu.
loginCountryCodeOptions.forEach((countryCodeOption) => {
  countryCodeOption.addEventListener("click", () => setLoginCountryCode(countryCodeOption.dataset.countryCode));
});
// Close the country code menu when the user clicks outside it.
document.addEventListener("click", (event) => {
  if (!loginCountryCodeWrap.contains(event.target)) {
    loginCountryCodeMenu.hidden = true;
    loginCountryCodeButton.setAttribute("aria-expanded", "false");
  }
});
// Close the country code menu from the keyboard.
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !loginCountryCodeMenu.hidden) {
    loginCountryCodeMenu.hidden = true;
    loginCountryCodeButton.setAttribute("aria-expanded", "false");
    loginCountryCodeButton.focus();
  }
});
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
    loginId: mobileOption.classList.contains("isActive")
      ? `${loginCountryCode.value}${identityInput.value.trim()}`
      : identityInput.value.trim(),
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
