document.addEventListener("DOMContentLoaded", () => {
  const feedbackForm = document.getElementById("feedback-form");
  const reportSelect = document.getElementById("related-report");
  const reportMeta = document.getElementById("report-meta");
  const metaCategory = document.getElementById("meta-category");
  const metaLocation = document.getElementById("meta-location");
  const metaDate = document.getElementById("meta-date");

  const ratingGroup = document.getElementById("rating-group");
  const ratingButtons = Array.from(document.querySelectorAll(".rating-btn"));
  const ratingInput = document.getElementById("rating-value");
  const ratingFeedback = document.getElementById("rating-feedback");

  const commentsInput = document.getElementById("comments");
  const charCounter = document.getElementById("char-counter");
  const submitBtn = document.getElementById("submit-feedback");
  const cancelBtn = document.getElementById("cancel-feedback");

  const alertBanner = document.getElementById("alert-banner");
  const alertIcon = document.getElementById("alert-icon");
  const alertMessage = document.getElementById("alert-message");

  const cancelModal = document.getElementById("cancel-modal");
  const keepEditingBtn = document.getElementById("keep-editing-btn");
  const confirmDiscardBtn = document.getElementById("confirm-discard-btn");

  const errors = {
    report: document.getElementById("report-error"),
    rating: document.getElementById("rating-error"),
    comments: document.getElementById("comments-error")
  };

  const RATING_LABELS = {
    1: { text: "1/5 · Very Poor", tone: "low" },
    2: { text: "2/5 · Poor", tone: "low" },
    3: { text: "3/5 · Fair", tone: "mid" },
    4: { text: "4/5 · Good", tone: "high" },
    5: { text: "5/5 · Excellent", tone: "high" }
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
      </svg>`,
    info: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="9"></circle>
        <line x1="12" y1="11" x2="12" y2="16"></line>
        <circle cx="12" cy="8" r="0.6" fill="currentColor"></circle>
      </svg>`
  };

  function showBanner(type, message) {
    alertBanner.className = `alert-banner is-${type}`;
    alertIcon.innerHTML = ICONS[type] || ICONS.info;
    alertMessage.textContent = message;
    alertBanner.hidden = false;
  }

  function hideBanner() {
    alertBanner.hidden = true;
  }

  function setError(targetEl, errorEl, message) {
    if (message) {
      targetEl.classList.add("is-invalid");
      if (targetEl.tagName !== "DIV") {
        targetEl.setAttribute("aria-invalid", "true");
      }
      errorEl.textContent = message;
    } else {
      targetEl.classList.remove("is-invalid");
      targetEl.removeAttribute("aria-invalid");
      errorEl.textContent = "";
    }
  }

  // Update metadata strip when selecting a completed report
  reportSelect.addEventListener("change", () => {
    const selectedOption = reportSelect.options[reportSelect.selectedIndex];
    setError(reportSelect, errors.report, "");
    hideBanner();

    if (selectedOption && selectedOption.value) {
      metaCategory.textContent = selectedOption.dataset.category || "";
      metaLocation.textContent = selectedOption.dataset.location || "";
      metaDate.textContent = `Resolved ${selectedOption.dataset.date || ""}`.trim();
      reportMeta.hidden = false;
    } else {
      reportMeta.hidden = true;
    }
  });

  // Rating button selection + range highlight
  function updateRatingUI(value) {
    const numeric = Number(value) || 0;
    ratingInput.value = numeric ? String(numeric) : "";

    ratingButtons.forEach((btn) => {
      const btnVal = Number(btn.dataset.value);
      const isSelected = btnVal === numeric;
      btn.classList.toggle("is-selected", isSelected);
      btn.classList.toggle("is-in-range", numeric > 0 && btnVal < numeric);
      btn.setAttribute("aria-checked", String(isSelected));
    });

    if (RATING_LABELS[numeric]) {
      const { text, tone } = RATING_LABELS[numeric];
      ratingFeedback.textContent = text;
      ratingFeedback.className = `rating-feedback is-${tone}`;
      ratingFeedback.hidden = false;
    } else {
      ratingFeedback.hidden = true;
      ratingFeedback.textContent = "";
    }
  }

  ratingButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      updateRatingUI(btn.dataset.value);
      setError(ratingGroup, errors.rating, "");
      hideBanner();
    });

    // Keyboard arrow navigation inside radiogroup
    btn.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight" || event.key === "ArrowUp") {
        event.preventDefault();
        const nextBtn = ratingButtons[(idx + 1) % ratingButtons.length];
        nextBtn.focus();
        updateRatingUI(nextBtn.dataset.value);
        setError(ratingGroup, errors.rating, "");
      } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
        event.preventDefault();
        const prevBtn = ratingButtons[(idx - 1 + ratingButtons.length) % ratingButtons.length];
        prevBtn.focus();
        updateRatingUI(prevBtn.dataset.value);
        setError(ratingGroup, errors.rating, "");
      }
    });
  });

  // Character counter for comments textarea
  function updateCharCounter() {
    const maxLen = Number(commentsInput.getAttribute("maxlength")) || 500;
    const len = commentsInput.value.length;
    charCounter.textContent = `${len} / ${maxLen}`;
    charCounter.classList.toggle("is-near-limit", len >= maxLen - 50);
  }

  commentsInput.addEventListener("input", () => {
    updateCharCounter();
    setError(commentsInput, errors.comments, "");
    hideBanner();
  });

  function resetFormState() {
    feedbackForm.reset();
    reportMeta.hidden = true;
    updateRatingUI(0);
    updateCharCounter();
    setError(reportSelect, errors.report, "");
    setError(ratingGroup, errors.rating, "");
    setError(commentsInput, errors.comments, "");
  }

  function hasUnsavedChanges() {
    return Boolean(
      reportSelect.value ||
      ratingInput.value ||
      commentsInput.value.trim()
    );
  }

  // Form submit validation & simulated submission
  feedbackForm.addEventListener("submit", (event) => {
    event.preventDefault();
    hideBanner();

    const reportId = reportSelect.value;
    const rating = Number(ratingInput.value);
    const comments = commentsInput.value.trim();

    let isValid = true;
    let firstFocus = null;

    if (!reportId) {
      setError(reportSelect, errors.report, "Please select a completed report.");
      firstFocus = firstFocus || reportSelect;
      isValid = false;
    } else {
      setError(reportSelect, errors.report, "");
    }

    if (!rating || rating < 1 || rating > 5) {
      setError(ratingGroup, errors.rating, "Please rate your experience from 1 to 5.");
      firstFocus = firstFocus || ratingButtons[0];
      isValid = false;
    } else {
      setError(ratingGroup, errors.rating, "");
    }

    if (!comments) {
      setError(commentsInput, errors.comments, "Please write your feedback before submitting.");
      firstFocus = firstFocus || commentsInput;
      isValid = false;
    } else if (comments.length < 10) {
      setError(commentsInput, errors.comments, "Comments must be at least 10 characters.");
      firstFocus = firstFocus || commentsInput;
      isValid = false;
    } else {
      setError(commentsInput, errors.comments, "");
    }

    if (!isValid) {
      showBanner("error", "Please complete the highlighted fields before submitting your feedback.");
      if (firstFocus) firstFocus.focus();
      return;
    }

    // Loading state
    submitBtn.disabled = true;
    submitBtn.classList.add("is-loading");
    submitBtn.querySelector(".btn-text").textContent = "Submitting...";

    // Simulated backend request (replace with your API call)
    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.classList.remove("is-loading");
      submitBtn.querySelector(".btn-text").textContent = "Submit Feedback";

      resetFormState();
      showBanner(
        "success",
        `Thank you! Your ${rating}/5 feedback for report #${reportId} has been submitted.`
      );
    }, 850);
  });

  // Cancel button & discard modal
  function closeDiscardModal() {
    cancelModal.hidden = true;
    cancelBtn.focus();
  }

  cancelBtn.addEventListener("click", () => {
    if (hasUnsavedChanges()) {
      cancelModal.hidden = false;
      keepEditingBtn.focus();
    } else {
      resetFormState();
      showBanner("info", "Feedback form cleared. Select a report to begin.");
    }
  });

  keepEditingBtn.addEventListener("click", closeDiscardModal);

  confirmDiscardBtn.addEventListener("click", () => {
    cancelModal.hidden = true;
    resetFormState();
    showBanner("info", "Unsaved feedback has been discarded.");
  });

  cancelModal.addEventListener("click", (event) => {
    if (event.target === cancelModal) {
      closeDiscardModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !cancelModal.hidden) {
      closeDiscardModal();
    }
  });
});
