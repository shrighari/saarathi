// File purpose: applies shared digit-only mobile entry and local-number helpers across account forms.

// Remove nonnumeric characters immediately, including when a value is pasted into a phone field.
function bindNumericMobileInputs() {
  document.querySelectorAll("[data-mobile-number]").forEach((mobileInput) => {
    mobileInput.addEventListener("beforeinput", (event) => {
      if (
        event.currentTarget.hasAttribute("data-mobile-number") &&
        event.data &&
        /\D/.test(event.data) &&
        event.inputType === "insertText"
      )
        event.preventDefault();
    });
    mobileInput.addEventListener("input", (event) => {
      if (!event.currentTarget.hasAttribute("data-mobile-number")) return;
      const input = event.currentTarget;
      const cursorPosition = input.selectionStart;
      const numericValue = input.value.replace(/\D/g, "");
      if (input.value !== numericValue) {
        const numericCursorPosition = input.value
          .slice(0, cursorPosition)
          .replace(/\D/g, "").length;
        input.value = numericValue;
        input.setSelectionRange(numericCursorPosition, numericCursorPosition);
      }
    });
  });
}

// Return only the national subscriber digits from a number saved with its country calling code.
function getMobileLocalNumber(mobileValue, countryCode) {
  const enteredValue = String(mobileValue || "").trim();
  const numberDigits = enteredValue.replace(/\D/g, "");
  const countryCodeDigits = String(countryCode || "").replace(/\D/g, "");
  return enteredValue.startsWith("+") &&
    numberDigits.startsWith(countryCodeDigits)
    ? numberDigits.slice(countryCodeDigits.length)
    : numberDigits;
}

// Bind numeric-only input behavior to every mobile field present on the current page.
bindNumericMobileInputs();
