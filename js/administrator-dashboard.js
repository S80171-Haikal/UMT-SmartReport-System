// Monthly report trend data (totals match the 128 summary card)
const monthlyTrend = [
  { month: "Jun", count: 16 },
  { month: "Jul", count: 21 },
  { month: "Aug", count: 18 },
  { month: "Sep", count: 24 },
  { month: "Oct", count: 22 },
  { month: "Nov", count: 27 }
];

// Sample recent reports for the Admin modal (reuses rpt-001.jpg & rpt-002.jpg)
const adminReports = {
  "RPT-001": {
    id: "RPT-001",
    issue: "Broken chair",
    category: "Facilities",
    department: "Maintenance",
    location: "Block B, Lecture Room 204",
    reportedBy: "Muhammad Haikal (Student)",
    date: "12 Nov 2026",
    status: "In Progress",
    image: "img/rpt-001.jpg",
    notes: "Maintenance team has been assigned to replace the chair."
  },
  "RPT-002": {
    id: "RPT-002",
    issue: "Wi-Fi issue",
    category: "Internet & IT",
    department: "ICT",
    location: "Library Level 2",
    reportedBy: "Muhammad Haikal (Student)",
    date: "10 Nov 2026",
    status: "Pending",
    image: "img/rpt-002.jpg",
    notes: "Waiting for ICT unit review and access point inspection."
  }
};

// Starting summary counts (matching wireframe stat cards)
let pendingCount = 24;
let inProgressCount = 31;
let resolvedCount = 73;
let currentReportId = null;

function getStatusBadgeClass(status) {
  if (status === "Resolved") return "status-resolved";
  if (status === "In Progress") return "status-progress";
  return "status-pending";
}

