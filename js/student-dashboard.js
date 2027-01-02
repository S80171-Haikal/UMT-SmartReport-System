// Active user profile (supports Student, Lecturer, or Staff)
const userProfile = {
  name: "Muhammad Haikal",
  id: "S80171",
  role: "Student",
  department: "Faculty of Computer Science & Mathematics",
  email: "s80171@umt.edu.my",
  phone: "012-0000000"
};

// User's submitted issues (edit image filenames to match your img/ folder)
const myIssues = [
  {
    id: "RPT-001",
    issue: "Broken classroom chair",
    category: "Facilities",
    location: "Block B, Lecture Room 204",
    unit: "Maintenance (PPH)",
    priority: "Medium",
    date: "12 Nov 2026",
    status: "In Progress",
    stage: 3,
    image: "img/rpt-001.jpg",
    description: "Backrest screw came loose on the third-row chair near the window.",
    updateNote: "Maintenance team has accepted the task and is replacing the bolt."
  },
  {
    id: "RPT-002",
    issue: "Wi-Fi connection issue",
    category: "Internet & IT",
    location: "Library Level 2",
    unit: "ICT / Technical (PED)",
    priority: "High",
    date: "10 Nov 2026",
    status: "Pending",
    stage: 2,
    image: "img/rpt-002.jpg",
    description: "Unable to connect to campus Wi-Fi near the quiet reading area.",
    updateNote: "Assigned to ICT / Technical (PED). Waiting for access point inspection."
  },
  {
    id: "RPT-003",
    issue: "Leaking washroom tap",
    category: "Facilities",
    location: "Block A, Ground Floor Washroom",
    unit: "Maintenance (PPH)",
    priority: "Medium",
    date: "08 Nov 2026",
    status: "Resolved",
    stage: 4,
    image: "img/rpt-003.jpg",
    description: "Right-side sink tap continuously drips even when turned off tightly.",
    updateNote: "Pipe washer replaced and tested. Issue resolved."
  },
  {
    id: "RPT-004",
    issue: "Projector not working",
    category: "Internet & IT",
    location: "Block C, Lecture Hall 1",
    unit: "ICT / Technical (PED)",
    priority: "Low",
    date: "06 Nov 2026",
    status: "In Progress",
    stage: 3,
    image: "img/rpt-101.jpg",
    description: "HDMI input flickers and loses signal during lectures.",
    updateNote: "Technician is testing a replacement HDMI cable."
  }
];

let nextIssueNumber = 5;

function formatCount(num) {
  return String(num).padStart(2, "0");
}

function getStatusBadgeClass(status) {
  if (status === "Resolved") return "status-resolved";
  if (status === "In Progress") return "status-progress";
  return "status-pending";
}

function getPriorityBadgeClass(priority) {
  if (priority === "High") return "priority-high";
  if (priority === "Low") return "priority-low";
  return "priority-medium";
}

function getAssignedUnit(category) {
  if (category === "Internet & IT") return "ICT / Technical (PED)";
  if (category === "Electrical") return "Electrical Unit";
  if (category === "Cleanliness") return "Cleanliness Unit";
  return "Maintenance (PPH)";
}

function getInitials(fullName) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
}

// Reusable photo preview helper with placeholder fallback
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

function showInlineMessage(el, text, type) {
  el.textContent = text;
  el.className = "inline-msg show " + type;
}

function hideInlineMessage(el) {
  el.textContent = "";
  el.className = "inline-msg";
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
    if (link.id !== "navSubmitIssue" && link.getAttribute("href") !== "feedback.html") {
      navLinks.forEach(function (item) {
        item.classList.remove("active");
      });
      link.classList.add("active");
    }
    closeSidebar();
  });
});

// Log out button confirmation
document.getElementById("logoutBtn").addEventListener("click", function () {
  if (confirm("Are you sure you want to log out?")) {
    alert("You have been logged out.");
  }
});

// Summary stat card updater (always matches myIssues array)
function refreshStats() {
  const total = myIssues.length;
  const pending = myIssues.filter(function (i) { return i.status === "Pending"; }).length;
  const progress = myIssues.filter(function (i) { return i.status === "In Progress"; }).length;
  const resolved = myIssues.filter(function (i) { return i.status === "Resolved"; }).length;

  document.getElementById("totalCount").textContent = formatCount(total);
  document.getElementById("pendingCount").textContent = formatCount(pending);
  document.getElementById("inProgressCount").textContent = formatCount(progress);
  document.getElementById("resolvedCount").textContent = formatCount(resolved);
}

