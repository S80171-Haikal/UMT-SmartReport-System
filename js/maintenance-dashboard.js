// Sample assigned maintenance tasks (edit image filenames to match your img/ folder)
const maintenanceTasks = {
  "TSK-301": {
    id: "TSK-301",
    issue: "Repair classroom chair",
    location: "Block B, Lecture Room 204",
    reportedBy: "Muhammad Haikal (Student)",
    priority: "Medium",
    priorityClass: "priority-medium",
    status: "Assigned",
    image: "img/tsk-301.jpg",
    notes: "Backrest screw came loose. Replacement bolt required."
  },
  "TSK-302": {
    id: "TSK-302",
    issue: "Inspect electrical fault",
    location: "Block D, Computer Lab 2",
    reportedBy: "Dr. Siti Aminah (Lecturer)",
    priority: "High",
    priorityClass: "priority-high",
    status: "Accepted",
    image: "img/tsk-302.jpg",
    notes: "Wall socket near row 3 tripped the circuit breaker twice."
  },
  "TSK-303": {
    id: "TSK-303",
    issue: "Leaking washroom tap",
    location: "Block A, Ground Floor Washroom",
    reportedBy: "Encik Ahmad Razak (Staff)",
    priority: "Medium",
    priorityClass: "priority-medium",
    status: "In Repair",
    image: "img/tsk-303.jpg",
    notes: "Valve dismantled. Waiting for spare rubber washer."
  },
  "TSK-304": {
    id: "TSK-304",
    issue: "Projector not working",
    location: "Block C, Lecture Hall 1",
    reportedBy: "Dr. Siti Aminah (Lecturer)",
    priority: "Low",
    priorityClass: "priority-low",
    status: "Repair Done",
    image: "img/tsk-304.jpg",
    notes: "Replaced HDMI cable and tested display output. Working normally."
  }
};

// Starting summary counts (matching wireframe stat cards)
let acceptedCount = 5;
let inRepairCount = 4;
let completedCount = 3;

function formatCount(num) {
  return String(num).padStart(2, "0");
}

function getStatusBucket(status) {
  if (status === "Accepted") return "accepted";
  if (status === "In Repair" || status === "Repair Done") return "repair";
  if (status === "Completed") return "completed";
  return null; // "Assigned" (not yet accepted)
}

function getStatusBadgeClass(status) {
  if (status === "Accepted") return "status-accepted";
  if (status === "In Repair") return "status-repair";
  if (status === "Repair Done") return "status-done";
  if (status === "Completed") return "status-completed";
  return "status-assigned";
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

// Panel & stat card references
const acceptedCountEl = document.getElementById("acceptedCount");
const inRepairCountEl = document.getElementById("inRepairCount");
const completedCountEl = document.getElementById("completedCount");

const taskUpdatePanel = document.getElementById("taskUpdatePanel");
const taskUpdateForm = document.getElementById("taskUpdateForm");
const taskSelect = document.getElementById("taskSelect");
const statusSelect = document.getElementById("statusSelect");
const taskNotes = document.getElementById("taskNotes");
const taskAttachment = document.getElementById("taskAttachment");
const attachmentName = document.getElementById("attachmentName");
const panelPhoto = document.getElementById("panelPhoto");
const panelPhotoPlaceholder = document.getElementById("panelPhotoPlaceholder");

// Sync panel fields and photo preview with selected task
function loadTaskIntoPanel(taskId) {
  const task = maintenanceTasks[taskId];
  if (!task) return;

  taskSelect.value = taskId;
  statusSelect.value = task.status;
  taskNotes.value = task.notes;
  taskAttachment.value = "";
  attachmentName.textContent = "No file chosen";
  setPhotoPreview(panelPhoto, panelPhotoPlaceholder, task.image, task.issue);
}

// Update task status, counters, and table row together
function applyTaskUpdate(taskId, newStatus, newNotes, newImage) {
  const task = maintenanceTasks[taskId];
  if (!task) return;

  const oldBucket = getStatusBucket(task.status);
  const newBucket = getStatusBucket(newStatus);

  if (oldBucket !== newBucket) {
    if (oldBucket === "accepted") acceptedCount = Math.max(0, acceptedCount - 1);
    if (oldBucket === "repair") inRepairCount = Math.max(0, inRepairCount - 1);
    if (oldBucket === "completed") completedCount = Math.max(0, completedCount - 1);

    if (newBucket === "accepted") acceptedCount += 1;
    if (newBucket === "repair") inRepairCount += 1;
    if (newBucket === "completed") completedCount += 1;

    acceptedCountEl.textContent = formatCount(acceptedCount);
    inRepairCountEl.textContent = formatCount(inRepairCount);
    completedCountEl.textContent = formatCount(completedCount);
  }

  task.status = newStatus;
  if (typeof newNotes === "string") {
    task.notes = newNotes;
  }
  if (newImage) {
    task.image = newImage;
  }

  // Update table row badge and action button
  const row = document.querySelector('tr[data-id="' + taskId + '"]');
  if (row) {
    const statusBadge = row.querySelector(".status-badge");
    statusBadge.textContent = newStatus;
    statusBadge.className = "status-badge " + getStatusBadgeClass(newStatus);

    const actionBtn = row.querySelector(".row-action-btn");
    const cfg = getActionConfig(newStatus);
    actionBtn.textContent = cfg.label;
    actionBtn.setAttribute("data-action", cfg.action);
    actionBtn.className = cfg.className;
  }

  loadTaskIntoPanel(taskId);
}

// When user changes task in the dropdown
taskSelect.addEventListener("change", function () {
  loadTaskIntoPanel(taskSelect.value);
});

// Live preview when attaching a photo in the Task Update Panel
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

// Save Update button handler
taskUpdateForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const taskId = taskSelect.value;
  const newStatus = statusSelect.value;
  const notesText = taskNotes.value.trim();
  const file = taskAttachment.files[0];

  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      applyTaskUpdate(taskId, newStatus, notesText, e.target.result);
      alert("Task " + taskId + " updated to " + newStatus + " with attached photo.");
    };
    reader.readAsDataURL(file);
  } else {
    applyTaskUpdate(taskId, newStatus, notesText);
    alert("Task " + taskId + " updated to " + newStatus + ".");
  }
});

