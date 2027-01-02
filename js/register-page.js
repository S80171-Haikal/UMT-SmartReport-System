document.addEventListener("DOMContentLoaded", () => {
  const registerForm = document.getElementById("register-form");
  const fullNameInput = document.getElementById("full-name");
  const emailInput = document.getElementById("email");
  const roleSelect = document.getElementById("user-role");
  const memberIdInput = document.getElementById("member-id");
  const memberIdLabel = document.getElementById("member-id-label");
  const departmentInput = document.getElementById("department");
  const passwordInput = document.getElementById("password");
  const confirmPasswordInput = document.getElementById("confirm-password");
  const submitBtn = document.getElementById("register-submit");

  const alertBanner = document.getElementById("alert-banner");
  const alertIcon = document.getElementById("alert-icon");
  const alertMessage = document.getElementById("alert-message");

  const strengthMeter = document.getElementById("strength-meter");
  const strengthText = document.getElementById("password-strength-text");

  const menuToggle = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");

  const errors = {
    fullName: document.getElementById("full-name-error"),
    email: document.getElementById("email-error"),
    role: document.getElementById("user-role-error"),
    memberId: document.getElementById("member-id-error"),
    department: document.getElementById("department-error"),
    password: document.getElementById("password-error"),
    confirmPassword: document.getElementById("confirm-password-error")
  };

  const ICONS = {
    error: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="9"></circle>
        <line x1="12" y1="8" x2="12" y2="12.5"></line>
        <circle cx="12" cy="16" r="0.6" fill="currentColor"></circle>
      </svg>`,
    success: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="9"></circle>
        <path d="M8.5 12.5L10.8 14.8L15.8 9.6"></path>
      </svg>`
  };

  function showBanner(type, message) {
    alertBanner.className = `alert-banner is-${type}`;
    alertIcon.innerHTML = ICONS[type] || ICONS.error;
    alertMessage.textContent = message;
    alertBanner.hidden = false;
  }

  function hideBanner() {
    alertBanner.hidden = true;
  }

  function setFieldState(inputEl, errorEl, message, markValid = false) {
    if (message) {
      inputEl.classList.add("is-invalid");
      inputEl.classList.remove("is-valid");
      inputEl.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
    } else {
      inputEl.classList.remove("is-invalid");
      inputEl.removeAttribute("aria-invalid");
      errorEl.textContent = "";
      inputEl.classList.toggle("is-valid", markValid);
    }
  }

  // Update ID label & placeholder based on selected role
  roleSelect.addEventListener("change", () => {
    const role = roleSelect.value;
    if (role === "student") {
      memberIdLabel.textContent = "Student ID";
      memberIdInput.placeholder = "e.g. S80171";
    } else if (role === "staff" || role === "technician") {
      memberIdLabel.textContent = "Staff ID";
      memberIdInput.placeholder = "e.g. STF1024";
    } else {
      memberIdLabel.textContent = "Student / Staff ID";
      memberIdInput.placeholder = "e.g. S80171 or STF1024";
    }
    setFieldState(roleSelect, errors.role, "");
    hideBanner();
  });

  // Password visibility toggles (supports both password & confirm password)
  document.querySelectorAll(".password-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const input = document.getElementById(targetId);
      if (!input) return;

      const showPlain = input.type === "password";
      input.type = showPlain ? "text" : "password";
      btn.setAttribute("aria-pressed", String(showPlain));
      const fieldLabel = targetId === "confirm-password" ? "confirm password" : "password";
      btn.setAttribute("aria-label", showPlain ? `Hide ${fieldLabel}` : `Show ${fieldLabel}`);
    });
  });

  // Password strength evaluation
  function evaluateStrength(value) {
    let score = 0;
    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
    if (/\d/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;

    if (value.length < 6 || score <= 1) return { level: "weak", label: "Weak" };
    if (score === 2 || score === 3) return { level: "medium", label: "Medium" };
    return { level: "strong", label: "Strong" };
  }

  passwordInput.addEventListener("input", () => {
    const val = passwordInput.value;
    setFieldState(passwordInput, errors.password, "");
    hideBanner();

    if (!val) {
      strengthMeter.hidden = true;
      strengthMeter.className = "strength-meter";
      return;
    }

    const { level, label } = evaluateStrength(val);
    strengthMeter.hidden = false;
    strengthMeter.className = `strength-meter is-${level}`;
    strengthText.textContent = label;

    if (confirmPasswordInput.value) {
      if (confirmPasswordInput.value === val) {
        setFieldState(confirmPasswordInput, errors.confirmPassword, "", true);
      } else {
        setFieldState(confirmPasswordInput, errors.confirmPassword, "Passwords do not match.");
      }
    }
  });

  confirmPasswordInput.addEventListener("input", () => {
    hideBanner();
    if (!confirmPasswordInput.value) {
      setFieldState(confirmPasswordInput, errors.confirmPassword, "");
    } else if (confirmPasswordInput.value !== passwordInput.value) {
      setFieldState(confirmPasswordInput, errors.confirmPassword, "Passwords do not match.");
    } else {
      setFieldState(confirmPasswordInput, errors.confirmPassword, "", true);
    }
  });

  // Clear inline errors on input
  [
    [fullNameInput, errors.fullName],
    [emailInput, errors.email],
    [memberIdInput, errors.memberId],
    [departmentInput, errors.department]
  ].forEach(([inputEl, errorEl]) => {
    inputEl.addEventListener("input", () => {
      setFieldState(inputEl, errorEl, "");
      hideBanner();
    });
  });

  // Validate and submit registration form
  registerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    hideBanner();

    const fullName = fullNameInput.value.trim();
    const email = emailInput.value.trim();
    const role = roleSelect.value;
    const memberId = memberIdInput.value.trim();
    const department = departmentInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const idPattern = /^[A-Za-z0-9._-]{4,}$/;

    let isValid = true;
    let firstInvalid = null;

    function markInvalid(inputEl, errorEl, message) {
      setFieldState(inputEl, errorEl, message);
      if (!firstInvalid) firstInvalid = inputEl;
      isValid = false;
    }

    if (!fullName || fullName.length < 3) {
      markInvalid(fullNameInput, errors.fullName, "Please enter your full name (at least 3 characters).");
    } else {
      setFieldState(fullNameInput, errors.fullName, "", true);
    }

    if (!email) {
      markInvalid(emailInput, errors.email, "Please enter your email address.");
    } else if (!emailPattern.test(email)) {
      markInvalid(emailInput, errors.email, "Please enter a valid email address.");
    } else {
      setFieldState(emailInput, errors.email, "", true);
    }

    if (!role) {
      markInvalid(roleSelect, errors.role, "Please select your user role.");
    } else {
      setFieldState(roleSelect, errors.role, "", true);
    }

    if (!memberId) {
      markInvalid(memberIdInput, errors.memberId, "Please enter your Student / Staff ID.");
    } else if (!idPattern.test(memberId)) {
      markInvalid(memberIdInput, errors.memberId, "ID must be at least 4 characters (letters, numbers, or - _ .).");
    } else {
      setFieldState(memberIdInput, errors.memberId, "", true);
    }

    if (!department) {
      markInvalid(departmentInput, errors.department, "Please select or enter your department / faculty.");
    } else {
      setFieldState(departmentInput, errors.department, "", true);
    }

    if (!password) {
      markInvalid(passwordInput, errors.password, "Please create a password.");
    } else if (password.length < 8) {
      markInvalid(passwordInput, errors.password, "Password must be at least 8 characters.");
    } else {
      setFieldState(passwordInput, errors.password, "", true);
    }

    if (!confirmPassword) {
      markInvalid(confirmPasswordInput, errors.confirmPassword, "Please confirm your password.");
    } else if (confirmPassword !== password) {
      markInvalid(confirmPasswordInput, errors.confirmPassword, "Passwords do not match.");
    } else {
      setFieldState(confirmPasswordInput, errors.confirmPassword, "", true);
    }

    if (!isValid) {
      showBanner("error", "Please complete all highlighted fields before registering.");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Loading state
    submitBtn.disabled = true;
    submitBtn.classList.add("is-loading");
    submitBtn.querySelector(".btn-text").textContent = "Creating account...";

    // Simulated registration request (replace with your backend API call)
    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.classList.remove("is-loading");
      submitBtn.querySelector(".btn-text").textContent = "Register";

      showBanner(
        "success",
        `Account created for ${fullName} (${memberId}). You can now log in using your email address or ID.`
      );

      registerForm.reset();
      strengthMeter.hidden = true;
      strengthMeter.className = "strength-meter";
      memberIdLabel.textContent = "Student / Staff ID";
      memberIdInput.placeholder = "e.g. S80171 or STF1024";
      registerForm.querySelectorAll(".is-valid").forEach((el) => el.classList.remove("is-valid"));

      // Optional redirect after registration:
      // setTimeout(() => { window.location.href = "login.html"; }, 1800);
    }, 900);
  });

  // Mobile menu toggle
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    primaryNav.classList.toggle("is-open", !isExpanded);
  });

  primaryNav.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      primaryNav.classList.remove("is-open");
    });
  });
});
