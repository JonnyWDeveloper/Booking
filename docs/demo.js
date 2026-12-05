"use strict";

const storageKey = "booking-demo-selections-v1";
const cards = Array.from(document.querySelectorAll(".class-card"));
const filter = document.querySelector("#booked-only");
const emptyMessage = document.querySelector("#empty-bookings");
const statusMessage = document.querySelector("#booking-status");
const classIds = new Set(cards.map((card) => card.dataset.classId));
let bookings = new Set();
let storageAvailable = false;

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}

function readBookings() {
  const saved = localStorage.getItem(storageKey);
  if (saved === null) return new Set();

  const parsed = JSON.parse(saved);
  if (!Array.isArray(parsed) || parsed.some((id) => typeof id !== "string")) {
    throw new Error("Invalid saved booking data");
  }
  return new Set(parsed.filter((id) => classIds.has(id)));
}

function render() {
  for (const card of cards) {
    const booked = bookings.has(card.dataset.classId);
    const button = card.querySelector(".booking-button");
    const name = card.querySelector("h3").textContent;
    card.hidden = filter.checked && !booked;
    button.disabled = !storageAvailable;
    button.textContent = booked ? "Cancel demo booking" : "Book demo class";
    button.setAttribute("aria-label", `${booked ? "Cancel demo booking for" : "Book demo class"} ${name}`);
    button.classList.toggle("booked", booked);
  }
  filter.disabled = !storageAvailable;
  emptyMessage.hidden = !filter.checked || cards.some((card) => !card.hidden);
}

function loadBookings() {
  try {
    bookings = readBookings();
    storageAvailable = true;
    showStatus("");
  } catch (error) {
    storageAvailable = false;
    showStatus("Saved bookings could not be read. Check your browser storage settings or clear this site's data and reload.", true);
  }
  render();
}

for (const card of cards) {
  card.querySelector(".booking-button").addEventListener("click", () => {
    const id = card.dataset.classId;
    const name = card.querySelector("h3").textContent;
    try {
      const updated = readBookings();
      const wasBooked = updated.has(id);
      if (wasBooked) updated.delete(id);
      else updated.add(id);
      localStorage.setItem(storageKey, JSON.stringify([...updated]));
      bookings = updated;
      if (wasBooked && filter.checked) filter.focus();
      render();
      showStatus(`${name} ${wasBooked ? "removed from" : "added to"} your demo bookings.`);
    } catch (error) {
      showStatus("Your change could not be saved. Check your browser storage settings and try again.", true);
    }
  });
}

filter.addEventListener("change", render);
window.addEventListener("storage", (event) => {
  if (event.key === storageKey || event.key === null) loadBookings();
});
loadBookings();
