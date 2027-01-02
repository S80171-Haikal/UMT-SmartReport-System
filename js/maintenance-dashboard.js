// Monthly report trend data (totals sum to 128)
const monthlyTrend = [
  { month: "Jun", count: 16 },
  { month: "Jul", count: 21 },
  { month: "Aug", count: 18 },
  { month: "Sep", count: 24 },
  { month: "Oct", count: 22 },
  { month: "Nov", count: 27 }
];

// Unified reports & assigned maintenance tasks (edit image paths to match your img/ folder)
const managedReports = {
  "RPT-001": {
    id: "RPT-001",
    taskId: "TSK-301",
    issue: "Broken classroom chair",
    category: "Facilities",
    department: "Maintenance (PPH)",
    location: "Block B, Lecture Room 204",
    reportedBy: "Muhammad Haikal (Student)",
    date: "12 Nov 2026",
    priority: "Medium",
    status: "Assigned",
    image: "img/rpt-001.jpg",
    notes: "Backrest screw came loose. Replacement bolt required."
  },
  "RPT-002": {
    id: "RPT-002",
    taskId: "TSK-302",
    issue: "Wi-Fi connection issue",
    category: "Internet & IT",
    department: "ICT / Technical (PED)",
    location: "Library Level 2",
    reportedBy: "Muhammad Haikal (Student)",
    date: "10 Nov 2026",
    priority: "High",
    status: "Accepted",
    image: "img/rpt-002.jpg",
    notes: "Access point inspection scheduled for level 2 reading area."
  },
  "RPT-003": {
    id: "RPT-003",
    taskId: "TSK-303",
    issue: "Leaking washroom tap",
    category: "Facilities",
    department: "Maintenance (PPH)",
    location: "Block A, Ground Floor Washroom",
    reportedBy: "Encik Ahmad Razak (Staff)",
    date: "08 Nov 2026",
    priority: "Medium",
    status: "In Repair",
    image: "img/rpt-003.jpg",
    notes: "Valve dismantled. Waiting for spare rubber washer."
  },
  "RPT-101": {
    id: "RPT-101",
    taskId: "TSK-304",
    issue: "Projector not working",
    category: "Internet & IT",
    department: "ICT / Technical (PED)",
    location: "Block C, Lecture Hall 1",
    reportedBy: "Dr. Siti Aminah (Lecturer)",
    date: "12 Nov 2026",
    priority: "Low",
    status: "Repair Done",
    image: "img/rpt-101.jpg",
    notes: "Replaced HDMI cable and tested display output. Working normally."
  },
  "RPT-201": {
    id: "RPT-201",
    taskId: "TSK-305",
    issue: "Inspect electrical fault",
    category: "Electrical",
    department: "Electrical Unit",
    location: "Block D, Computer Lab 2",
    reportedBy: "Dr. Siti Aminah (Lecturer)",
    date: "11 Nov 2026",
    priority: "High",
    status: "Assigned",
    image: "img/tsk-302.jpg",
    notes: "Wall socket near row 3 tripped the circuit breaker twice."
  }
};

// User directory for Manage Users
const usersData = [
  { id: "USR-01", name: "Muhammad Haikal", code: "S80171", role: "Student", status: "Active" },
  { id: "USR-02", name: "Dr. Siti Aminah", code: "LEC-014", role: "Lecturer", status: "Active" },
  { id: "USR-03", name: "Encik Ahmad Razak", code: "STF-022", role: "Staff", status: "Active" },
  { id: "USR-04", name: "Maintenance Team", code: "PPH-001", role: "Maintenance (PPH)", status: "Active" },
  { id: "USR-05", name: "ICT Support Team", code: "PED-001", role: "ICT / Technical (PED)", status: "Active" }
];

// System-wide counters (sum = 128)
let pendingCount = 24;
let inProgressCount = 31;
let resolvedCount = 73;

// Active queue counters (sum = 12)
let waitingCount = 3;
let acceptedCount = 3;
let inRepairCount = 3;
let completedCount = 3;

let currentReportId = null;
let editingUserId = null;

function formatCount(num) {
  return String(num).padStart(2, "0");
}

