/* MANAGE REPORTS PAGE */

// Search reports
const searchInput = document.getElementById("searchReport");

if (searchInput) {

    searchInput.addEventListener("keyup", function() {

        const searchValue = this.value.toLowerCase();

        const rows = document.querySelectorAll(
            "#reportTable tbody tr"
        );

        rows.forEach(function(row) {

            const rowText = row.textContent.toLowerCase();

            row.style.display = rowText.includes(searchValue)
                ? ""
                : "none";

        });

    });

}


// Update report status
function updateStatus(button) {

    const row = button.closest("tr");

    const statusElement = row.querySelector(".status");

    const currentStatus = statusElement.textContent.trim();

    if (currentStatus === "Pending") {

        statusElement.textContent = "In Progress";
        statusElement.className = "status progress";

    } 
    
    else if (currentStatus === "In Progress") {

        statusElement.textContent = "Completed";
        statusElement.className = "status completed";

    } 
    
    else {

        alert("This report has already been completed.");
        return;

    }

    updateSummary();

}


// Update dashboard numbers
function updateSummary() {

    const rows = document.querySelectorAll(
        "#reportTable tbody tr"
    );

    let pending = 0;
    let progress = 0;
    let completed = 0;

    rows.forEach(function(row) {

        const status = row.querySelector(".status").textContent.trim();

        if (status === "Pending") {
            pending++;
        }

        else if (status === "In Progress") {
            progress++;
        }

        else if (status === "Completed") {
            completed++;
        }

    });

    document.getElementById("totalReports").textContent = rows.length;
    document.getElementById("pendingReports").textContent = pending;
    document.getElementById("progressReports").textContent = progress;
    document.getElementById("completedReports").textContent = completed;

}
