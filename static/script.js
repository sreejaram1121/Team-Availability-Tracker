const userList = document.getElementById("userList");
const searchInput = document.getElementById("searchInput");
const filterSelect = document.getElementById("filterSelect");
const message = document.getElementById("message");
let users = [];

async function loadUsers() {
  try {
    const response = await fetch("/api/users");
    if (!response.ok) throw new Error("Could not load team members.");
    users = await response.json();
    render();
  } catch (error) {
    userList.innerHTML = '<div class="empty">Unable to load members. Please refresh the page.</div>';
    message.textContent = error.message;
  }
}

function render() {
  const query = searchInput.value.trim().toLowerCase();
  const filter = filterSelect.value;
  const visible = users.filter(user => {
    const matchesText = `${user.name} ${user.email} ${user.role}`.toLowerCase().includes(query);
    const matchesFilter = filter === "all" ||
      (filter === "available" && user.available) ||
      (filter === "unavailable" && !user.available);
    return matchesText && matchesFilter;
  });

  userList.innerHTML = "";
  if (!visible.length) {
    userList.innerHTML = '<div class="empty">No team members match your search.</div>';
  }

  visible.forEach(user => {
    const available = Boolean(user.available);
    const initials = user.name.split(" ").map(part => part[0]).slice(0, 2).join("").toUpperCase();
    const row = document.createElement("article");
    row.className = `user-row ${available ? "is-available" : ""}`;
    row.innerHTML = `
      <div class="avatar">${initials}</div>
      <div class="user-info">
        <div class="user-name"></div>
        <div class="user-role"></div>
        <div class="user-email"></div>
      </div>
      <span class="status ${available ? "available" : "unavailable"}">${available ? "Available" : "Unavailable"}</span>
      <label class="switch" title="Change availability for ${user.name}">
        <input type="checkbox" ${available ? "checked" : ""} aria-label="Set ${user.name} as ${available ? "unavailable" : "available"}">
        <span class="slider"></span>
      </label>`;
    row.querySelector(".user-name").textContent = user.name;
    row.querySelector(".user-role").textContent = user.role;
    row.querySelector(".user-email").textContent = user.email;
    row.querySelector("input").addEventListener("change", event => {
      updateAvailability(user.id, event.target.checked);
    });
    userList.appendChild(row);
  });
  updateStats();
}

function updateStats() {
  const total = users.length;
  const available = users.filter(user => Boolean(user.available)).length;
  const unavailable = total - available;
  const rate = total ? Math.round((available / total) * 100) : 0;
  document.getElementById("totalCount").textContent = total;
  document.getElementById("availableCount").textContent = available;
  document.getElementById("unavailableCount").textContent = unavailable;
  document.getElementById("availabilityRate").textContent = `${rate}%`;
  document.getElementById("progressFill").style.width = `${rate}%`;
  document.getElementById("memberCount").textContent = `${total} MEMBERS`;
}

async function updateAvailability(userId, available) {
  const user = users.find(item => item.id === userId);
  const oldValue = Boolean(user.available);
  user.available = available; // Instant visual update
  render();
  message.textContent = "Saving change...";
  try {
    const response = await fetch(`/api/users/${userId}/availability`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available })
    });
    const updatedUser = await response.json();
    if (!response.ok) throw new Error(updatedUser.error || "Update failed.");
    Object.assign(user, updatedUser);
    message.textContent = "Availability updated and saved.";
    render();
  } catch (error) {
    user.available = oldValue; // Roll back if database update fails
    message.textContent = error.message;
    render();
  }
}

searchInput.addEventListener("input", render);
filterSelect.addEventListener("change", render);
loadUsers();