function getSystemBucket(status) {
  if (status === "Assigned") return "pending";
  if (status === "Completed") return "resolved";
  return "progress";
}

function getQueueBucket(status) {
  if (status === "Assigned") return "waiting";
  if (status === "Accepted") return "accepted";
  if (status === "Completed") return "completed";
  return "repair"; // "In Repair" & "Repair Done"
}

function getStatusBadgeClass(status) {
  if (status === "Accepted") return "status-accepted";
  if (status === "In Repair") return "status-repair";
  if (status === "Repair Done") return "status-done";
  if (status === "Completed") return "status-completed";
  return "status-assigned";
}

function getPriorityBadgeClass(priority) {
  if (priority === "High") return "priority-high";
  if (priority === "Low") return "priority-low";
  return "priority-medium";
}

function getActionConfig(status) {
  if (status === "Assigned") {
    return { label: "Accept", action: "accept", className: "row-action-btn action-primary-btn" };
  }
  if (status === "Accepted") {
    return { label: "Update", action: "update", className: "row-action-btn action-soft-btn" };
  }
  if (status === "In Repair") {
    return { label: "Upload Notes", action: "notes", className: "row-action-btn action-soft-btn" };
  }
  if (status === "Repair Done") {
    return { label: "Mark Completed", action: "complete", className: "row-action-btn action-success-btn" };
  }
  return { label: "View", action: "view", className: "row-action-btn action-muted-btn" };
}

// Reusable photo loader with placeholder fallback
function setPhotoPreview(imgEl, placeholderEl, imagePath, altText) {
  imgEl.style.display = "none";
  placeholderEl.style.display = "flex";

  if (!imagePath) {
    imgEl.onload = null;
    imgEl.onerror = null;
    imgEl.removeAttribute("src");
    return;
  }

  imgEl.alt = altText || "Issue photo";
  imgEl.onload = function () {
    imgEl.style.display = "block";
    placeholderEl.style.display = "none";
  };
  imgEl.onerror = function () {
    imgEl.style.display = "none";
    placeholderEl.style.display = "flex";
  };

  imgEl.src = imagePath;
  if (imgEl.complete && imgEl.naturalWidth > 0) {
    imgEl.style.display = "block";
    placeholderEl.style.display = "none";
  }
}

// Render Monthly Report Trend SVG chart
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

  [0, 10, 20, 30].forEach(function (val) {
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

  const points = monthlyTrend.map(function (item, idx) {
    return {
      month: item.month,
      count: item.count,
      x: padLeft + idx * stepX,
      y: padTop + plotH - (item.count / maxVal) * plotH
    };
  });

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

  const linePath = document.createElementNS(svgNS, "path");
  linePath.setAttribute("d", linePathD);
  linePath.setAttribute("fill", "none");
  linePath.setAttribute("stroke", "#4C1D95");
  linePath.setAttribute("stroke-width", "3");
  linePath.setAttribute("stroke-linecap", "round");
  linePath.setAttribute("stroke-linejoin", "round");
  svg.appendChild(linePath);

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
  if (confirm("Are you sure you want to log out?")) {
    alert("You have been logged out.");
  }
});

// Notification references & live alert helper
const notifBtn = document.getElementById("notifBtn");
const notifPopup = document.getElementById("notifPopup");
const notifBadge = document.getElementById("notifBadge");
const notifList = document.getElementById("notifList");
const markAllReadBtn = document.getElementById("markAllRead");
const viewAllNotif = document.getElementById("viewAllNotif");

function updateNotifBadge() {
  const unreadCount = notifList.querySelectorAll(".notif-item.unread").length;
  notifBadge.textContent = unreadCount;
  notifBadge.classList.toggle("hide", unreadCount === 0);
}

function closeNotifPopup() {
  notifPopup.classList.remove("show");
  notifBtn.setAttribute("aria-expanded", "false");
}

function bindNotifItemClick(item) {
  item.addEventListener("click", function () {
    item.classList.remove("unread");
    updateNotifBadge();
    closeNotifPopup();
    openReportModal(item.getAttribute("data-id"));
  });
}

