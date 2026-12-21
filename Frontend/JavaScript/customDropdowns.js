// File purpose: Enhances every single-choice select with Saarathi's shared pointer-sensitive dropdown menu.

// Returns the option currently represented by a native select control.
function getCustomDropdownSelectedOption(selectElement) {
  return (
    selectElement.options[selectElement.selectedIndex] ||
    selectElement.options[0]
  );
}

// Refreshes the custom menu and button label from the native select options and value.
function refreshCustomDropdown(selectElement) {
  const dropdownWrapper = selectElement.closest(".appDropdown");
  const dropdownButton = dropdownWrapper.querySelector(".appDropdownButton");
  const dropdownMenu = dropdownWrapper.querySelector(".appDropdownMenu");
  const selectedOption = getCustomDropdownSelectedOption(selectElement);
  dropdownButton.querySelector(".appDropdownValue").textContent =
    selectedOption?.textContent.trim() || "Select an option";
  dropdownButton.disabled = selectElement.disabled;
  dropdownButton.setAttribute(
    "aria-required",
    String(selectElement.dataset.customRequired === "true"),
  );
  if (selectElement.value) dropdownButton.removeAttribute("aria-invalid");
  dropdownMenu.replaceChildren();
  Array.from(selectElement.options).forEach((optionElement) => {
    const dropdownOption = document.createElement("button");
    dropdownOption.className = "appDropdownOption";
    dropdownOption.type = "button";
    dropdownOption.setAttribute("role", "option");
    dropdownOption.setAttribute(
      "aria-selected",
      String(optionElement.value === selectElement.value),
    );
    dropdownOption.disabled = optionElement.disabled;
    dropdownOption.textContent = optionElement.textContent.trim();
    dropdownOption.addEventListener("click", () => {
      selectElement.value = optionElement.value;
      selectElement.dispatchEvent(new Event("input", { bubbles: true }));
      selectElement.dispatchEvent(new Event("change", { bubbles: true }));
      closeCustomDropdown(dropdownWrapper, false);
      dropdownButton.focus();
    });
    dropdownMenu.append(dropdownOption);
  });
}

// Opens one custom dropdown and optionally focuses its selected option for keyboard navigation.
function openCustomDropdown(dropdownWrapper, focusSelectedOption) {
  document
    .querySelectorAll(".appDropdown.isOpen")
    .forEach((openDropdown) => closeCustomDropdown(openDropdown, false));
  const dropdownButton = dropdownWrapper.querySelector(".appDropdownButton");
  const dropdownMenu = dropdownWrapper.querySelector(".appDropdownMenu");
  dropdownMenu.hidden = false;
  dropdownWrapper.classList.add("isOpen");
  dropdownButton.setAttribute("aria-expanded", "true");
  if (focusSelectedOption) {
    const focusOption =
      dropdownMenu.querySelector('[aria-selected="true"]:not(:disabled)') ||
      dropdownMenu.querySelector(".appDropdownOption:not(:disabled)");
    focusOption?.focus();
  }
}

// Closes one custom dropdown and optionally returns focus to its control.
function closeCustomDropdown(dropdownWrapper, returnFocus) {
  const dropdownButton = dropdownWrapper.querySelector(".appDropdownButton");
  const dropdownMenu = dropdownWrapper.querySelector(".appDropdownMenu");
  dropdownMenu.hidden = true;
  dropdownWrapper.classList.remove("isOpen");
  dropdownButton.setAttribute("aria-expanded", "false");
  if (returnFocus) dropdownButton.focus();
}

