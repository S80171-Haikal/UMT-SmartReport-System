// Sample reports assigned to the lecturer
const lecturerReports = {
  "RPT-101": {
    id: "RPT-101",
    issue: "Projector issue",
    submittedBy: "Student A",
    category: "AV / Equipment",
    location: "Block C, Lecture Hall 1",
    date: "12 Nov 2026",
    status: "Pending Review",
    image: "img/rpt-101.jpg",
    studentNotes: "Projector screen flickers and turns off after a few minutes.",
    reviewNote: ""
  },
  "RPT-102": {
    id: "RPT-102",
    issue: "Wi-Fi access",
    submittedBy: "Student B",
    category: "Network / IT",
    location: "Block D, Computer Lab 3",
    date: "11 Nov 2026",
    status: "In Review",
    image: "img/rpt-102.jpg",
    studentNotes: "Unable to connect to campus Wi-Fi from the back rows.",
    reviewNote: "Forwarded to IT unit for access point inspection."
  },
  "RPT-103": {
    id: "RPT-103",
    issue: "Lecture room desk",
    submittedBy: "Staff C",
    category: "Facility",
    location: "Block A, Room 105",
    date: "10 Nov 2026",
    status: "Pending Review",
    image: "img/rpt-103.jpg",
    studentNotes: "Front row desk leg is loose and shakes when writing.",
    reviewNote: ""
  }
};

// Starting counts (matching dashboard cards)
let needsReviewCount = 6;
let reviewedCount = 12;
let currentReportId = null;

function formatCount(num) {
  return String(num).padStart(2, "0");
}

function getBadgeClass(status) {
  if (status === "Reviewed") return "status-resolved";
  if (status === "In Review") return "status-progress";
  return "status-pending";
}

// Mobile sidebar toggle
const menuBtn = document.getElementById("menuBtn");
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");

function toggleSidebar() {
  sidebar.classList.toggle("open");
  overlay.classList.toggle("show");
}

function closeSidebar() {
  sidebar.classList.remove("open");
  overlay.classList.remove("show");
}

menuBtn.addEventListener("click", toggleSidebar);
overlay.addEventListener("click", closeSidebar);

// Highlight active sidebar navigation link
const navLinks = document.querySelectorAll(".nav-link");
navLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    navLinks.forEach(function (item) {
      item.classList.remove("active");
    });
    link.classList.add("active");
    closeSidebar();
  });
});

// Log out button confirmation
document.getElementById("logoutBtn").addEventListener("click", function () {
  const confirmLogout = confirm("Are you sure you want to log out?");
  if (confirmLogout) {
    alert("You have been logged out.");
  }
});

// Show issue photo (falls back to placeholder if file is missing)
const modalImage = document.getElementById("modalImage");
const photoPlaceholder = document.getElementById("photoPlaceholder");

function showIssuePhoto(imagePath, altText) {
  modalImage.style.display = "none";
  photoPlaceholder.style.display = "flex";

  if (!imagePath) {
    modalImage.onload = null;
    modalImage.onerror = null;
    modalImage.removeAttribute("src");
    return;
  }

  modalImage.alt = altText || "Issue photo";
  modalImage.onload = function () {
    modalImage.style.display = "block";
    photoPlaceholder.style.display = "none";
  };
  modalImage.onerror = function () {
    modalImage.style.display = "none";
    photoPlaceholder.style.display = "flex";
  };

  modalImage.src = imagePath;
  if (modalImage.complete && modalImage.naturalWidth > 0) {
    modalImage.style.display = "block";
    photoPlaceholder.style.display = "none";
  }
}

// Review / View Modal
const reviewModal = document.getElementById("reviewModal");
const closeModalBtn = document.getElementById("closeModal");
const modalCloseBtn = document.getElementById("modalCloseBtn");
const saveReviewBtn = document.getElementById("saveReviewBtn");
const reviewStatusSelect = document.getElementById("reviewStatus");
const reviewNoteInput = document.getElementById("reviewNote");
const needsReviewEl = document.getElementById("needsReviewCount");
const reviewedEl = document.getElementById("reviewedCount");

function openReviewModal(reportId) {
  const report = lecturerReports[reportId];
  if (!report) return;

  currentReportId = reportId;

  document.getElementById("modalTitle").textContent =
    report.status === "Pending Review" ? "Review Report" : "Report Details";
  document.getElementById("modalId").textContent = report.id;
  document.getElementById("modalIssue").textContent = report.issue;
  document.getElementById("modalSubmittedBy").textContent = report.submittedBy;
  document.getElementById("modalCategory").textContent = report.category;
  document.getElementById("modalLocation").textContent = report.location;
  document.getElementById("modalDate").textContent = report.date;
  document.getElementById("modalStudentNotes").textContent = report.studentNotes;

  const statusBadge = document.getElementById("modalStatus");
  statusBadge.textContent = report.status;
  statusBadge.className = "status-badge " + getBadgeClass(report.status);

  reviewStatusSelect.value = report.status;
  reviewNoteInput.value = report.reviewNote;

  showIssuePhoto(report.image, report.issue);
  reviewModal.classList.add("show");
}

