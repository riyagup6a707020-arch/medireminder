
// PROFILE PAGE

const token = localStorage.getItem("token");
const userData = localStorage.getItem("user");

// Check login
if (!token) {
    window.location.href = "login.html";
}

// Load saved user information
if (userData) {
    try {
        const user = JSON.parse(userData);

        // Get user name and email
        const name = user.name || "User";
        const email = user.email || "Email not available";
        const phone = user.phone || user.mobile || "Not available";

        // Update profile banner
        document.getElementById("profileName").textContent = name;
        document.getElementById("profileEmail").textContent = email;

        // Update profile avatar
        document.getElementById("profileAvatar").textContent =
            name.charAt(0).toUpperCase();

        // Update personal information
        document.getElementById("fullName").textContent = name;
        document.getElementById("emailAddress").textContent = email;
        document.getElementById("phoneNumber").textContent = phone;

    } catch (error) {
        console.error("Unable to load profile:", error);
        document.getElementById("profileName").textContent =
            "Unable to load profile";
    }

} else {
    document.getElementById("profileName").textContent =
        "User information not found";

    document.getElementById("profileEmail").textContent =
        "Please login again";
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
