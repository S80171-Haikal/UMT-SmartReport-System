/* Sample Report Data */
var sampleReports =
[
    { id: "RPT-001", title: "Broken chair", fullTitle: "Broken classroom chair", category: "Facilities", status: "In Progress", dates: ["12 Nov", "13 Nov", "14 Nov"], remarks: "Technician assigned." },
    { id: "RPT-002", title: "Wi-Fi connection issue", category: "ICT", status: "Pending", dates: ["10 Nov"], remarks: "Waiting for review." },
    { id: "RPT-003", title: "Leaking washroom tap", category: "Facilities", status: "Resolved", dates: ["08 Nov", "08 Nov", "09 Nov", "10 Nov"], remarks: "Tap replaced." },
    { id: "RPT-004", title: "Light not working", category: "Electrical", status: "Pending", dates: ["07 Nov"], remarks: "Waiting for review." }
];

/* Sample Staff Report Data */
var staffReports =
[
    { id: "RPT-201", title: "Office air-conditioning", category: "Facilities", status: "Pending", dates: ["12 Nov"], remarks: "Waiting for review." },
    { id: "RPT-202", title: "Printer not working", category: "ICT", status: "In Progress", dates: ["10 Nov", "10 Nov", "11 Nov"], remarks: "ICT team is checking the printer." },
    { id: "RPT-203", title: "Lighting issue", category: "Electrical", status: "Resolved", dates: ["09 Nov", "09 Nov", "10 Nov", "11 Nov"], remarks: "Light replaced." }
];

/* Get reports from local storage based on the user's role */
function getReports()
{
    var saved = localStorage.getItem("reports-" + role);

    if (saved) return JSON.parse(saved);
    if (role === "staff") return staffReports;
    if (role === "lecturer") return [];
    return sampleReports;
}

/* Return the CSS class based on the report status */
function badgeClass(status)
{
    if (status === "Resolved") return "completed";
    if (status === "In Progress") return "progress";
    return "pending";
}

/* Submit Report Page */
var reportForm = document.getElementById("reportForm");

if (reportForm)
{
    var images = document.getElementById("images");
    var upload = document.querySelector(".upload");

    /* Validate uploaded image files and display their names */
    images.addEventListener("change", function ()
    {
        var names = [];

        for (var i = 0; i < images.files.length; i++)
        {
            if (!/\.(jpg|jpeg|png)$/i.test(images.files[i].name))
            {
                alert("Only JPG or PNG images are allowed.");
                images.value = "";
                names = [];
                break;
            }

            names.push(images.files[i].name);
        }

        upload.textContent = names.length ? names.join(", ") : "Upload / Browse";
    });

    /* Save the new report and redirect to the report status page */
    reportForm.addEventListener("submit", function (event)
    {
        event.preventDefault();

        var reports = getReports();
        var firstNumber = { student: 1, lecturer: 101, staff: 201 };
        var id = "RPT-" + String(firstNumber[role] + reports.length).padStart(3, "0");
        var today = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short" });

        reports.push(
        {
            id: id,
            title: document.getElementById("title").value,
            category: document.getElementById("category").value,
            location: document.getElementById("location").value,
            priority: document.getElementById("priority").value,
            description: document.getElementById("description").value,
            status: "Pending",
            dates: [today],
            remarks: "Waiting for review."
        });

        localStorage.setItem("reports-" + role, JSON.stringify(reports));
        alert("Report submitted. Your report ID is " + id);
        window.location.href = "report-status.html?id=" + id;
    });

    /* Redirect to My Reports when the cancel button is clicked */
    document.getElementById("cancelBtn").addEventListener("click", function ()
    {
        window.location.href = "my-reports.html";
    });
}

/* My Reports Page */
var reportRows = document.getElementById("reportRows");

