// Sample staff report details for the "View" popup modal
const staffReports = {
  "RPT-201": {
    id: "RPT-201",
    issue: "Office air-conditioning",
    category: "HVAC / Facility",
    location: "Admin Building, Level 2 Office",
    date: "12 Nov 2026",
    status: "Pending",
    badgeClass: "status-pending",
    image: "img/rpt-201.jpg",
    notes: "Air-conditioning unit is blowing warm air. Waiting for maintenance inspection."
  },
  "RPT-202": {
    id: "RPT-202",
    issue: "Printer not working",
    category: "IT / Equipment",
    location: "Faculty Office, Room 208",
    date: "10 Nov 2026",
    status: "In Progress",
    badgeClass: "status-progress",
    image: "img/rpt-202.jpg",
    notes: "IT technician is checking the network connection and paper feed roller."
  },
  "RPT-203": {
    id: "RPT-203",
    issue: "Lighting issue",
    category: "Electrical",
    location: "Admin Building, Meeting Room B",
    date: "09 Nov 2026",
    status: "Resolved",
    badgeClass: "status-resolved",
    image: "img/rpt-203.jpg",
    notes: "Faulty fluorescent tube has been replaced and tested."
  }
};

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

// Quick Action buttons (update URLs once other pages are ready)
document.getElementById("btnSubmitReport").addEventListener("click", function () {
  alert("Go to Submit Report page (submit-report.html).");
});

document.getElementById("btnMyReports").addEventListener("click", function () {
  alert("Go to My Reports page (my-reports.html).");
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

// Report Details Modal
const reportModal = document.getElementById("reportModal");
const closeModalBtn = document.getElementById("closeModal");
const modalCloseBtn = document.getElementById("modalCloseBtn");
const viewButtons = document.querySelectorAll(".view-btn");

function openReportModal(reportId) {
  const report = staffReports[reportId];
  if (!report) return;

  document.getElementById("modalId").textContent = report.id;
  document.getElementById("modalIssue").textContent = report.issue;
  document.getElementById("modalCategory").textContent = report.category;
  document.getElementById("modalLocation").textContent = report.location;
  document.getElementById("modalDate").textContent = report.date;
  document.getElementById("modalNotes").textContent = report.notes;

  const statusBadge = document.getElementById("modalStatus");
  statusBadge.textContent = report.status;
  statusBadge.className = "status-badge " + report.badgeClass;

  showIssuePhoto(report.image, report.issue);
  reportModal.classList.add("show");
}

function closeReportModal() {
  reportModal.classList.remove("show");
}

viewButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    openReportModal(button.getAttribute("data-id"));
  });
});

closeModalBtn.addEventListener("click", closeReportModal);
modalCloseBtn.addEventListener("click", closeReportModal);

reportModal.addEventListener("click", function (event) {
  if (event.target === reportModal) {
    closeReportModal();
  }
});

// Notification bell pop-up
const notifBtn = document.getElementById("notifBtn");
const notifPopup = document.getElementById("notifPopup");
const notifBadge = document.getElementById("notifBadge");
const markAllReadBtn = document.getElementById("markAllRead");
const notifItems = document.querySelectorAll(".notif-item");
const viewAllNotif = document.getElementById("viewAllNotif");

function updateNotifBadge() {
  const unreadCount = document.querySelectorAll(".notif-item.unread").length;
  notifBadge.textContent = unreadCount;
  notifBadge.classList.toggle("hide", unreadCount === 0);
}

function closeNotifPopup() {
  notifPopup.classList.remove("show");
  notifBtn.setAttribute("aria-expanded", "false");
}

notifBtn.addEventListener("click", function (event) {
  event.stopPropagation();
  closeSidebar();
  const isOpen = notifPopup.classList.toggle("show");
  notifBtn.setAttribute("aria-expanded", isOpen);
});

notifItems.forEach(function (item) {
  item.addEventListener("click", function () {
    item.classList.remove("unread");
    updateNotifBadge();
    closeNotifPopup();
    openReportModal(item.getAttribute("data-id"));
  });
});

markAllReadBtn.addEventListener("click", function () {
  notifItems.forEach(function (item) {
    item.classList.remove("unread");
  });
  updateNotifBadge();
});

viewAllNotif.addEventListener("click", closeNotifPopup);

document.addEventListener("click", function (event) {
  if (!notifPopup.contains(event.target) && !notifBtn.contains(event.target)) {
    closeNotifPopup();
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeNotifPopup();
    closeReportModal();
  }
});

updateNotifBadge();