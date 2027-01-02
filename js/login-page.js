document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("login-form");
  const userIdInput = document.getElementById("user-id");
  const passwordInput = document.getElementById("password");
  const userIdError = document.getElementById("user-id-error");
  const passwordError = document.getElementById("password-error");
  const togglePasswordBtn = document.getElementById("toggle-password");
  const loginSubmitBtn = document.getElementById("login-submit");
  const alertBanner = document.getElementById("alert-banner");
  const alertIcon = document.getElementById("alert-icon");
  const alertMessage = document.getElementById("alert-message");

  // Mobile navigation toggle
  const menuToggle = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");

  // Forgot password modal elements
  const forgotLink = document.getElementById("forgot-password-link");
  const forgotModal = document.getElementById("forgot-modal");
  const closeForgotModal = document.getElementById("close-forgot-modal");
  const cancelForgotBtn = document.getElementById("cancel-forgot-btn");
  const forgotForm = document.getElementById("forgot-form");
  const resetEmailInput = document.getElementById("reset-email");
  const modalAlert = document.getElementById("modal-alert");
  const modalAlertIcon = document.getElementById("modal-alert-icon");
  const modalAlertMessage = document.getElementById("modal-alert-message");

  // Inline SVG icons for alert banners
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
      </svg>`,
    info: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="9"></circle>
        <line x1="12" y1="11" x2="12" y2="16"></line>
        <circle cx="12" cy="8" r="0.6" fill="currentColor"></circle>
      </svg>`,
  };

  function showBanner(bannerEl, iconEl, messageEl, type, message) {
    bannerEl.className = `alert-banner is-${type}`;
    iconEl.innerHTML = ICONS[type] || ICONS.info;
    messageEl.textContent = message;
    bannerEl.hidden = false;
  }

  function hideBanner(bannerEl) {
    bannerEl.hidden = true;
  }

  function setFieldError(inputEl, errorEl, message) {
    if (message) {
      inputEl.classList.add("is-invalid");
      inputEl.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
    } else {
      inputEl.classList.remove("is-invalid");
      inputEl.removeAttribute("aria-invalid");
      errorEl.textContent = "";
    }
  }

  // Accepts either a valid email address or a university ID (e.g., S80171, ADMIN01)
  function isValidEmailOrId(value) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const idPattern = /^[A-Za-z0-9._-]{4,}$/;
    return emailPattern.test(value) || idPattern.test(value);
  }

  // Show / Hide password toggle
  togglePasswordBtn.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";
    passwordInput.type = isPassword ? "text" : "password";
    togglePasswordBtn.setAttribute("aria-pressed", String(isPassword));
    togglePasswordBtn.setAttribute(
      "aria-label",
      isPassword ? "Hide password" : "Show password",
    );
  });

  // Clear inline errors while typing
  userIdInput.addEventListener("input", () => {
    setFieldError(userIdInput, userIdError, "");
    hideBanner(alertBanner);
  });

  passwordInput.addEventListener("input", () => {
    setFieldError(passwordInput, passwordError, "");
    hideBanner(alertBanner);
  });

  // Form submission handler
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    hideBanner(alertBanner);

    const userId = userIdInput.value.trim();
    const password = passwordInput.value;
    let isValid = true;

    if (!userId) {
      setFieldError(
        userIdInput,
        userIdError,
        "Please enter your email address or UMT ID.",
      );
      isValid = false;
    } else if (!isValidEmailOrId(userId)) {
      setFieldError(
        userIdInput,
        userIdError,
        "Enter a valid email address or ID (at least 4 characters).",
      );
      isValid = false;
    } else {
      setFieldError(userIdInput, userIdError, "");
    }

    if (!password) {
      setFieldError(
        passwordInput,
        passwordError,
        "Please enter your password.",
      );
      isValid = false;
    } else if (password.length < 6) {
      setFieldError(
        passwordInput,
        passwordError,
        "Password must be at least 6 characters.",
      );
      isValid = false;
    } else {
      setFieldError(passwordInput, passwordError, "");
    }

    if (!isValid) {
      showBanner(
        alertBanner,
        alertIcon,
        alertMessage,
        "error",
        "Please check the highlighted fields before logging in.",
      );
      return;
    }

    // Loading state
    loginSubmitBtn.disabled = true;
    loginSubmitBtn.classList.add("is-loading");
    loginSubmitBtn.querySelector(".btn-text").textContent = "Signing in...";

    // Simulated authentication request (replace with your backend API call)
    setTimeout(() => {
      loginSubmitBtn.disabled = false;
      loginSubmitBtn.classList.remove("is-loading");
      loginSubmitBtn.querySelector(".btn-text").textContent = "Login";

      showBanner(
        alertBanner,
        alertIcon,
        alertMessage,
        "success",
        `Welcome back, ${userId}! Login validated successfully.`,
      );

      // Example redirect when connected to your dashboard page:
      // window.location.href = "administrator-dashboard.html";
    }, 900);
  });

  // Mobile menu toggle
  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    primaryNav.classList.toggle("is-open", !isExpanded);
  });

  // Close mobile menu when a link is clicked
  primaryNav.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      primaryNav.classList.remove("is-open");
    });
  });

  // Forgot Password Modal controls
  function openModal() {
    hideBanner(modalAlert);
    resetEmailInput.value = userIdInput.value.trim();
    forgotModal.hidden = false;
    resetEmailInput.focus();
  }

  function closeModal() {
    forgotModal.hidden = true;
    forgotLink.focus();
  }

  forgotLink.addEventListener("click", (event) => {
    event.preventDefault();
    openModal();
  });

  closeForgotModal.addEventListener("click", closeModal);
  cancelForgotBtn.addEventListener("click", closeModal);

  forgotModal.addEventListener("click", (event) => {
    if (event.target === forgotModal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !forgotModal.hidden) {
      closeModal();
    }
  });

  forgotForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const target = resetEmailInput.value.trim();

    if (!target || !isValidEmailOrId(target)) {
      showBanner(
        modalAlert,
        modalAlertIcon,
        modalAlertMessage,
        "error",
        "Please enter a valid email address or UMT ID.",
      );
      return;
    }

    showBanner(
      modalAlert,
      modalAlertIcon,
      modalAlertMessage,
      "success",
      `If an account exists for "${target}", a password reset link has been sent.`,
    );
  });
});