function addNotification(reportId, message, dotClass) {
  const li = document.createElement("li");
  li.className = "notif-item unread";
  li.setAttribute("data-id", reportId);

  const dot = document.createElement("span");
  dot.className = "notif-dot " + (dotClass || "notif-info");

  const content = document.createElement("div");
  content.className = "notif-content";

  const p = document.createElement("p");
  p.textContent = message;

  const time = document.createElement("span");
  time.className = "notif-time";
  time.textContent = "Just now";

  content.appendChild(p);
  content.appendChild(time);
  li.appendChild(dot);
  li.appendChild(content);

  bindNotifItemClick(li);
  notifList.insertBefore(li, notifList.firstChild);
  updateNotifBadge();
}

notifList.querySelectorAll(".notif-item").forEach(bindNotifItemClick);

notifBtn.addEventListener("click", function (event) {
  event.stopPropagation();
  closeSidebar();
  const isOpen = notifPopup.classList.toggle("show");
  notifBtn.setAttribute("aria-expanded", isOpen);
});

markAllReadBtn.addEventListener("click", function () {
  notifList.querySelectorAll(".notif-item").forEach(function (item) {
    item.classList.remove("unread");
  });
  updateNotifBadge();
});

viewAllNotif.addEventListener("click", closeNotifPopup);

// Counter DOM elements
const pendingCountEl = document.getElementById("pendingCount");
const inProgressCountEl = document.getElementById("inProgressCount");
const resolvedCountEl = document.getElementById("resolvedCount");
const waitingCountEl = document.getElementById("waitingCount");
const acceptedCountEl = document.getElementById("acceptedCount");
const inRepairCountEl = document.getElementById("inRepairCount");
const completedCountEl = document.getElementById("completedCount");

function refreshCounters() {
  pendingCountEl.textContent = pendingCount;
  inProgressCountEl.textContent = inProgressCount;
  resolvedCountEl.textContent = resolvedCount;

  waitingCountEl.textContent = formatCount(waitingCount);
  acceptedCountEl.textContent = formatCount(acceptedCount);
  inRepairCountEl.textContent = formatCount(inRepairCount);
  completedCountEl.textContent = formatCount(completedCount);
}

// Unified Reports & Tasks Table rendering + filtering
const reportSearch = document.getElementById("reportSearch");
const deptFilter = document.getElementById("deptFilter");
const statusFilter = document.getElementById("statusFilter");
const reportsTableBody = document.getElementById("reportsTableBody");
const reportsEmptyState = document.getElementById("reportsEmptyState");

function renderReportsTable() {
  const query = reportSearch.value.trim().toLowerCase();
  const selectedDept = deptFilter.value;
  const selectedStatus = statusFilter.value;

  reportsTableBody.textContent = "";
  let visibleCount = 0;

  Object.keys(managedReports).forEach(function (key) {
    const item = managedReports[key];
    const matchesSearch =
      !query ||
      item.id.toLowerCase().includes(query) ||
      item.taskId.toLowerCase().includes(query) ||
      item.issue.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query);

    const matchesDept = selectedDept === "All" || item.department === selectedDept;
    const matchesStatus = selectedStatus === "All" || item.status === selectedStatus;

    if (!matchesSearch || !matchesDept || !matchesStatus) return;
    visibleCount += 1;

    const tr = document.createElement("tr");

    // Report / Task ID
    const tdId = document.createElement("td");
    const idStack = document.createElement("div");
    idStack.className = "id-stack";

    const idBtn = document.createElement("button");
    idBtn.type = "button";
    idBtn.className = "task-id-btn";
    idBtn.title = "View details & photo";
    idBtn.textContent = item.id;
    idBtn.addEventListener("click", function () {
      openReportModal(item.id);
    });

    const subId = document.createElement("span");
    subId.className = "sub-id";
    subId.textContent = item.taskId;

    idStack.appendChild(idBtn);
    idStack.appendChild(subId);
    tdId.appendChild(idStack);

    // Issue / Location
    const tdIssue = document.createElement("td");
    const issueTitle = document.createElement("span");
    issueTitle.className = "issue-title";
    issueTitle.textContent = item.issue;
    const issueLoc = document.createElement("span");
    issueLoc.className = "issue-location";
    issueLoc.textContent = item.location;
    tdIssue.appendChild(issueTitle);
    tdIssue.appendChild(issueLoc);

    // Department
    const tdDept = document.createElement("td");
    tdDept.className = "dept-cell";
    tdDept.textContent = item.department;

    // Priority
    const tdPriority = document.createElement("td");
    const priorityBadge = document.createElement("span");
    priorityBadge.className = "priority-badge " + getPriorityBadgeClass(item.priority);
    priorityBadge.textContent = item.priority;
    tdPriority.appendChild(priorityBadge);

    // Status
    const tdStatus = document.createElement("td");
    const statusBadge = document.createElement("span");
    statusBadge.className = "status-badge " + getStatusBadgeClass(item.status);
    statusBadge.textContent = item.status;
    tdStatus.appendChild(statusBadge);

    // Action
    const tdAction = document.createElement("td");
    const actionCfg = getActionConfig(item.status);
    const actionBtn = document.createElement("button");
    actionBtn.type = "button";
    actionBtn.className = actionCfg.className;
    actionBtn.textContent = actionCfg.label;
    actionBtn.addEventListener("click", function () {
      handleRowAction(item.id, actionCfg.action);
    });
    tdAction.appendChild(actionBtn);

    tr.appendChild(tdId);
    tr.appendChild(tdIssue);
    tr.appendChild(tdDept);
    tr.appendChild(tdPriority);
    tr.appendChild(tdStatus);
    tr.appendChild(tdAction);

    reportsTableBody.appendChild(tr);
  });

  reportsEmptyState.classList.toggle("show", visibleCount === 0);
}

