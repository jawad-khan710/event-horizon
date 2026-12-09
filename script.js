
function daysFromToday(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

let events = [
  { id: 1, name: "Corporate Annual Gala", date: daysFromToday(21),
    description: "A black-tie dinner and awards night for 300 guests at the Grand Ballroom." },
  { id: 2, name: "Tech Startup Meetup", date: daysFromToday(7),
    description: "Networking evening for founders, developers and investors with lightning talks." },
  { id: 3, name: "Charity Fun Run", date: daysFromToday(45),
    description: "A 5 km community run raising funds for local schools. Family friendly." },
  { id: 4, name: "Wedding Expo", date: daysFromToday(-14),
    description: "Showcase of venues, caterers and decorators for couples planning their big day." },
  { id: 5, name: "Photography Workshop", date: daysFromToday(-40),
    description: "A hands-on weekend workshop on portrait and event photography." }
];

let nextId = events.length + 1;


const form = document.getElementById("event-form");
const nameInput = document.getElementById("event-name");
const dateInput = document.getElementById("event-date");
const descInput = document.getElementById("event-desc");
const messageBox = document.getElementById("form-message");
const searchInput = document.getElementById("search");
const listEl = document.getElementById("event-list");
const countEl = document.getElementById("count");

document.getElementById("year").textContent = new Date().getFullYear();


function parseDate(str) {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatDate(str) {
  return parseDate(str).toLocaleDateString("en-US", {
    weekday: "short", year: "numeric", month: "long", day: "numeric"
  });
}

function isPast(str) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return parseDate(str) < today;
}

function sortEvents() {
  events.sort((a, b) => parseDate(a.date) - parseDate(b.date));
}

function showMessage(text, type) {
  messageBox.textContent = text;
  messageBox.className = "message " + type;
  messageBox.hidden = false;
}

function clearMessage() {
  messageBox.hidden = true;
  messageBox.textContent = "";
}


function renderEvents() {
  const query = searchInput.value.trim().toLowerCase();

  const visible = events.filter(ev =>
    ev.name.toLowerCase().includes(query) ||
    ev.date.includes(query) ||
    formatDate(ev.date).toLowerCase().includes(query)
  );

  listEl.innerHTML = "";

  if (visible.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = events.length === 0
      ? "No events yet. Add your first event using the form."
      : "No events match your search. Try a different name or date.";
    listEl.appendChild(empty);
  }

  visible.forEach(ev => {
    const card = document.createElement("article");
    card.className = "event-card" + (isPast(ev.date) ? " past" : " upcoming");

    const title = document.createElement("h3");
    title.textContent = ev.name;

    const date = document.createElement("p");
    date.className = "event-date";
    date.textContent = formatDate(ev.date) + (isPast(ev.date) ? " (past)" : "");

    const desc = document.createElement("p");
    desc.className = "event-desc";
    desc.textContent = ev.description;

    const del = document.createElement("button");
    del.type = "button";
    del.className = "btn btn-delete";
    del.textContent = "Delete";
    del.setAttribute("aria-label", "Delete " + ev.name);
    del.addEventListener("click", () => deleteEvent(ev.id));

    card.append(title, date, desc, del);
    listEl.appendChild(card);
  });

  countEl.textContent = `Showing ${visible.length} of ${events.length}`;
}

function deleteEvent(id) {
  events = events.filter(ev => ev.id !== id);
  renderEvents();
}

function addEvent(e) {
  e.preventDefault();

  const name = nameInput.value.trim();
  const date = dateInput.value;
  const description = descInput.value.trim();


  [nameInput, dateInput, descInput].forEach(el => el.classList.remove("invalid"));

  // Validation: all fields required
  let missing = false;
  if (!name) { nameInput.classList.add("invalid"); missing = true; }
  if (!date) { dateInput.classList.add("invalid"); missing = true; }
  if (!description) { descInput.classList.add("invalid"); missing = true; }

  if (missing) {
    showMessage("Please fill in all fields before adding the event.", "warning");
    return;
  }

  events.push({ id: nextId++, name, date, description });
  sortEvents();            // keep ascending order by date
  renderEvents();

  form.reset();
  showMessage("Event added.", "success");
  setTimeout(clearMessage, 2500);
}

form.addEventListener("submit", addEvent);
searchInput.addEventListener("input", renderEvents);

[nameInput, dateInput, descInput].forEach(el =>
  el.addEventListener("input", () => el.classList.remove("invalid"))
);

sortEvents();
renderEvents();