if (reportRows)
{
    var search = document.getElementById("search");
    var filter = document.getElementById("filter");
    var currentPage = 1;
    var perPage = 4;

    /* Display reports based on search, status filter and pagination */
    function showReports()
    {
        var keyword = search.value.toLowerCase();
        var reports = getReports();

        reportRows.innerHTML = "";

        var matches = [];

        for (var i = 0; i < reports.length; i++)
        {
            var r = reports[i];
            var matchText = (r.id + " " + r.title).toLowerCase().includes(keyword);
            var matchStatus = filter.value === "" || r.status === filter.value;

            if (matchText && matchStatus) matches.push(r);
        }

        var totalPages = Math.max(1, Math.ceil(matches.length / perPage));
        var start = (currentPage - 1) * perPage;

        for (var k = start; k < start + perPage && k < matches.length; k++)
        {
            var r = matches[k];
            var row = reportRows.insertRow();
            var values = [r.id, r.title, r.category, r.dates[0]];

            for (var j = 0; j < values.length; j++)
            {
                row.insertCell().textContent = values[j];
            }

            var badge = document.createElement("span");

            badge.className = "badge " + badgeClass(r.status);
            badge.textContent = r.status;
            row.insertCell().appendChild(badge);

            var link = document.createElement("a");

            link.href = "report-status.html?id=" + r.id;
            link.textContent = "View";
            row.insertCell().appendChild(link);
        }

        document.getElementById("emptyMsg").hidden = matches.length > 0;
        showPagination(totalPages);
    }

    /* Create pagination buttons and handle page navigation */
    function addPageButton(text, page, disabled)
    {
        var button = document.createElement("button");

        button.type = "button";
        button.textContent = text;
        button.disabled = disabled;

        if (text === page && page === currentPage) button.className = "active";

        button.addEventListener("click", function ()
        {
            currentPage = page;
            showReports();
        });

        document.getElementById("pagination").appendChild(button);
    }

    /* Display Previous, numbered and Next pagination buttons */
    function showPagination(totalPages)
    {
        document.getElementById("pagination").innerHTML = "";

        addPageButton("Previous", currentPage - 1, currentPage === 1);

        for (var p = 1; p <= totalPages; p++)
        {
            addPageButton(p, p, false);
        }

        addPageButton("Next", currentPage + 1, currentPage === totalPages);
    }

    /* Reset to the first page when searching or filtering reports */
    function newSearch()
    {
        currentPage = 1;
        showReports();
    }

    search.addEventListener("input", newSearch);
    filter.addEventListener("change", newSearch);

    showReports();
}

/* Report Status Page */
var trackForm = document.getElementById("trackForm");

if (trackForm)
{
    var input = document.getElementById("reportId");

    /* Search for a report using its report ID and display its status */
    function trackReport()
    {
        var id = input.value.trim().toUpperCase();
        var report = getReports().find(function (r) { return r.id === id; });

        document.getElementById("result").hidden = !report;
        document.getElementById("notFound").hidden = !!report;

        if (!report) return;

        document.getElementById("resultTitle").textContent = "Report " + report.id + " | " + (report.fullTitle || report.title);

        var status = document.getElementById("resultStatus");

        status.textContent = report.status;
        status.className = "badge " + badgeClass(report.status);

        document.getElementById("remarks").textContent = report.remarks;

        var steps = document.querySelectorAll(".timeline li");

        for (var i = 0; i < steps.length; i++)
        {
            steps[i].className = report.dates[i] ? "done" : "";
            steps[i].querySelector("span").textContent = report.dates[i] || "Pending";
        }
    }

    /* Prevent page reload when the tracking form is submitted */
    trackForm.addEventListener("submit", function (event)
    {
        event.preventDefault();
        trackReport();
    });

    /* Automatically display a report when its ID is provided in the URL */
    var idFromLink = new URLSearchParams(window.location.search).get("id");

    if (idFromLink)
    {
        input.value = idFromLink;
        trackReport();
    }
}

/* Logout Button */
document.getElementById("logoutBtn").addEventListener("click", function ()
{
    if (confirm("Are you sure you want to log out?"))
    {
        alert("You have been logged out.");
    }
});