// Wires shared pointer, keyboard, programmatic value, and dynamic option behavior for each single-choice select.
function initializeCustomDropdowns() {
  customDropdownSelects.forEach((selectElement) => {
    const dropdownWrapper =
      selectElement.closest(
        ".selectControl, .studentSelectControl, .instructorSelectControl",
      ) || document.createElement("span");
    if (
      !dropdownWrapper.classList.contains("selectControl") &&
      !dropdownWrapper.classList.contains("studentSelectControl") &&
      !dropdownWrapper.classList.contains("instructorSelectControl")
    ) {
      selectElement.before(dropdownWrapper);
      dropdownWrapper.append(selectElement);
    }
    dropdownWrapper.classList.add("appDropdown");
    dropdownWrapper
      .querySelectorAll(
        ".selectArrow, .studentSelectArrow, .instructorSelectArrow",
      )
      .forEach((arrowElement) => arrowElement.remove());
    selectElement.classList.add("appDropdownSource");
    if (selectElement.required) {
      selectElement.dataset.customRequired = "true";
      selectElement.required = false;
    }
    selectElement.tabIndex = -1;
    selectElement.setAttribute("aria-hidden", "true");

    const dropdownButton = document.createElement("button");
    dropdownButton.className = "appDropdownButton";
    dropdownButton.type = "button";
    dropdownButton.setAttribute("aria-haspopup", "listbox");
    dropdownButton.setAttribute("aria-expanded", "false");
    dropdownButton.setAttribute(
      "aria-label",
      selectElement.labels[0]?.firstElementChild?.textContent.trim() ||
        "Choose an option",
    );
    dropdownButton.innerHTML =
      '<span class="appDropdownValue"></span><span class="appDropdownArrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m7 10 5 5 5-5" /></svg></span>';
    const dropdownMenu = document.createElement("div");
    dropdownMenu.className = "appDropdownMenu";
    dropdownMenu.id = `${selectElement.id}Menu`;
    dropdownMenu.setAttribute("role", "listbox");
    dropdownMenu.hidden = true;
    dropdownButton.setAttribute("aria-controls", dropdownMenu.id);
    selectElement.after(dropdownButton, dropdownMenu);
    dropdownButton.addEventListener("click", () => {
      const shouldOpen =
        dropdownButton.getAttribute("aria-expanded") !== "true";
      if (shouldOpen && selectElement.required && !selectElement.value) {
        dropdownButton.setAttribute("aria-invalid", "true");
      } else {
        dropdownButton.removeAttribute("aria-invalid");
      }
      if (shouldOpen) openCustomDropdown(dropdownWrapper, false);
      else closeCustomDropdown(dropdownWrapper, false);
    });
    dropdownButton.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        openCustomDropdown(dropdownWrapper, true);
      }
    });
    dropdownMenu.addEventListener("keydown", (event) => {
      const availableOptions = Array.from(
        dropdownMenu.querySelectorAll(".appDropdownOption:not(:disabled)"),
      );
      const focusedOptionIndex = availableOptions.indexOf(
        document.activeElement,
      );
      let nextOptionIndex = focusedOptionIndex;
      if (event.key === "ArrowDown")
        nextOptionIndex = Math.min(
          focusedOptionIndex + 1,
          availableOptions.length - 1,
        );
      else if (event.key === "ArrowUp")
        nextOptionIndex = Math.max(focusedOptionIndex - 1, 0);
      else if (event.key === "Home") nextOptionIndex = 0;
      else if (event.key === "End")
        nextOptionIndex = availableOptions.length - 1;
      else if (event.key === "Escape") {
        event.preventDefault();
        closeCustomDropdown(dropdownWrapper, true);
        return;
      } else return;
      event.preventDefault();
      availableOptions[nextOptionIndex]?.focus();
    });

    selectElement.addEventListener("change", () =>
      refreshCustomDropdown(selectElement),
    );
    Object.defineProperty(selectElement, "value", {
      configurable: true,
      get: () => nativeSelectValueDescriptor.get.call(selectElement),
      set: (selectValue) => {
        nativeSelectValueDescriptor.set.call(selectElement, selectValue);
        refreshCustomDropdown(selectElement);
      },
    });
    new MutationObserver(() => refreshCustomDropdown(selectElement)).observe(
      selectElement,
      {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["disabled", "label", "value"],
      },
    );
    refreshCustomDropdown(selectElement);
  });
  document.addEventListener("click", (event) => {
    document
      .querySelectorAll(".appDropdown.isOpen")
      .forEach((dropdownWrapper) => {
        if (!dropdownWrapper.contains(event.target))
          closeCustomDropdown(dropdownWrapper, false);
      });
  });
  document.addEventListener(
    "submit",
    (event) => {
      const invalidSelect = Array.from(
        event.target.querySelectorAll(
          "select[data-custom-required='true']:not([multiple])",
        ),
      ).find((selectElement) => !selectElement.value);
      if (invalidSelect) {
        event.preventDefault();
        event.stopImmediatePropagation();
        const dropdownWrapper = invalidSelect.closest(".appDropdown");
        openCustomDropdown(dropdownWrapper, false);
        dropdownWrapper
          .querySelector(".appDropdownButton")
          .setAttribute("aria-invalid", "true");
        dropdownWrapper.querySelector(".appDropdownButton").focus();
      }
    },
    true,
  );
}

// Keeps the shared custom dropdown menus responsive to outside clicks and Escape.
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    document
      .querySelectorAll(".appDropdown.isOpen")
      .forEach((dropdownWrapper) => closeCustomDropdown(dropdownWrapper, true));
  }
});

initializeCustomDropdowns();
