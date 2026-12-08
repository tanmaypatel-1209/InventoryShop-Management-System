const API_BASE_URL =
  window.location.origin === "http://localhost:5000"
    ? ""
    : "http://localhost:5000";

const LOGIN_ENDPOINT = `${API_BASE_URL}/Login`;

const form = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const togglePasswordBtn = document.getElementById("toggle-password");
const submitBtn = document.getElementById("submit-btn");
const statusBanner = document.getElementById("status-banner");

function showStatus(type, message) {
  statusBanner.textContent = message;
  statusBanner.className = `status-banner ${type}`;
  statusBanner.hidden = false;
}

function clearStatus() {
  statusBanner.textContent = "";
  statusBanner.className = "status-banner";
  statusBanner.hidden = true;
}

function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  submitBtn.textContent = isLoading ? "Signing in..." : "Sign In";
}

togglePasswordBtn.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePasswordBtn.textContent = isHidden ? "Hide" : "Show";
  togglePasswordBtn.setAttribute(
    "aria-label",
    isHidden ? "Hide password" : "Show password"
  );
  togglePasswordBtn.setAttribute("aria-pressed", String(isHidden));
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearStatus();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  setLoading(true);

  try {
    const response = await fetch(LOGIN_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      showStatus("error", data.message || "Login failed");
      return;
    }

    showStatus("success", data.message || "Login successful");
    window.location.href = "./owner-dashboard.html";
  } catch (error) {
    showStatus(
      "error",
      "Unable to reach the server. Make sure the backend is running on http://localhost:5000."
    );
  } finally {
    setLoading(false);
  }
});
