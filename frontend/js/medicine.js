
const medicineForm = document.getElementById("medicineForm");

const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}

if (medicineForm) {
    medicineForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const message = document.getElementById("message");

        const name = document.getElementById("name").value.trim();
        const dosage = document.getElementById("dosage").value.trim();
        const frequency = document.getElementById("frequency").value;
        const startDate = document.getElementById("startDate").value;
        const endDate = document.getElementById("endDate").value;
        const instructions = document.getElementById("instructions").value.trim();

        const reminderTimes = document.getElementById("reminderTimes")
            .value.split(",")
            .map(time => time.trim());

        const validTime = /^([01]\d|2[0-3]):[0-5]\d$/;

        if (!reminderTimes.length ||
            reminderTimes.some(time => !validTime.test(time))) {
            message.style.color = "red";
            message.textContent = "Enter valid reminder times, e.g. 09:00, 21:00";
            return;
        }

        if (new Date(endDate) < new Date(startDate)) {
            message.style.color = "red";
            message.textContent = "End date cannot be before start date.";
            return;
        }

        try {
            const response = await fetch(`${API_URL}/medicines`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    name,
                    dosage,
                    frequency,
                    startDate,
                    endDate,
                    reminderTimes,
                    instructions
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to save medicine");
            }

            message.style.color = "green";
            message.textContent = "Medicine added successfully!";

            medicineForm.reset();

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 1500);

        } catch (error) {
            message.style.color = "red";
            message.textContent = error.message;
        }
    });
}

// Logout
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "login.html";
    });
}
