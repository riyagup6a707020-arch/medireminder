
const historyTable = document.getElementById("historyTable");
const statusFilter = document.getElementById("statusFilter");
const historyMessage = document.getElementById("historyMessage");

const token = localStorage.getItem("token");

// Check login
if (!token) {
    window.location.href = "login.html";
}

// Load medicine history
async function loadHistory() {
    try {
        const response = await fetch(`${API_URL}/doses`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load history");
        }

        let doses = data.doses || [];

        // Filter by status
        const selectedStatus = statusFilter.value;

        if (selectedStatus) {
            doses = doses.filter(
                dose => dose.status === selectedStatus
            );
        }

        displayHistory(doses);

    } catch (error) {
        historyTable.innerHTML = `
            <tr>
                <td colspan="6">${error.message}</td>
            </tr>
        `;
    }
}

// Display history records
function displayHistory(doses) {
    if (doses.length === 0) {
        historyTable.innerHTML = `
            <tr>
                <td colspan="6">No medicine history found.</td>
            </tr>
        `;
        return;
    }

    historyTable.innerHTML = doses.map(dose => `
        <tr>
            <td>${dose.medicine?.name || "Medicine deleted"}</td>
            <td>${dose.medicine?.dosage || "-"}</td>
            <td>${dose.scheduledDate}</td>
            <td>${dose.scheduledTime}</td>
            <td>${dose.status}</td>
            <td>
                <select onchange="updateDoseStatus('${dose._id}', this.value)">
                    <option value="Pending" ${dose.status === "Pending" ? "selected" : ""}>Pending</option>
                    <option value="Taken" ${dose.status === "Taken" ? "selected" : ""}>Taken</option>
                    <option value="Missed" ${dose.status === "Missed" ? "selected" : ""}>Missed</option>
                </select>
            </td>
        </tr>
    `).join("");
}

// Update dose status
async function updateDoseStatus(doseId, status) {
    try {
        const response = await fetch(
            `${API_URL}/doses/${doseId}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Status update failed");
        }

        historyMessage.textContent = "Dose status updated successfully!";
        loadHistory();

    } catch (error) {
        historyMessage.textContent = error.message;
    }
}

// Filter history
statusFilter.addEventListener("change", loadHistory);

// Initial load
loadHistory();