reportSearch.addEventListener("input", renderReportsTable);
deptFilter.addEventListener("change", renderReportsTable);
statusFilter.addEventListener("change", renderReportsTable);

// Panel references
const taskUpdatePanel = document.getElementById("taskUpdatePanel");
const taskUpdateForm = document.getElementById("taskUpdateForm");
const taskSelect = document.getElementById("taskSelect");
const panelDeptSelect = document.getElementById("panelDeptSelect");
const panelPrioritySelect = document.getElementById("panelPrioritySelect");
const statusSelect = document.getElementById("statusSelect");
const taskNotes = document.getElementById("taskNotes");
const taskAttachment = document.getElementById("taskAttachment");
const attachmentName = document.getElementById("attachmentName");
const panelPhoto = document.getElementById("panelPhoto");
const panelPhotoPlaceholder = document.getElementById("panelPhotoPlaceholder");

function loadTaskIntoPanel(reportId) {
  const item = managedReports[reportId];
  if (!item) return;

  taskSelect.value = reportId;
  panelDeptSelect.value = item.department;
  panelPrioritySelect.value = item.priority;
  statusSelect.value = item.status;
  taskNotes.value = item.notes;
  taskAttachment.value = "";
  attachmentName.textContent = "No file chosen";
  setPhotoPreview(panelPhoto, panelPhotoPlaceholder, item.image, item.issue);
}

// Unified status, department, priority, notes & photo update logic
function applyReportUpdate(reportId, updates) {
  const item = managedReports[reportId];
  if (!item) return;

  const oldStatus = item.status;
  const newStatus = updates.status || oldStatus;
  const oldDept = item.department;
  const newDept = updates.department || oldDept;

  // Adjust both counter groups whenever status changes bucket
  if (oldStatus !== newStatus) {
    const oldSys = getSystemBucket(oldStatus);
    const newSys = getSystemBucket(newStatus);
    if (oldSys !== newSys) {
      if (oldSys === "pending") pendingCount = Math.max(0, pendingCount - 1);
      if (oldSys === "progress") inProgressCount = Math.max(0, inProgressCount - 1);
      if (oldSys === "resolved") resolvedCount = Math.max(0, resolvedCount - 1);

      if (newSys === "pending") pendingCount += 1;
      if (newSys === "progress") inProgressCount += 1;
      if (newSys === "resolved") resolvedCount += 1;
    }

    const oldQueue = getQueueBucket(oldStatus);
    const newQueue = getQueueBucket(newStatus);
    if (oldQueue !== newQueue) {
      if (oldQueue === "waiting") waitingCount = Math.max(0, waitingCount - 1);
      if (oldQueue === "accepted") acceptedCount = Math.max(0, acceptedCount - 1);
      if (oldQueue === "repair") inRepairCount = Math.max(0, inRepairCount - 1);
      if (oldQueue === "completed") completedCount = Math.max(0, completedCount - 1);

      if (newQueue === "waiting") waitingCount += 1;
      if (newQueue === "accepted") acceptedCount += 1;
      if (newQueue === "repair") inRepairCount += 1;
      if (newQueue === "completed") completedCount += 1;
    }

    refreshCounters();
  }

  item.status = newStatus;
  item.department = newDept;
  if (updates.priority) item.priority = updates.priority;
  if (typeof updates.notes === "string") item.notes = updates.notes;
  if (updates.image) item.image = updates.image;

  renderReportsTable();
  loadTaskIntoPanel(reportId);

  if (oldStatus !== newStatus || oldDept !== newDept) {
    const dotClass = newStatus === "Completed" ? "notif-success" : "notif-info";
    addNotification(
      reportId,
      reportId + " updated: " + newDept + " \u2022 " + newStatus + ".",
      dotClass
    );
  }
}

