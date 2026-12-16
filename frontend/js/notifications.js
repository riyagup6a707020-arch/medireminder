const enableBtn = document.getElementById("enableNotifications");
const permissionStatus = document.getElementById("permissionStatus");
const reminderList = document.getElementById("reminderList");

let doses = [];
let isLoading = false;

// Check notification permission
function updatePermissionStatus() {
    if (!("Notification" in window)) {
        permissionStatus.textContent =
            "Browser does not support notifications.";
        enableBtn.disabled = true;
        return;
    }

    permissionStatus.textContent =
        Notification.permission === "granted"
            ? "Notifications are enabled!"
            : "Please enable notifications.";
}

updatePermissionStatus();

// Enable notifications
enableBtn.addEventListener("click", async () => {
    if (!("Notification" in window)) {
        alert("Notifications are not supported.");
        return;
    }

    const permission = await Notification.requestPermission();

    updatePermissionStatus();

    if (permission === "granted") {
        new Notification("MediReminder", {
            body: "Medicine reminders are now enabled!"
        });
    }
});

// Get today's date
function getTodayDate() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Load reminders
async function loadReminders() {

    if (isLoading) return;

    isLoading = true;

    try {
        const token = localStorage.getItem("token");

        if (!token) {
            reminderList.textContent = "Please login first.";
            return;
        }

        const response = await fetch(
            "http://localhost:5000/api/doses",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load reminders");
        }

        doses = data.doses || [];

        displayReminders();

        checkMedicineReminders();

    } catch (error) {
        console.error(error);
        reminderList.textContent = error.message;

    } finally {
        isLoading = false;
    }
}

// Display reminders
function displayReminders() {

    reminderList.innerHTML = "";

    if (doses.length === 0) {
        reminderList.textContent = "No reminders found.";
        return;
    }

    doses.forEach(dose => {

        const card = document.createElement("div");
        card.className = "reminder-card";

        const heading = document.createElement("h3");
        heading.textContent = dose.medicine?.name || "Medicine";

        const dosage = document.createElement("p");
        dosage.textContent =
            "Dosage: " + (dose.medicine?.dosage || "Not specified");

        const date = document.createElement("p");
        date.textContent =
            "Date: " + (dose.scheduledDate || "Not specified");

        const time = document.createElement("p");
        time.textContent =
            "Time: " + (dose.scheduledTime || "Not specified");

        const status = document.createElement("p");
        status.className = "status";
        status.textContent = "Status: " + (dose.status || "Pending");

        card.appendChild(heading);
        card.appendChild(dosage);
        card.appendChild(date);
        card.appendChild(time);
        card.appendChild(status);

        reminderList.appendChild(card);
    });
}

// Automatic medicine notification
function checkMedicineReminders() {

    if (!("Notification" in window)) return;

    if (Notification.permission !== "granted") return;

    const now = new Date();

    const today = getTodayDate();

    const currentTime =
        String(now.getHours()).padStart(2, "0") +
        ":" +
        String(now.getMinutes()).padStart(2, "0");

    doses.forEach(dose => {

        if (dose.status !== "Pending") return;

        if (dose.scheduledDate !== today) return;

        const scheduledTime =
            String(dose.scheduledTime || "").slice(0, 5);

        if (scheduledTime !== currentTime) return;

        const notificationKey =
            "medicine_notified_" + dose._id;

        if (localStorage.getItem(notificationKey)) return;

        const medicineName =
            dose.medicine?.name || "Your Medicine";

        const dosage =
            dose.medicine?.dosage || "";

        new Notification("Medicine Reminder 💊", {
            body: `Time to take ${medicineName} ${dosage}`,
            tag: notificationKey
        });

        localStorage.setItem(notificationKey, "true");
    });
}

// Check reminders every 15 seconds
loadReminders();

setInterval(() => {
    loadReminders();
}, 15000);
