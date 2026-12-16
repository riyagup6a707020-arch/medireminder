
const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}

const medicineTable = document.getElementById("medicineTable");
const message = document.getElementById("message");

let allMedicines = [];

async function loadMedicines() {
    try {
        const response = await fetch(`${API_URL}/medicines`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load medicines");
        }

        allMedicines = data.medicines || [];
        displayMedicines(allMedicines);

    } catch (error) {
        medicineTable.innerHTML = `
            <tr>
                <td colspan="6">${error.message}</td>
            </tr>
        `;
    }
}

function displayMedicines(medicines) {
    medicineTable.innerHTML = "";

    if (medicines.length === 0) {
        medicineTable.innerHTML = `
            <tr>
                <td colspan="6">No medicines found. Add your first medicine!</td>
            </tr>
        `;
        return;
    }

    medicines.forEach(medicine => {
        const row = document.createElement("tr");

        const name = document.createElement("td");
        name.textContent = medicine.name;

        const dosage = document.createElement("td");
        dosage.textContent = medicine.dosage;

        const frequency = document.createElement("td");
        frequency.textContent = medicine.frequency;

        const times = document.createElement("td");
        times.textContent = (medicine.reminderTimes || []).join(", ");

        const status = document.createElement("td");
        status.textContent = medicine.isActive ? "Active" : "Inactive";

        const actions = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.addEventListener("click", () => editMedicine(medicine));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => deleteMedicine(medicine._id));

        actions.append(editButton, deleteButton);

        row.append(name, dosage, frequency, times, status, actions);
        medicineTable.appendChild(row);
    });
}

// Search medicine
document.getElementById("searchMedicine").addEventListener("input", (e) => {
    const searchText = e.target.value.toLowerCase();

    const filtered = allMedicines.filter(medicine =>
        medicine.name.toLowerCase().includes(searchText)
    );

    displayMedicines(filtered);
});

// Edit medicine
async function editMedicine(medicine) {
    const name = prompt("Medicine name:", medicine.name);
    if (name === null) return;

    const dosage = prompt("Dosage:", medicine.dosage);
    if (dosage === null) return;

    const frequency = prompt("Frequency:", medicine.frequency);
    if (frequency === null) return;

    const times = prompt(
        "Reminder times (comma separated):",
        (medicine.reminderTimes || []).join(", ")
    );
    if (times === null) return;

    const reminderTimes = times.split(",").map(t => t.trim());

    const validTime = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (!name.trim() || !dosage.trim() || !frequency.trim() ||
        !reminderTimes.length ||
        reminderTimes.some(t => !validTime.test(t))) {
        alert("Please enter valid medicine details and reminder times.");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/medicines/${medicine._id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                name: name.trim(),
                dosage: dosage.trim(),
                frequency: frequency.trim(),
                reminderTimes
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Update failed");
        }

        alert("Medicine updated successfully!");
        loadMedicines();

    } catch (error) {
        alert(error.message);
    }
}

// Delete medicine
async function deleteMedicine(id) {
    if (!confirm("Are you sure you want to delete this medicine?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/medicines/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Delete failed");
        }

        message.style.color = "green";
        message.textContent = "Medicine deleted successfully!";

        loadMedicines();

    } catch (error) {
        message.style.color = "red";
        message.textContent = error.message;
    }
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
});

loadMedicines();