function focusUpdatePanel(el) {
  taskUpdatePanel.scrollIntoView({ behavior: "smooth", block: "start" });
  if (el) {
    setTimeout(function () {
      el.focus();
    }, 300);
  }
}

function handleRowAction(reportId, action) {
  if (action === "accept") {
    applyReportUpdate(reportId, { status: "Accepted" });
    alert(reportId + " accepted and moved to In Progress / Accepted.");
  } else if (action === "complete") {
    applyReportUpdate(reportId, { status: "Completed" });
    alert(reportId + " marked as Completed. Reporter notified.");
  } else if (action === "update") {
    loadTaskIntoPanel(reportId);
    focusUpdatePanel(statusSelect);
  } else if (action === "notes") {
    loadTaskIntoPanel(reportId);
    focusUpdatePanel(taskNotes);
  } else {
    openReportModal(reportId);
  }
}

function findReportByStatus(statusList) {
  const keys = Object.keys(managedReports);
  for (let i = 0; i < keys.length; i++) {
    if (statusList.includes(managedReports[keys[i]].status)) {
      return keys[i];
    }
  }
  return taskSelect.value;
}

// Top Maintenance Task Actions buttons
document.getElementById("btnAcceptTask").addEventListener("click", function () {
  const targetId = managedReports[taskSelect.value].status === "Assigned"
    ? taskSelect.value
    : findReportByStatus(["Assigned"]);
  loadTaskIntoPanel(targetId);
  statusSelect.value = "Accepted";
  focusUpdatePanel(statusSelect);
});

document.getElementById("btnUpdateStatus").addEventListener("click", function () {
  focusUpdatePanel(statusSelect);
});

document.getElementById("btnUploadNotes").addEventListener("click", function () {
  focusUpdatePanel(taskNotes);
});

document.getElementById("btnMarkCompleted").addEventListener("click", function () {
  const currentStatus = managedReports[taskSelect.value].status;
  const targetId = (currentStatus === "Repair Done" || currentStatus === "In Repair")
    ? taskSelect.value
    : findReportByStatus(["Repair Done", "In Repair"]);
  loadTaskIntoPanel(targetId);
  statusSelect.value = "Completed";
  focusUpdatePanel(statusSelect);
});

taskSelect.addEventListener("change", function () {
  loadTaskIntoPanel(taskSelect.value);
});

taskAttachment.addEventListener("change", function () {
  const file = taskAttachment.files[0];
  if (!file) {
    attachmentName.textContent = "No file chosen";
    return;
  }
  attachmentName.textContent = file.name;

  const reader = new FileReader();
  reader.onload = function (event) {
    setPhotoPreview(panelPhoto, panelPhotoPlaceholder, event.target.result, file.name);
  };
  reader.readAsDataURL(file);
});

taskUpdateForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const reportId = taskSelect.value;
  const payload = {
    department: panelDeptSelect.value,
    priority: panelPrioritySelect.value,
    status: statusSelect.value,
    notes: taskNotes.value.trim()
  };

  const file = taskAttachment.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      payload.image = e.target.result;
      applyReportUpdate(reportId, payload);
      alert("Saved updates and attached photo for " + reportId + ".");
    };
    reader.readAsDataURL(file);
  } else {
    applyReportUpdate(reportId, payload);
    alert("Saved updates for " + reportId + " (" + payload.department + " \u2022 " + payload.status + ").");
  }
});

