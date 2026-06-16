const RSVP_PHONE = "5210000000000";
const WEDDING_DATE = new Date("2026-12-05T18:00:00-06:00");

const opening = document.querySelector("#opening");
const openButton = document.querySelector("#openInvitation");
const guestName = document.querySelector("#guestName");
const guestPasses = document.querySelector("#guestPasses");
const guestTable = document.querySelector("#guestTable");
const rsvpButton = document.querySelector("#rsvpButton");

function normalizeGuestId(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getGuestFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const guestId = normalizeGuestId(params.get("guest"));
  return window.GUESTS.find((guest) => guest.id === guestId);
}

function updateGuestPass() {
  const guest = getGuestFromUrl() || {
    name: "Invitado especial",
    passes: 1,
    table: "Por asignar",
  };

  guestName.textContent = guest.name;
  guestPasses.textContent = guest.passes;
  guestTable.textContent = guest.table;

  const message = `Hola Yare y Cris, confirmo mi asistencia a su boda. Mi nombre es ${guest.name} y asistiré con ${guest.passes} pase(s).`;
  rsvpButton.href = `https://wa.me/${RSVP_PHONE}?text=${encodeURIComponent(message)}`;
}

function updateCountdown() {
  const now = new Date();
  const distance = Math.max(WEDDING_DATE.getTime() - now.getTime(), 0);
  const secondsTotal = Math.floor(distance / 1000);
  const days = Math.floor(secondsTotal / 86400);
  const hours = Math.floor((secondsTotal % 86400) / 3600);
  const minutes = Math.floor((secondsTotal % 3600) / 60);
  const seconds = secondsTotal % 60;

  document.querySelector("#days").textContent = days;
  document.querySelector("#hours").textContent = hours;
  document.querySelector("#minutes").textContent = minutes;
  document.querySelector("#seconds").textContent = seconds;
}

function openInvitation() {
  document.body.classList.add("is-open");
  window.setTimeout(() => {
    opening.setAttribute("hidden", "");
    document.querySelector("#portada").scrollIntoView({ behavior: "smooth" });
  }, 460);
}

openButton.addEventListener("click", openInvitation);

updateGuestPass();
updateCountdown();
window.setInterval(updateCountdown, 1000);