// Track My Issues table rendering + search/filter
const issueSearch = document.getElementById("issueSearch");
const statusFilter = document.getElementById("statusFilter");
const issuesTableBody = document.getElementById("issuesTableBody");
const issuesEmptyState = document.getElementById("issuesEmptyState");

function renderIssuesTable() {
  const query = issueSearch.value.trim().toLowerCase();
  const selectedStatus = statusFilter.value;

  issuesTableBody.textContent = "";
  let visibleCount = 0;

  myIssues.forEach(function (item) {
    const matchesSearch =
      !query ||
      item.id.toLowerCase().includes(query) ||
      item.issue.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);

    const matchesStatus = selectedStatus === "All" || item.status === selectedStatus;
    if (!matchesSearch || !matchesStatus) return;

    visibleCount += 1;
    const tr = document.createElement("tr");

    // Issue ID
    const tdId = document.createElement("td");
    const idBtn = document.createElement("button");
    idBtn.type = "button";
    idBtn.className = "issue-id-btn";
    idBtn.textContent = item.id;
    idBtn.title = "Track issue & view photo";
    idBtn.addEventListener("click", function () {
      openTrackModal(item.id);
    });
    tdId.appendChild(idBtn);

    // Issue / Location
    const tdIssue = document.createElement("td");
    const titleSpan = document.createElement("span");
    titleSpan.className = "issue-title";
    titleSpan.textContent = item.issue;
    const locSpan = document.createElement("span");
    locSpan.className = "issue-location";
    locSpan.textContent = item.location;
    tdIssue.appendChild(titleSpan);
    tdIssue.appendChild(locSpan);

    // Category
    const tdCategory = document.createElement("td");
    tdCategory.textContent = item.category;

    // Assigned Unit
    const tdUnit = document.createElement("td");
    tdUnit.textContent = item.unit;

    // Date
    const tdDate = document.createElement("td");
    tdDate.textContent = item.date;

    // Status
    const tdStatus = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "status-badge " + getStatusBadgeClass(item.status);
    badge.textContent = item.status;
    tdStatus.appendChild(badge);

    // Action
    const tdAction = document.createElement("td");
    const trackBtn = document.createElement("button");
    trackBtn.type = "button";
    trackBtn.className = "view-btn";
    trackBtn.textContent = "Track";
    trackBtn.addEventListener("click", function () {
      openTrackModal(item.id);
    });
    tdAction.appendChild(trackBtn);

    tr.appendChild(tdId);
    tr.appendChild(tdIssue);
    tr.appendChild(tdCategory);
    tr.appendChild(tdUnit);
    tr.appendChild(tdDate);
    tr.appendChild(tdStatus);
    tr.appendChild(tdAction);

    issuesTableBody.appendChild(tr);
  });

  issuesEmptyState.classList.toggle("show", visibleCount === 0);
}

issueSearch.addEventListener("input", renderIssuesTable);
statusFilter.addEventListener("change", renderIssuesTable);

// Quick scroll to Track Issues
document.getElementById("btnTrackIssues").addEventListener("click", function () {
  document.getElementById("trackIssuesSection").scrollIntoView({ behavior: "smooth", block: "start" });
});

// Notification bell pop-up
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

function bindNotifClick(item) {
  item.addEventListener("click", function () {
    item.classList.remove("unread");
    updateNotifBadge();
    closeNotifPopup();
    openTrackModal(item.getAttribute("data-id"));
  });
}

function addNotification(issueId, message, dotClass) {
  const li = document.createElement("li");
  li.className = "notif-item unread";
  li.setAttribute("data-id", issueId);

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

  bindNotifClick(li);
  notifList.insertBefore(li, notifList.firstChild);
  updateNotifBadge();
}

notifList.querySelectorAll(".notif-item").forEach(bindNotifClick);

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

// Track Issue Modal & 4-step progress tracker
const trackModal = document.getElementById("trackModal");
const modalImage = document.getElementById("modalImage");
const photoPlaceholder = document.getElementById("photoPlaceholder");
const trackerLineFill = document.getElementById("trackerLineFill");
const trackerSteps = document.querySelectorAll(".tracker-step");
const modalFeedbackLink = document.getElementById("modalFeedbackLink");