// Report Details & Manage Modal
const reportModal = document.getElementById("reportModal");
const modalImage = document.getElementById("modalImage");
const photoPlaceholder = document.getElementById("photoPlaceholder");
const closeModalBtn = document.getElementById("closeModal");
const modalCloseBtn = document.getElementById("modalCloseBtn");
const saveReportModalBtn = document.getElementById("saveReportModalBtn");
const modalDeptSelect = document.getElementById("modalDeptSelect");
const modalPrioritySelect = document.getElementById("modalPrioritySelect");
const modalStatusSelect = document.getElementById("modalStatusSelect");

function openReportModal(reportId) {
  const item = managedReports[reportId];
  if (!item) return;

  currentReportId = reportId;
  document.getElementById("modalId").textContent = item.id;
  document.getElementById("modalTaskId").textContent = item.taskId;
  document.getElementById("modalIssue").textContent = item.issue;
  document.getElementById("modalCategory").textContent = item.category;
  document.getElementById("modalLocation").textContent = item.location;
  document.getElementById("modalReportedBy").textContent = item.reportedBy;
  document.getElementById("modalDate").textContent = item.date;
  document.getElementById("modalNotes").textContent = item.notes || "-";

  const statusBadge = document.getElementById("modalStatus");
  statusBadge.textContent = item.status;
  statusBadge.className = "status-badge " + getStatusBadgeClass(item.status);

  modalDeptSelect.value = item.department;
  modalPrioritySelect.value = item.priority;
  modalStatusSelect.value = item.status;

  setPhotoPreview(modalImage, photoPlaceholder, item.image, item.issue);
  reportModal.classList.add("show");
}

function closeReportModal() {
  reportModal.classList.remove("show");
  currentReportId = null;
}

saveReportModalBtn.addEventListener("click", function () {
  if (!currentReportId) return;
  const reportId = currentReportId;
  applyReportUpdate(reportId, {
    department: modalDeptSelect.value,
    priority: modalPrioritySelect.value,
    status: modalStatusSelect.value
  });
  alert("Updated " + reportId + " successfully.");
  closeReportModal();
});

document.getElementById("btnViewFullPhoto").addEventListener("click", function () {
  openReportModal(taskSelect.value);
});

closeModalBtn.addEventListener("click", closeReportModal);
modalCloseBtn.addEventListener("click", closeReportModal);

reportModal.addEventListener("click", function (event) {
  if (event.target === reportModal) {
    closeReportModal();
  }
});

// Manage Users section & modal
const userSearch = document.getElementById("userSearch");
const userRoleFilter = document.getElementById("userRoleFilter");
const usersTableBody = document.getElementById("usersTableBody");
const usersEmptyState = document.getElementById("usersEmptyState");
const btnAddUser = document.getElementById("btnAddUser");
const userModal = document.getElementById("userModal");
const userModalTitle = document.getElementById("userModalTitle");
const closeUserModalBtn = document.getElementById("closeUserModal");
const cancelUserModalBtn = document.getElementById("cancelUserModal");
const userForm = document.getElementById("userForm");
const userNameInput = document.getElementById("userNameInput");
const userCodeInput = document.getElementById("userCodeInput");
const userRoleInput = document.getElementById("userRoleInput");
const userStatusInput = document.getElementById("userStatusInput");
const userFormError = document.getElementById("userFormError");

