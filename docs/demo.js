"use strict";

const storageKey = "booking-demo-classes-v2";
const oldStorageKey = "booking-demo-selections-v1";
const list = document.querySelector("#class-list");
const status = document.querySelector("#status");
const history = document.querySelector("#show-history");
const create = document.querySelector("#create");
const form = document.querySelector("#class-form");
const nameInput = document.querySelector("#name");
const startInput = document.querySelector("#start");
const durationInput = document.querySelector("#duration");
const descriptionInput = document.querySelector("#description");
const views = ["list", "form", "details", "delete"];
let state;
let selectedId;
let editingId;

function message(text, error = false) {
  status.textContent = text;
  status.className = text ? `alert ${error ? "alert-danger" : "alert-success"}` : "";
}

function sampleClass(id, name, days, hour, duration, description, booked) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return { id, name, start: date.toISOString(), duration, description, booked };
}

function initialState() {
  const old = localStorage.getItem(oldStorageKey);
  const previous = old === null ? [] : JSON.parse(old);
  if (!Array.isArray(previous) || previous.some((id) => typeof id !== "string")) {
    throw new Error("Invalid previous booking data");
  }
  return {
    classes: [
      sampleClass("strength", "Strength", 1, 7, 45, "Full-body strength training", previous.includes("strength")),
      sampleClass("yoga", "Yoga Flow", 2, 18, 55, "Stretch and unwind", previous.includes("yoga")),
      sampleClass("cycling", "Indoor Cycling", 3, 17, 45, "An energetic cardio session", previous.includes("cycling")),
      sampleClass("mobility", "Mobility", 5, 10, 40, "Movement and recovery", previous.includes("mobility")),
      sampleClass("past", "Core Training", -1, 12, 45, "Core strength and stability", false)
    ]
  };
}

function readState() {
  const saved = localStorage.getItem(storageKey);
  if (saved === null) return initialState();
  const data = JSON.parse(saved);
  if (!data || !Array.isArray(data.classes) || data.classes.some((item) =>
    !item || typeof item.id !== "string" || typeof item.name !== "string" ||
    typeof item.start !== "string" || !Number.isFinite(Date.parse(item.start)) ||
    !Number.isInteger(item.duration) || item.duration < 1 || item.duration > 1440 ||
    typeof item.description !== "string" || typeof item.booked !== "boolean"
  ) || new Set(data.classes.map((item) => item.id)).size !== data.classes.length) {
    throw new Error("Invalid saved demo data");
  }
  return data;
}

function saveState(next) {
  localStorage.setItem(storageKey, JSON.stringify(next));
  state = next;
}

function showView(view) {
  for (const name of views) document.querySelector(`#${name}-view`).hidden = name !== view;
  document.querySelector(`#${view}-view h1`).focus();
}

function isPast(item) {
  return new Date(item.start).getTime() <= Date.now();
}

function formattedDate(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function textCell(row, value) {
  const cell = row.insertCell();
  cell.textContent = value;
  return cell;
}

function action(label, callback) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "link-button";
  button.textContent = label;
  button.addEventListener("click", callback);
  return button;
}

function render() {
  list.replaceChildren();
  const visible = state.classes.filter((item) => history.checked || !isPast(item))
    .sort((a, b) => new Date(b.start) - new Date(a.start));
  document.querySelector("#empty").hidden = visible.length > 0;
  for (const item of visible) {
    const past = isPast(item);
    const row = list.insertRow();
    row.className = past ? "past" : "available";
    const indicator = document.createElement("span");
    indicator.className = `status-dot ${past ? "past" : "available"}`;
    indicator.setAttribute("aria-label", past ? "Past class" : "Bookable");
    const availability = row.insertCell();
    availability.append(indicator);
    textCell(row, item.name);
    textCell(row, formattedDate(item.start));
    textCell(row, `${item.duration} min`);
    textCell(row, item.description);
    const actions = row.insertCell();
    actions.className = "actions";
    actions.append(action("Details", () => openDetails(item.id)));
    if (!past) {
      actions.append(action("Edit", () => openForm(item.id)));
      actions.append(action("Delete", () => openDelete(item.id)));
      actions.append(action(item.booked ? "Cancel booking" : "Book", () => toggleBooking(item.id)));
    }
  }
}