function closeReviewModal() {
  reviewModal.classList.remove("show");
  currentReportId = null;
}

const actionButtons = document.querySelectorAll(".action-btn");
actionButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    openReviewModal(button.getAttribute("data-id"));
  });
});

// Save review status and remark
saveReviewBtn.addEventListener("click", function () {
  if (!currentReportId) return;

  const report = lecturerReports[currentReportId];
  const wasReviewed = report.status === "Reviewed";
  const newStatus = reviewStatusSelect.value;
  const isNowReviewed = newStatus === "Reviewed";

  report.status = newStatus;
  report.reviewNote = reviewNoteInput.value.trim();

  if (!wasReviewed && isNowReviewed) {
    needsReviewCount = Math.max(0, needsReviewCount - 1);
    reviewedCount += 1;
  } else if (wasReviewed && !isNowReviewed) {
    needsReviewCount += 1;
    reviewedCount = Math.max(0, reviewedCount - 1);
  }

  needsReviewEl.textContent = formatCount(needsReviewCount);
  reviewedEl.textContent = formatCount(reviewedCount);

  const row = document.querySelector('tr[data-id="' + currentReportId + '"]');
  if (row) {
    const badge = row.querySelector(".status-badge");
    badge.textContent = newStatus;
    badge.className = "status-badge " + getBadgeClass(newStatus);

    const btn = row.querySelector(".action-btn");
    if (newStatus === "Pending Review") {
      btn.textContent = "Review";
      btn.className = "review-btn action-btn";
    } else {
      btn.textContent = "View";
      btn.className = "view-btn action-btn";
    }
  }

  alert("Review saved for " + currentReportId + " (" + newStatus + ").");
  closeReviewModal();
});

closeModalBtn.addEventListener("click", closeReviewModal);
modalCloseBtn.addEventListener("click", closeReviewModal);

reviewModal.addEventListener("click", function (event) {
  if (event.target === reviewModal) {
    closeReviewModal();
  }
});

// Notification bell pop-up & Updates panel (kept in sync)
const notifBtn = document.getElementById("notifBtn");
const notifPopup = document.getElementById("notifPopup");
const notifBadge = document.getElementById("notifBadge");
const notifCountEl = document.getElementById("notifCount");
const markAllReadBtn = document.getElementById("markAllRead");
const markAllUpdatesReadBtn = document.getElementById("markAllUpdatesRead");
const viewAllNotif = document.getElementById("viewAllNotif");
const allNotifElements = document.querySelectorAll(".notif-item, .update-item");

function updateNotifCounts() {
  const unreadCount = document.querySelectorAll("#notifPopup .notif-item.unread").length;
  notifBadge.textContent = unreadCount;
  notifBadge.classList.toggle("hide", unreadCount === 0);
  notifCountEl.textContent = formatCount(unreadCount);
}

function closeNotifPopup() {
  notifPopup.classList.remove("show");
  notifBtn.setAttribute("aria-expanded", "false");
}

function markNotifReadByKey(notifKey) {
  const matching = document.querySelectorAll('[data-notif="' + notifKey + '"]');
  matching.forEach(function (el) {
    el.classList.remove("unread");
  });
  updateNotifCounts();
}

function markEverythingRead() {
  allNotifElements.forEach(function (el) {
    el.classList.remove("unread");
  });
  updateNotifCounts();
}

notifBtn.addEventListener("click", function (event) {
  event.stopPropagation();
  closeSidebar();
  const isOpen = notifPopup.classList.toggle("show");
  notifBtn.setAttribute("aria-expanded", isOpen);
});

allNotifElements.forEach(function (item) {
  item.addEventListener("click", function () {
    markNotifReadByKey(item.getAttribute("data-notif"));
    closeNotifPopup();
    openReviewModal(item.getAttribute("data-id"));
  });
});

markAllReadBtn.addEventListener("click", markEverythingRead);
markAllUpdatesReadBtn.addEventListener("click", markEverythingRead);
viewAllNotif.addEventListener("click", closeNotifPopup);

document.addEventListener("click", function (event) {
  if (!notifPopup.contains(event.target) && !notifBtn.contains(event.target)) {
    closeNotifPopup();
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeNotifPopup();
    closeReviewModal();
  }
});

updateNotifCounts();