function renderUsersTable() {
  const query = userSearch.value.trim().toLowerCase();
  const roleFilter = userRoleFilter.value;

  usersTableBody.textContent = "";
  let visibleCount = 0;

  usersData.forEach(function (user) {
    const matchesSearch =
      !query ||
      user.name.toLowerCase().includes(query) ||
      user.code.toLowerCase().includes(query);
    const matchesRole = roleFilter === "All" || user.role === roleFilter;

    if (!matchesSearch || !matchesRole) return;
    visibleCount += 1;

    const tr = document.createElement("tr");

    const tdName = document.createElement("td");
    tdName.className = "user-name-cell";
    tdName.textContent = user.name;

    const tdCode = document.createElement("td");
    tdCode.className = "user-code-cell";
    tdCode.textContent = user.code;

    const tdRole = document.createElement("td");
    tdRole.textContent = user.role;

    const tdStatus = document.createElement("td");
    const statusBadge = document.createElement("span");
    statusBadge.className = "status-badge " + (user.status === "Active" ? "status-active" : "status-inactive");
    statusBadge.textContent = user.status;
    tdStatus.appendChild(statusBadge);

    const tdActions = document.createElement("td");
    const actionGroup = document.createElement("div");
    actionGroup.className = "row-actions-group";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "row-action-btn action-soft-btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", function () {
      openUserModal(user.id);
    });

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = user.status === "Active"
      ? "row-action-btn action-danger-btn"
      : "row-action-btn action-success-btn";
    toggleBtn.textContent = user.status === "Active" ? "Deactivate" : "Activate";
    toggleBtn.addEventListener("click", function () {
      user.status = user.status === "Active" ? "Inactive" : "Active";
      renderUsersTable();
    });

    actionGroup.appendChild(editBtn);
    actionGroup.appendChild(toggleBtn);
    tdActions.appendChild(actionGroup);

    tr.appendChild(tdName);
    tr.appendChild(tdCode);
    tr.appendChild(tdRole);
    tr.appendChild(tdStatus);
    tr.appendChild(tdActions);

    usersTableBody.appendChild(tr);
  });

  usersEmptyState.classList.toggle("show", visibleCount === 0);
}

function openUserModal(userId) {
  userFormError.textContent = "";
  userFormError.classList.remove("show");

  if (userId) {
    const user = usersData.find(function (u) {
      return u.id === userId;
    });
    if (!user) return;
    editingUserId = userId;
    userModalTitle.textContent = "Edit User";
    userNameInput.value = user.name;
    userCodeInput.value = user.code;
    userRoleInput.value = user.role;
    userStatusInput.value = user.status;
  } else {
    editingUserId = null;
    userModalTitle.textContent = "Add New User";
    userNameInput.value = "";
    userCodeInput.value = "";
    userRoleInput.value = "Student";
    userStatusInput.value = "Active";
  }

  userModal.classList.add("show");
  setTimeout(function () {
    userNameInput.focus();
  }, 50);
}

function closeUserModal() {
  userModal.classList.remove("show");
  editingUserId = null;
}

btnAddUser.addEventListener("click", function () {
  openUserModal(null);
});
closeUserModalBtn.addEventListener("click", closeUserModal);
cancelUserModalBtn.addEventListener("click", closeUserModal);

userModal.addEventListener("click", function (event) {
  if (event.target === userModal) {
    closeUserModal();
  }
});

userForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const name = userNameInput.value.trim();
  const code = userCodeInput.value.trim();
  const role = userRoleInput.value;
  const status = userStatusInput.value;

  if (!name || !code) {
    userFormError.textContent = "Please fill in both Full Name and User / Student ID.";
    userFormError.classList.add("show");
    return;
  }

  if (editingUserId) {
    const user = usersData.find(function (u) {
      return u.id === editingUserId;
    });
    if (user) {
      user.name = name;
      user.code = code;
      user.role = role;
      user.status = status;
    }
  } else {
    const nextNum = String(usersData.length + 1).padStart(2, "0");
    usersData.push({
      id: "USR-" + nextNum,
      name: name,
      code: code,
      role: role,
      status: status
    });
  }

  renderUsersTable();
  closeUserModal();
});

userSearch.addEventListener("input", renderUsersTable);
userRoleFilter.addEventListener("change", renderUsersTable);

// Close pop-ups/modals on outside click or Escape key
document.addEventListener("click", function (event) {
  if (!notifPopup.contains(event.target) && !notifBtn.contains(event.target)) {
    closeNotifPopup();
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeNotifPopup();
    closeReportModal();
    closeUserModal();
  }
});

// Initialize everything on page load
renderTrendChart();
renderReportsTable();
renderUsersTable();
loadTaskIntoPanel("RPT-001");
refreshCounters();
updateNotifBadge();