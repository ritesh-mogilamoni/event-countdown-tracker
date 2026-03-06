const nameInput = document.getElementById("event-name");
const locationInput = document.getElementById("event-location");
const categoryInput = document.getElementById("event-category");
const dateInput = document.getElementById("event-date");
const addBtn = document.getElementById("add-btn");
const eventList = document.getElementById("event-list");
const completedList = document.getElementById("completed-list");
const themeToggle = document.getElementById("theme-toggle");
const clearAllBtn = document.getElementById("clear-all");
const nextEventCard = document.getElementById("next-event-card");
const alertSound = document.getElementById("alert-sound");
const alertPopup = document.getElementById("alert-popup");
const alertMsg = document.getElementById("alert-msg");
const alertOk = document.getElementById("alert-ok");
// MODAL ELEMENTS
const editModal = document.getElementById('edit-modal');
const editNameInput = document.getElementById('edit-name');
const editLocationInput = document.getElementById('edit-location');
const editCategoryInput = document.getElementById('edit-category');
const editDateInput = document.getElementById('edit-date');
const editSaveBtn = document.getElementById('edit-save');
const editCancelBtn = document.getElementById('edit-cancel');
let events = JSON.parse(localStorage.getItem("events")) || [];
let alertPlaying = false;
let currentEditIndex = -1; 
function setInitialTheme() {
    const isDark = localStorage.getItem('theme') === 'dark'; // FIX: Correctly access localStorage
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (isDark || (!localStorage.getItem('theme') && prefersDark)) {
        document.body.classList.add("dark");
        themeToggle.textContent = "☀️";
    } else {
        themeToggle.textContent = "🌙";
    }
}
function saveEvents() {
  localStorage.setItem("events", JSON.stringify(events));
}
function getCategoryIcon(cat) {
  switch (cat) {
    case "birthday": return "🎂";
    case "exam": return "📚";
    case "meeting": return "📅";
    case "holiday": return "🏝️";
    case "project": return "🚀";
    case "workout": return "💪";
    default: return "✨";
  }
}
function addEvent() {
  let name = nameInput.value.trim();
  const location = locationInput.value.trim();
  const category = categoryInput.value;
  const date = dateInput.value;
  if (category === "other" && !name) {
    name = prompt("Enter custom event name:");
  }
  if (!name || !date) {
    alert("Please enter a name and date for the event!");
    return;
  }
  events.push({ name, location, category, date, createdAt: new Date().toISOString(), completed: false });
  saveEvents();
  renderEvents();
  nameInput.value = "";
  locationInput.value = "";
  dateInput.value = "";
}
addBtn.addEventListener("click", addEvent);
function deleteEvent(index) {
  events.splice(index, 1);
  saveEvents();
  renderEvents();
}
function editEvent(index) {
  const event = events[index];
  currentEditIndex = index;
  editNameInput.value = event.name;
  editLocationInput.value = event.location;
  editCategoryInput.value = event.category;
  editDateInput.value = event.date;
  editModal.classList.remove('hidden');
}
editSaveBtn.addEventListener('click', () => {
    if (currentEditIndex === -1) return;
    const newName = editNameInput.value.trim();
    const newLocation = editLocationInput.value.trim();
    const newCategory = editCategoryInput.value;
    const newDate = editDateInput.value;
    if (!newName || !newDate) {
        alert("Event name and date are required!");
        return;
    }
    events[currentEditIndex].name = newName;
    events[currentEditIndex].location = newLocation;
    events[currentEditIndex].category = newCategory;
    events[currentEditIndex].date = newDate;
    saveEvents();
    renderEvents();
    editModal.classList.add('hidden');
    currentEditIndex = -1;
});
editCancelBtn.addEventListener('click', () => {
    editModal.classList.add('hidden');
    currentEditIndex = -1;
});
function clearAll() {
  if (confirm("Delete all events?")) {
    events = [];
    localStorage.clear();
    renderEvents();
  }
}
clearAllBtn.addEventListener("click", clearAll);
function renderEvents() {
  eventList.innerHTML = "";
  completedList.innerHTML = "";
  events.sort((a, b) => new Date(a.date) - new Date(b.date));
  const upcoming = events.filter(e => !e.completed);
  const completed = events.filter(e => e.completed);
  updateNextEvent(upcoming);
  upcoming.forEach((event, i) => {
    const card = document.createElement("div");
    card.className = `event-card category-${event.category}`;
    const eventIndex = events.indexOf(event); 
    card.innerHTML = `
      <h3>${getCategoryIcon(event.category)} ${event.name}</h3>
      ${event.location ? `<p class="location-text">📍 ${event.location}</p>` : ''}
      <p class="countdown category-countdown-${event.category}" id="countdown-${eventIndex}">Loading...</p>
      <div class="progress-bar"><div class="progress category-progress-${event.category}" id="progress-${eventIndex}"></div></div>
      <div class="btn-group">
        <button class="btn edit" onclick="editEvent(${eventIndex})">Edit</button>
        <button class="btn delete" onclick="deleteEvent(${eventIndex})">Delete</button>
      </div>
    `;
    eventList.appendChild(card);
  });

  completed.forEach(event => {
    const card = document.createElement("div");
    const eventIndex = events.indexOf(event);
    card.className = `event-card completed category-${event.category}`;
    
    card.innerHTML = `
      <h3>${getCategoryIcon(event.category)} ${event.name}</h3>
      ${event.location ? `<p class="location-text">📍 ${event.location}</p>` : ''}
      <p>Completed on: ${new Date(event.date).toLocaleDateString()} </p>
      <button class="btn delete" onclick="deleteEvent(${eventIndex})">Delete</button>
    `;
    completedList.appendChild(card);
  });
  updateCountdowns();
}
function updateCountdowns() {
  const now = new Date().getTime();
  events.forEach((event) => {
    const eventIndex = events.indexOf(event); 
    if (event.completed) return;
    const target = new Date(event.date).getTime();
    const diff = target - now;
    const countdownEl = document.getElementById(`countdown-${eventIndex}`);
    const progressEl = document.getElementById(`progress-${eventIndex}`);
    if (!countdownEl) return;
    if (diff <= 0 && !event.completed) {
      event.completed = true;
      alertMsg.textContent = `${event.name} has completed!`;
      alertPopup.classList.remove("hidden");
      alertSound.play();
      alertPlaying = true;
      saveEvents();
      renderEvents();
      return;
    }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);
    countdownEl.textContent = `${days}d ${hours}h ${mins}m ${secs}s`;
    const total = target - new Date(event.createdAt).getTime();
    const elapsed = now - new Date(event.createdAt).getTime();
    const percent = Math.min((elapsed / total) * 100, 100);
    if (progressEl) {
        progressEl.style.width = percent + "%";
    }
  });
}
alertOk.addEventListener("click", () => {
  alertPopup.classList.add("hidden");
  if (alertPlaying) {
    alertSound.pause();
    alertSound.currentTime = 0;
    alertPlaying = false;
  }
});
function updateNextEvent(upcoming) {
  const next = upcoming.find(e => new Date(e.date) > new Date());
  if (next) {
    const locationText = next.location ? ` | 📍 ${next.location}` : '';
    nextEventCard.textContent = `${getCategoryIcon(next.category)} ${next.name} — ${new Date(next.date).toLocaleString()}${locationText}`; 
    nextEventCard.classList.remove("text-center");
  } else {
    nextEventCard.textContent = "No upcoming events";
    nextEventCard.classList.add("text-center"); 
  }
}
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  themeToggle.textContent = isDark ? "☀️" : "🌙";
  localStorage.setItem('theme', isDark ? 'dark' : 'light'); 
});
setInitialTheme(); 
renderEvents(); // Loads events and updates countdowns immediately
setInterval(updateCountdowns, 1000); // Keeps the timers running
