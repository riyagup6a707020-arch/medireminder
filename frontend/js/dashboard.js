
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "null");

if (!token) {
    window.location.href = "login.html";
}

if (user) {
    document.getElementById("userName").textContent = user.name;
}

// Load medicines from backend
async function loadDashboard() {
    try {
        const response = await fetch(`${API_URL}/medicines`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load medicines");
        }

        const medicines = data.medicines || [];

        const activeMedicines = medicines.filter(
            medicine => medicine.isActive
        );

        document.getElementById("totalMedicines").textContent =
            activeMedicines.length;

        const reminderTimes = activeMedicines.reduce(
            (total, medicine) =>
                total + (medicine.reminderTimes || []).length,
            0
        );

        document.getElementById("todayDoses").textContent =
            reminderTimes;

        const reminderList = document.getElementById("reminderList");

        if (activeMedicines.length === 0) {
            reminderList.innerHTML =
                "<p>No medicines added yet. Add your first medicine!</p>";
            return;
        }

        reminderList.innerHTML = "";

        activeMedicines.forEach(medicine => {
            const item = document.createElement("div");
            item.style.padding = "12px 0";
            item.style.borderBottom = "1px solid #eee";

            const name = document.createElement("strong");
            name.textContent = medicine.name;

            const details = document.createElement("p");
            details.textContent =
                `${medicine.dosage} | ${(medicine.reminderTimes || []).join(", ")}`;

            item.appendChild(name);
            item.appendChild(details);
            reminderList.appendChild(item);
        });

    } catch (error) {
        document.getElementById("reminderList").textContent =
            error.message;
    }
}

loadDashboard();

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
});