function updateProgressTracker(stage) {
  const fillPercent = Math.max(0, Math.min(3, stage - 1)) * 33.3333;
  trackerLineFill.style.width = fillPercent + "%";

  trackerSteps.forEach(function (step) {
    const stepNum = Number(step.getAttribute("data-step"));
    step.classList.remove("completed", "current");
    if (stepNum < stage || stage === 4) {
      step.classList.add("completed");
    } else if (stepNum === stage) {
      step.classList.add("current");
    }
  });
}

function openTrackModal(issueId) {
  const item = myIssues.find(function (entry) {
    return entry.id === issueId;
  });
  if (!item) return;

  document.getElementById("modalId").textContent = item.id;
  document.getElementById("modalIssue").textContent = item.issue;
  document.getElementById("modalCategory").textContent = item.category;
  document.getElementById("modalLocation").textContent = item.location;
  document.getElementById("modalUnit").textContent = item.unit;
  document.getElementById("modalDate").textContent = item.date;
  document.getElementById("modalDesc").textContent = item.description;
  document.getElementById("modalUpdateNote").textContent = item.updateNote;

  const priorityBadge = document.getElementById("modalPriority");
  priorityBadge.textContent = item.priority;
  priorityBadge.className = "priority-badge " + getPriorityBadgeClass(item.priority);

  const statusBadge = document.getElementById("modalStatus");
  statusBadge.textContent = item.status;
  statusBadge.className = "status-badge " + getStatusBadgeClass(item.status);

  updateProgressTracker(item.stage);
  setPhotoPreview(modalImage, photoPlaceholder, item.image, item.issue);
  modalFeedbackLink.style.display = item.status === "Resolved" ? "inline-flex" : "none";

  trackModal.classList.add("show");
}

function closeTrackModal() {
  trackModal.classList.remove("show");
}

document.getElementById("closeTrackModal").addEventListener("click", closeTrackModal);
document.getElementById("trackModalCloseBtn").addEventListener("click", closeTrackModal);
trackModal.addEventListener("click", function (event) {
  if (event.target === trackModal) {
    closeTrackModal();
  }
});

// Submit New Issue Modal
const submitModal = document.getElementById("submitModal");
const submitIssueForm = document.getElementById("submitIssueForm");
const issueTitleInput = document.getElementById("issueTitle");
const issueCategoryInput = document.getElementById("issueCategory");
const issuePriorityInput = document.getElementById("issuePriority");
const issueLocationInput = document.getElementById("issueLocation");
const issueDescInput = document.getElementById("issueDescription");
const issuePhotoInput = document.getElementById("issuePhotoInput");
const issuePhotoName = document.getElementById("issuePhotoName");
const submitPhotoPreview = document.getElementById("submitPhotoPreview");
const submitPhotoPlaceholder = document.getElementById("submitPhotoPlaceholder");
const submitFormError = document.getElementById("submitFormError");

let uploadedPhotoDataUrl = "";

function resetSubmitForm() {
  submitIssueForm.reset();
  uploadedPhotoDataUrl = "";
  issuePhotoName.textContent = "No file chosen";
  hideInlineMessage(submitFormError);
  setPhotoPreview(submitPhotoPreview, submitPhotoPlaceholder, "", "");
}

function openSubmitModal() {
  closeNotifPopup();
  resetSubmitForm();
  submitModal.classList.add("show");
  setTimeout(function () {
    issueTitleInput.focus();
  }, 50);
}

function closeSubmitModal() {
  submitModal.classList.remove("show");
}

document.getElementById("btnSubmitIssue").addEventListener("click", openSubmitModal);
document.getElementById("navSubmitIssue").addEventListener("click", openSubmitModal);
document.getElementById("closeSubmitModal").addEventListener("click", closeSubmitModal);
document.getElementById("cancelSubmitBtn").addEventListener("click", closeSubmitModal);

submitModal.addEventListener("click", function (event) {
  if (event.target === submitModal) {
    closeSubmitModal();
  }
});

issuePhotoInput.addEventListener("change", function () {
  const file = issuePhotoInput.files[0];
  if (!file) {
    uploadedPhotoDataUrl = "";
    issuePhotoName.textContent = "No file chosen";
    setPhotoPreview(submitPhotoPreview, submitPhotoPlaceholder, "", "");
    return;
  }

  issuePhotoName.textContent = file.name;
  const reader = new FileReader();
  reader.onload = function (event) {
    uploadedPhotoDataUrl = event.target.result;
    setPhotoPreview(submitPhotoPreview, submitPhotoPlaceholder, uploadedPhotoDataUrl, file.name);
  };
  reader.readAsDataURL(file);
});

submitIssueForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const title = issueTitleInput.value.trim();
  const category = issueCategoryInput.value;
  const priority = issuePriorityInput.value;
  const location = issueLocationInput.value.trim();
  const description = issueDescInput.value.trim();

  if (!title || !location || !description) {
    showInlineMessage(submitFormError, "Please fill in Issue Title, Location, and Description.", "error");
    return;
  }

  const newId = "RPT-" + String(nextIssueNumber).padStart(3, "0");
  nextIssueNumber += 1;

  const formattedDate = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

  const assignedUnit = getAssignedUnit(category);

  myIssues.unshift({
    id: newId,
    issue: title,
    category: category,
    location: location,
    unit: assignedUnit,
    priority: priority,
    date: formattedDate,
    status: "Pending",
    stage: 1,
    image: uploadedPhotoDataUrl,
    description: description,
    updateNote: "Issue submitted successfully. Awaiting review by " + assignedUnit + "."
  });

  issueSearch.value = "";
  statusFilter.value = "All";
  refreshStats();
  renderIssuesTable();
  addNotification(newId, newId + " submitted and routed to " + assignedUnit + ".", "notif-warning");

  closeSubmitModal();
  alert("Issue " + newId + " submitted successfully!");
});

// Manage Profile & Change Password
const profileForm = document.getElementById("profileForm");
const profileNameInput = document.getElementById("profileName");
const profileIdInput = document.getElementById("profileId");
const profileRoleInput = document.getElementById("profileRole");
const profileDeptInput = document.getElementById("profileDept");
const profileEmailInput = document.getElementById("profileEmail");
const profilePhoneInput = document.getElementById("profilePhone");
const profileMsg = document.getElementById("profileMsg");

function syncProfileUI() {
  document.getElementById("headerUserName").textContent = userProfile.name;
  document.getElementById("welcomeUserName").textContent = userProfile.name;
  document.getElementById("welcomeUserId").textContent = userProfile.id;
  document.getElementById("welcomeRoleBadge").textContent = userProfile.role;

  document.getElementById("profileAvatar").textContent = getInitials(userProfile.name);
  document.getElementById("profileCardName").textContent = userProfile.name;
  document.getElementById("profileCardRole").textContent = userProfile.role;
  document.getElementById("profileCardId").textContent = userProfile.id;

  profileNameInput.value = userProfile.name;
  profileIdInput.value = userProfile.id;
  profileRoleInput.value = userProfile.role;
  profileDeptInput.value = userProfile.department;
  profileEmailInput.value = userProfile.email;
  profilePhoneInput.value = userProfile.phone;
}

profileForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const name = profileNameInput.value.trim();
  const id = profileIdInput.value.trim();
  const dept = profileDeptInput.value.trim();
  const email = profileEmailInput.value.trim();
  const phone = profilePhoneInput.value.trim();

  if (!name || !id || !dept || !email || !phone) {
    showInlineMessage(profileMsg, "Please fill in all profile fields.", "error");
    return;
  }

  userProfile.name = name;
  userProfile.id = id;
  userProfile.role = profileRoleInput.value;
  userProfile.department = dept;
  userProfile.email = email;
  userProfile.phone = phone;

  syncProfileUI();
  showInlineMessage(profileMsg, "Profile updated successfully.", "success");
});

const passwordForm = document.getElementById("passwordForm");
const passwordMsg = document.getElementById("passwordMsg");

passwordForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const currentPw = document.getElementById("currentPassword").value.trim();
  const newPw = document.getElementById("newPassword").value.trim();
  const confirmPw = document.getElementById("confirmPassword").value.trim();

  if (!currentPw || !newPw || !confirmPw) {
    showInlineMessage(passwordMsg, "Please complete all password fields.", "error");
    return;
  }
  if (newPw.length < 6) {
    showInlineMessage(passwordMsg, "New password must be at least 6 characters.", "error");
    return;
  }
  if (newPw !== confirmPw) {
    showInlineMessage(passwordMsg, "New passwords do not match.", "error");
    return;
  }

  passwordForm.reset();
  showInlineMessage(passwordMsg, "Password updated successfully.", "success");
});

// Close pop-ups/modals on outside click or Escape key
document.addEventListener("click", function (event) {
  if (!notifPopup.contains(event.target) && !notifBtn.contains(event.target)) {
    closeNotifPopup();
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeNotifPopup();
    closeSubmitModal();
    closeTrackModal();
  }
});

// Initialize dashboard on load
syncProfileUI();
refreshStats();
renderIssuesTable();
updateNotifBadge();