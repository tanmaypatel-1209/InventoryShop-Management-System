const API_BASE_URL =
  window.location.origin === "http://localhost:5000"
    ? ""
    : "http://localhost:5000";

const ADD_CASHIER_ENDPOINT = `${API_BASE_URL}/cashier/add`;

const logoutBtn = document.getElementById("logout-btn");
const form = document.getElementById("add-cashier-form");
const nameInput = document.getElementById("cashier-name");
const emailInput = document.getElementById("cashier-email");
const passwordInput = document.getElementById("cashier-password");
const mobileInput = document.getElementById("cashier-mobile");
const roleSelect = document.getElementById("cashier-role");
const joindateInput = document.getElementById("cashier-joindate");
const togglePasswordBtn = document.getElementById("toggle-password");
const submitBtn = document.getElementById("submit-btn");
const statusBanner = document.getElementById("status-banner");

const cashierCountEl = document.getElementById("cashier-count");
const emptyCashiersEl = document.getElementById("empty-cashiers");
const cashierListEl = document.getElementById("cashier-list");

const addedCashiers = [];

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
  submitBtn.textContent = isLoading ? "Adding Cashier..." : "Add Cashier";
}

function renderCashierList() {
  cashierCountEl.textContent = String(addedCashiers.length);

  if (addedCashiers.length === 0) {
    emptyCashiersEl.hidden = false;
    cashierListEl.hidden = true;
    cashierListEl.innerHTML = "";
    return;
  }

  emptyCashiersEl.hidden = true;
  cashierListEl.hidden = false;
  cashierListEl.innerHTML = "";

  for (const cashier of addedCashiers) {
    const item = document.createElement("li");
    item.className = "cashier-item";

    const top = document.createElement("div");
    top.className = "cashier-item-top";

    const nameEl = document.createElement("span");
    nameEl.className = "cashier-item-name";
    nameEl.textContent = cashier.name;

    const roleEl = document.createElement("span");
    roleEl.className = "role-pill";
    roleEl.textContent = cashier.role;

    top.append(nameEl, roleEl);

    const metaEl = document.createElement("div");
    metaEl.className = "cashier-item-meta";
    metaEl.textContent = `${cashier.email} · ${cashier.mobileNo}`;

    item.append(top, metaEl);
    cashierListEl.append(item);
  }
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

logoutBtn.addEventListener("click", () => {
  window.location.href = "./login.html";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearStatus();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const mobileNo = mobileInput.value.trim();
  const role = roleSelect.value;
  const Joindate = joindateInput.value;

  if (!name || !email || !password || !mobileNo) {
    showStatus("error", "Please fill in all required fields.");
    return;
  }

  const payload = {
    name,
    email,
    password,
    role,
    mobileNo,
  };

  if (Joindate) {
    payload.Joindate = Joindate;
  }

  setLoading(true);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(ADD_CASHIER_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.success === false) {
      showStatus(
        "error",
        data.reason || data.message || "Failed to add cashier."
      );
      return;
    }

    addedCashiers.unshift({ name, email, role, mobileNo });
    renderCashierList();
    form.reset();
    roleSelect.value = "cashier";
    showStatus("success", `Cashier "${name}" added successfully.`);
  } catch (error) {
    if (error.name === "AbortError") {
      showStatus(
        "error",
        "Request timed out waiting for a server response. Check the backend server and database."
      );
    } else {
      showStatus(
        "error",
        "Unable to reach the server. Make sure the backend is running on http://localhost:5000."
      );
    }
  } finally {
    clearTimeout(timeoutId);
    setLoading(false);
  }
});

renderCashierList();