// Helper to find the first task with specific statuses
function findTaskByStatus(statusList) {
  const keys = Object.keys(maintenanceTasks);
  for (let i = 0; i < keys.length; i++) {
    if (statusList.includes(maintenanceTasks[keys[i]].status)) {
      return keys[i];
    }
  }
  return taskSelect.value;
}

function focusUpdatePanel(elementToFocus) {
  taskUpdatePanel.scrollIntoView({ behavior: "smooth", block: "start" });
  if (elementToFocus) {
    setTimeout(function () {
      elementToFocus.focus();
    }, 300);
  }
}

// Top Maintenance Task Actions buttons
document.getElementById("btnAcceptTask").addEventListener("click", function () {
  const targetId = maintenanceTasks[taskSelect.value].status === "Assigned"
    ? taskSelect.value
    : findTaskByStatus(["Assigned"]);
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
  const currentStatus = maintenanceTasks[taskSelect.value].status;
  const targetId = (currentStatus === "Repair Done" || currentStatus === "In Repair")
    ? taskSelect.value
    : findTaskByStatus(["Repair Done", "In Repair"]);
  loadTaskIntoPanel(targetId);
  statusSelect.value = "Completed";
  focusUpdatePanel(statusSelect);
});

// Table row action buttons
document.querySelectorAll(".row-action-btn").forEach(function (button) {
  button.addEventListener("click", function () {
    const taskId = button.getAttribute("data-id");
    const action = button.getAttribute("data-action");

    if (action === "accept") {
      applyTaskUpdate(taskId, "Accepted");
      alert("Task " + taskId + " has been accepted.");
    } else if (action === "complete") {
      applyTaskUpdate(taskId, "Completed");
      alert("Task " + taskId + " has been marked as Completed.");
    } else if (action === "update") {
      loadTaskIntoPanel(taskId);
      focusUpdatePanel(statusSelect);
    } else if (action === "notes") {
      loadTaskIntoPanel(taskId);
      focusUpdatePanel(taskNotes);
    } else {
      openTaskModal(taskId);
    }
  });
});

// Task Details & Issue Photo Modal
const taskModal = document.getElementById("taskModal");
const modalImage = document.getElementById("modalImage");
const photoPlaceholder = document.getElementById("photoPlaceholder");
const closeModalBtn = document.getElementById("closeModal");
const modalCloseBtn = document.getElementById("modalCloseBtn");

function openTaskModal(taskId) {
  const task = maintenanceTasks[taskId];
  if (!task) return;

  document.getElementById("modalId").textContent = task.id;
  document.getElementById("modalIssue").textContent = task.issue;
  document.getElementById("modalLocation").textContent = task.location;
  document.getElementById("modalReportedBy").textContent = task.reportedBy;
  document.getElementById("modalNotes").textContent = task.notes || "-";

  const priorityBadge = document.getElementById("modalPriority");
  priorityBadge.textContent = task.priority;
  priorityBadge.className = "priority-badge " + task.priorityClass;

  const statusBadge = document.getElementById("modalStatus");
  statusBadge.textContent = task.status;
  statusBadge.className = "status-badge " + getStatusBadgeClass(task.status);

  setPhotoPreview(modalImage, photoPlaceholder, task.image, task.issue);
  taskModal.classList.add("show");
}

function closeTaskModal() {
  taskModal.classList.remove("show");
}

// Open modal by clicking any Task ID or the panel's "View Full Details" button
document.querySelectorAll(".task-id-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    openTaskModal(btn.getAttribute("data-id"));
  });
});

document.getElementById("btnViewFullPhoto").addEventListener("click", function () {
  openTaskModal(taskSelect.value);
});

closeModalBtn.addEventListener("click", closeTaskModal);
modalCloseBtn.addEventListener("click", closeTaskModal);

taskModal.addEventListener("click", function (event) {
  if (event.target === taskModal) {
    closeTaskModal();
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
    openTaskModal(item.getAttribute("data-id"));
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
    closeTaskModal();
  }
});

// Initialize panel and badge on load
loadTaskIntoPanel("TSK-301");
updateNotifBadge();