function update(change, success) {
  try {
    const next = readState();
    change(next);
    saveState(next);
    render();
    message(success);
    return true;
  } catch (error) {
    message(error.message.startsWith("Demo: ") ? error.message.slice(6) :
      "The change could not be saved. Check your browser storage settings and try again.", true);
    return false;
  }
}

function findClass(data, id) {
  const item = data.classes.find((entry) => entry.id === id);
  if (!item) throw new Error("Demo: This class no longer exists. Return to the list and try again.");
  return item;
}

function toggleBooking(id) {
  let booked;
  if (update((next) => {
    const item = findClass(next, id);
    if (isPast(item)) throw new Error("Demo: This class has already started and cannot be booked.");
    item.booked = !item.booked;
    booked = item.booked;
  }, "Demo booking updated.")) {
    message(booked ? "Demo booking saved on this device." : "Demo booking cancelled.");
  }
}

function localDateTime(value) {
  const date = new Date(value);
  const pad = (part) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function openForm(id) {
  editingId = id;
  const item = state.classes.find((entry) => entry.id === id);
  form.reset();
  if (item) {
    nameInput.value = item.name;
    startInput.value = localDateTime(item.start);
    durationInput.value = item.duration;
    descriptionInput.value = item.description;
  }
  document.querySelector("#form-title").textContent = item ? "Edit" : "Create";
  document.querySelector("#save").textContent = item ? "Save" : "Create";
  message("");
  showView("form");
  nameInput.focus();
}

function fillDetails(target, item) {
  target.replaceChildren();
  for (const [label, value] of [
    ["Name", item.name], ["Start Time", formattedDate(item.start)],
    ["Duration", `${item.duration} min`], ["Description", item.description]
  ]) {
    const term = document.createElement("dt");
    term.className = "col-sm-2";
    term.textContent = label;
    const detail = document.createElement("dd");
    detail.className = "col-sm-10";
    detail.textContent = value;
    target.append(term, detail);
  }
}

function openDetails(id) {
  const item = findClass(state, id);
  selectedId = id;
  fillDetails(document.querySelector("#details"), item);
  document.querySelector("#attendees").textContent = item.booked ?
    "This browser has a demo booking." : "No demo booking on this browser.";
  document.querySelector("#details-edit").hidden = isPast(item);
  message("");
  showView("details");
}

function openDelete(id) {
  selectedId = id;
  fillDetails(document.querySelector("#delete-details"), findClass(state, id));
  message("");
  showView("delete");
}

create.addEventListener("click", () => openForm());
history.addEventListener("change", render);
document.querySelectorAll(".back").forEach((button) => button.addEventListener("click", () => {
  message("");
  render();
  showView("list");
}));
document.querySelector("#details-edit").addEventListener("click", () => openForm(selectedId));
document.querySelector("#confirm-delete").addEventListener("click", () => {
  if (update((next) => {
    const item = findClass(next, selectedId);
    if (isPast(item)) throw new Error("Demo: This class has already started.");
    next.classes = next.classes.filter((entry) => entry.id !== selectedId);
  }, "Demo class deleted.")) showView("list");
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  const description = descriptionInput.value.trim();
  if (!name || !description) {
    message("Name and description cannot be blank.", true);
    return;
  }
  const start = new Date(startInput.value);
  const duration = Number(durationInput.value);
  if (!Number.isFinite(start.getTime()) || !Number.isInteger(duration) || duration < 1 || duration > 1440) {
    message("Enter a valid start time and duration.", true);
    return;
  }
  if (update((next) => {
    const item = editingId ? findClass(next, editingId) : {
      id: crypto.randomUUID(), booked: false
    };
    if (editingId && isPast(item)) throw new Error("Demo: This class has already started.");
    Object.assign(item, { name, start: start.toISOString(), duration, description });
    if (!editingId) next.classes.push(item);
  }, editingId ? "Demo class saved." : "Demo class created.")) showView("list");
});

for (const view of views) document.querySelector(`#${view}-view h1`).tabIndex = -1;
window.addEventListener("storage", (event) => {
  if (event.key === storageKey || event.key === null) load();
});
function load() {
  try {
    state = readState();
    if (localStorage.getItem(storageKey) === null) saveState(state);
    create.disabled = false;
    history.disabled = false;
    render();
    showView("list");
  } catch (error) {
    create.disabled = true;
    history.disabled = true;
    list.replaceChildren();
    message("Demo data could not be loaded or saved. Check browser storage or clear this site's data and reload.", true);
  }
}
load();
