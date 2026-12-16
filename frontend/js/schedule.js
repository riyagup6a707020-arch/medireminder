
const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}

function getLocalDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatDate(date) {
    return date.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "short"
    });
}

function isMedicineActiveOnDate(medicine, dateString) {
    const start = String(medicine.startDate).slice(0, 10);
    const end = String(medicine.endDate).slice(0, 10);

    return medicine.isActive &&
        dateString >= start &&
        dateString <= end;
}

function createMedicineSchedule(medicines, dateString) {
    const entries = [];

    medicines.forEach(medicine => {
        if (!isMedicineActiveOnDate(medicine, dateString)) {
            return;
        }

        (medicine.reminderTimes || []).forEach(time => {
            entries.push({
                name: medicine.name,
                dosage: medicine.dosage,
                time: time
            });
        });
    });

    entries.sort((a, b) => a.time.localeCompare(b.time));

    return entries;
}

function displaySchedule(container, entries) {
    container.innerHTML = "";

    if (entries.length === 0) {
        container.textContent = "No medicine reminders scheduled.";
        return;
    }

    entries.forEach(entry => {
        const card = document.createElement("div");
        card.className = "schedule-item";

        const details = document.createElement("div");

        const name = document.createElement("strong");
        name.textContent = entry.name;

        const dosage = document.createElement("p");
        dosage.textContent = entry.dosage;

        const time = document.createElement("span");
        time.textContent = "⏰ " + entry.time;

        details.append(name, dosage);
        card.append(details, time);

        container.appendChild(card);
    });
}

async function loadSchedule() {
    const todayContainer = document.getElementById("todaySchedule");
    const weeklyContainer = document.getElementById("weeklySchedule");

    try {
        const response = await fetch(`${API_URL}/medicines`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load schedule");
        }

        const medicines = data.medicines || [];
        const today = new Date();
        const todayString = getLocalDate(today);

        // Today's schedule
        const todayEntries = createMedicineSchedule(
            medicines,
            todayString
        );

        displaySchedule(todayContainer, todayEntries);

        // Next 7 days schedule
        weeklyContainer.innerHTML = "";

        for (let i = 0; i < 7; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);

            const dateString = getLocalDate(date);
            const entries = createMedicineSchedule(
                medicines,
                dateString
            );

            const daySection = document.createElement("div");
            daySection.className = "weekly-day";

            const heading = document.createElement("h3");
            heading.textContent = formatDate(date);

            const list = document.createElement("div");
            displaySchedule(list, entries);

            daySection.append(heading, list);
            weeklyContainer.appendChild(daySection);
        }

    } catch (error) {
        todayContainer.textContent = error.message;
        weeklyContainer.textContent = error.message;
    }
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "login.html";
});

loadSchedule();