// Render Monthly Report Trend SVG chart (no external library needed)
function renderTrendChart() {
  const container = document.getElementById("trendChartContainer");
  const tooltip = document.getElementById("chartTooltip");
  const svgNS = "http://www.w3.org/2000/svg";

  const width = 560;
  const height = 210;
  const padLeft = 36;
  const padRight = 24;
  const padTop = 18;
  const padBottom = 34;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxVal = 30;
  const stepX = plotW / (monthlyTrend.length - 1);

  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 " + width + " " + height);
  svg.setAttribute("class", "trend-svg");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Monthly report trend line chart from June to November 2026");

  // Soft purple gradient fill under the line
  const defs = document.createElementNS(svgNS, "defs");
  const grad = document.createElementNS(svgNS, "linearGradient");
  grad.setAttribute("id", "trendGradient");
  grad.setAttribute("x1", "0");
  grad.setAttribute("y1", "0");
  grad.setAttribute("x2", "0");
  grad.setAttribute("y2", "1");

  const stop1 = document.createElementNS(svgNS, "stop");
  stop1.setAttribute("offset", "0%");
  stop1.setAttribute("stop-color", "#7C3AED");
  stop1.setAttribute("stop-opacity", "0.24");

  const stop2 = document.createElementNS(svgNS, "stop");
  stop2.setAttribute("offset", "100%");
  stop2.setAttribute("stop-color", "#7C3AED");
  stop2.setAttribute("stop-opacity", "0.02");

  grad.appendChild(stop1);
  grad.appendChild(stop2);
  defs.appendChild(grad);
  svg.appendChild(defs);

  // Horizontal grid lines and Y-axis ticks (0, 10, 20, 30)
  const yTicks = [0, 10, 20, 30];
  yTicks.forEach(function (val) {
    const y = padTop + plotH - (val / maxVal) * plotH;

    const line = document.createElementNS(svgNS, "line");
    line.setAttribute("x1", padLeft);
    line.setAttribute("y1", y);
    line.setAttribute("x2", width - padRight);
    line.setAttribute("y2", y);
    line.setAttribute("stroke", val === 0 ? "#CBD5E1" : "#EDF2F7");
    line.setAttribute("stroke-width", "1");
    svg.appendChild(line);

    const label = document.createElementNS(svgNS, "text");
    label.setAttribute("x", padLeft - 10);
    label.setAttribute("y", y + 4);
    label.setAttribute("text-anchor", "end");
    label.setAttribute("font-size", "11");
    label.setAttribute("font-weight", "600");
    label.setAttribute("fill", "#627D98");
    label.textContent = val;
    svg.appendChild(label);
  });

  // Compute point coordinates
  const points = monthlyTrend.map(function (item, idx) {
    return {
      month: item.month,
      count: item.count,
      x: padLeft + idx * stepX,
      y: padTop + plotH - (item.count / maxVal) * plotH
    };
  });

  // Filled area path
  const baselineY = padTop + plotH;
  const linePathD = points
    .map(function (p, i) {
      return (i === 0 ? "M " : "L ") + p.x + " " + p.y;
    })
    .join(" ");

  const areaPath = document.createElementNS(svgNS, "path");
  areaPath.setAttribute(
    "d",
    linePathD + " L " + points[points.length - 1].x + " " + baselineY + " L " + points[0].x + " " + baselineY + " Z"
  );
  areaPath.setAttribute("fill", "url(#trendGradient)");
  svg.appendChild(areaPath);

  // Main line path
  const linePath = document.createElementNS(svgNS, "path");
  linePath.setAttribute("d", linePathD);
  linePath.setAttribute("fill", "none");
  linePath.setAttribute("stroke", "#4C1D95");
  linePath.setAttribute("stroke-width", "3");
  linePath.setAttribute("stroke-linecap", "round");
  linePath.setAttribute("stroke-linejoin", "round");
  svg.appendChild(linePath);

  // X-axis month labels + interactive data points
  points.forEach(function (p) {
    const xLabel = document.createElementNS(svgNS, "text");
    xLabel.setAttribute("x", p.x);
    xLabel.setAttribute("y", height - 10);
    xLabel.setAttribute("text-anchor", "middle");
    xLabel.setAttribute("font-size", "11.5");
    xLabel.setAttribute("font-weight", "600");
    xLabel.setAttribute("fill", "#486581");
    xLabel.textContent = p.month;
    svg.appendChild(xLabel);

    const circle = document.createElementNS(svgNS, "circle");
    circle.setAttribute("cx", p.x);
    circle.setAttribute("cy", p.y);
    circle.setAttribute("r", "5");
    circle.setAttribute("fill", "#FFFFFF");
    circle.setAttribute("stroke", "#4C1D95");
    circle.setAttribute("stroke-width", "2.5");
    circle.setAttribute("class", "chart-dot");

    circle.addEventListener("mouseenter", function () {
      circle.setAttribute("r", "7");
      tooltip.textContent = p.month + " 2026: " + p.count + " reports";
      tooltip.style.left = (p.x / width) * 100 + "%";
      tooltip.style.top = (p.y / height) * 100 + "%";
      tooltip.classList.add("show");
    });

    circle.addEventListener("mouseleave", function () {
      circle.setAttribute("r", "5");
      tooltip.classList.remove("show");
    });

    svg.appendChild(circle);
  });

  container.insertBefore(svg, tooltip);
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

// Report Details & Manage Modal
const reportModal = document.getElementById("reportModal");
const closeModalBtn = document.getElementById("closeModal");
const modalCloseBtn = document.getElementById("modalCloseBtn");
const saveAdminUpdateBtn = document.getElementById("saveAdminUpdateBtn");
const adminDeptSelect = document.getElementById("adminDeptSelect");
const adminStatusSelect = document.getElementById("adminStatusSelect");
const pendingCountEl = document.getElementById("pendingCount");
const inProgressCountEl = document.getElementById("inProgressCount");
const resolvedCountEl = document.getElementById("resolvedCount");

function openReportModal(reportId) {
  const report = adminReports[reportId];
  if (!report) return;

  currentReportId = reportId;

  document.getElementById("modalId").textContent = report.id;
  document.getElementById("modalIssue").textContent = report.issue;
  document.getElementById("modalCategory").textContent = report.category;
  document.getElementById("modalLocation").textContent = report.location;
  document.getElementById("modalReportedBy").textContent = report.reportedBy;
  document.getElementById("modalDate").textContent = report.date;
  document.getElementById("modalNotes").textContent = report.notes;

  const statusBadge = document.getElementById("modalStatus");
  statusBadge.textContent = report.status;
  statusBadge.className = "status-badge " + getStatusBadgeClass(report.status);

  adminDeptSelect.value = report.department;
  adminStatusSelect.value = report.status;

  showIssuePhoto(report.image, report.issue);
  reportModal.classList.add("show");
}

function closeReportModal() {
  reportModal.classList.remove("show");
  currentReportId = null;
}

document.querySelectorAll(".view-btn").forEach(function (button) {
  button.addEventListener("click", function () {
    openReportModal(button.getAttribute("data-id"));
  });
});

// Save department and status updates from Admin modal
saveAdminUpdateBtn.addEventListener("click", function () {
  if (!currentReportId) return;

  const report = adminReports[currentReportId];
  const oldStatus = report.status;
  const newStatus = adminStatusSelect.value;
  const newDept = adminDeptSelect.value;

  if (oldStatus !== newStatus) {
    if (oldStatus === "Pending") pendingCount = Math.max(0, pendingCount - 1);
    if (oldStatus === "In Progress") inProgressCount = Math.max(0, inProgressCount - 1);
    if (oldStatus === "Resolved") resolvedCount = Math.max(0, resolvedCount - 1);

    if (newStatus === "Pending") pendingCount += 1;
    if (newStatus === "In Progress") inProgressCount += 1;
    if (newStatus === "Resolved") resolvedCount += 1;

    pendingCountEl.textContent = pendingCount;
    inProgressCountEl.textContent = inProgressCount;
    resolvedCountEl.textContent = resolvedCount;
  }

  report.department = newDept;
  report.status = newStatus;

  const row = document.querySelector('tr[data-id="' + currentReportId + '"]');
  if (row) {
    row.querySelector(".dept-cell").textContent = newDept;
    const badge = row.querySelector(".status-badge");
    badge.textContent = newStatus;
    badge.className = "status-badge " + getStatusBadgeClass(newStatus);
  }

  alert("Updated " + currentReportId + " (" + newDept + " \u2022 " + newStatus + ").");
  closeReportModal();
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

// Initialize chart and notification count
renderTrendChart();
updateNotifBadge();