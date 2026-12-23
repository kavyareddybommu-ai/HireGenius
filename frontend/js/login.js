
let isSignup = false;

// Show or hide password
function togglePassword() {
    const password = document.getElementById("password");
    const button = document.querySelector(".show-password");

    if (password.type === "password") {
        password.type = "text";
        button.textContent = "Hide";
    } else {
        password.type = "password";
        button.textContent = "Show";
    }
}

// Switch between Login and Sign Up
function switchMode() {
    isSignup = !isSignup;

    document.getElementById("formTitle").textContent =
        isSignup ? "Create Account" : "Welcome Back!";

    document.getElementById("formSubtitle").textContent =
        isSignup
            ? "Create your HireGenius account."
            : "Login to continue your interview preparation.";

    document.getElementById("nameGroup").classList.toggle("hidden", !isSignup);
    document.getElementById("confirmGroup").classList.toggle("hidden", !isSignup);
    document.getElementById("rememberGroup").classList.toggle("hidden", isSignup);

    document.getElementById("fullName").required = isSignup;
    document.getElementById("confirmPassword").required = isSignup;

    document.getElementById("submitBtn").textContent =
        isSignup ? "Create Account" : "Login";

    document.getElementById("switchText").textContent =
        isSignup ? "Already have an account?" : "Don't have an account?";

    document.getElementById("switchLink").textContent =
        isSignup ? "Login" : "Sign Up";

    document.getElementById("authMessage").textContent = "";
}

document.getElementById("switchLink").addEventListener("keydown", function(event) {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        switchMode();
    }
});

// Handle Login and Signup
document.getElementById("authForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const message = document.getElementById("authMessage");

    if (isSignup) {

        if (!name) {
            message.textContent = "Please enter your full name.";
            message.style.color = "red";
            return;
        }

        if (password.length < 6) {
            message.textContent = "Password must contain at least 6 characters.";
            message.style.color = "red";
            return;
        }

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match.";
            message.style.color = "red";
            return;
        }

        let users = JSON.parse(localStorage.getItem("hireGeniusUsers") || "[]");

        const existingUser = users.find(user => user.email === email);

        if (existingUser) {
            message.textContent = "This email is already registered.";
            message.style.color = "red";
            return;
        }

        // Temporary demo storage only. Do not use real passwords here.
        users.push({
            name: name,
            email: email
        });

        localStorage.setItem("hireGeniusUsers", JSON.stringify(users));

        message.textContent =
            "Account created! Please login. (Demo mode)";
        message.style.color = "green";

        document.getElementById("authForm").reset();
        switchMode();

    } else {

        const users = JSON.parse(
            localStorage.getItem("hireGeniusUsers") || "[]"
        );

        const existingUser = users.find(user => user.email === email);

        if (!existingUser) {
            message.textContent =
                "Account not found. Please sign up first.";
            message.style.color = "red";
            return;
        }

        // Demo login: no password authentication is performed.
        message.textContent =
            "Demo login successful! Redirecting...";
        message.style.color = "green";

        localStorage.setItem("candidateName", existingUser.name);
        window.location.href = "dashboard.html";
    }
});
