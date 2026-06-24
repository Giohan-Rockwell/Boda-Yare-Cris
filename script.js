const RSVP_PHONE = "5210000000000";
const WEDDING_DATE = new Date("2026-12-05T17:00:00-06:00");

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

  return (window.GUESTS || []).find((guest) => guest.id === guestId);
}

function scrollToSection(selector) {
  document.querySelector(selector)?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

function updateCountdown() {
  const elements = {
    days: document.querySelector("#countdown-days"),
    hours: document.querySelector("#countdown-hours"),
    minutes: document.querySelector("#countdown-minutes"),
    seconds: document.querySelector("#countdown-seconds"),
  };

  if (!Object.values(elements).every(Boolean)) {
    return;
  }

  const distance = Math.max(WEDDING_DATE.getTime() - Date.now(), 0);
  const totalSeconds = Math.floor(distance / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  elements.days.textContent = days;
  elements.hours.textContent = String(hours).padStart(2, "0");
  elements.minutes.textContent = String(minutes).padStart(2, "0");
  elements.seconds.textContent = String(seconds).padStart(2, "0");
}

function observeSections() {
  const sections = document.querySelectorAll(".reveal-section");

  if (!("IntersectionObserver" in window)) {
    sections.forEach((section) => section.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 },
  );

  sections.forEach((section) => observer.observe(section));
}

function openRsvpWhatsApp(response) {
  const guestName = getGuestFromUrl()?.name || "Invitado especial";
  const message =
    response === "yes"
      ? `Hola Yare y Cris, confirmo mi asistencia a su boda. Mi nombre es ${guestName}.`
      : `Hola Yare y Cris, muchas gracias por la invitación. Lamentablemente no podré asistir. Mi nombre es ${guestName}.`;
  const url = `https://wa.me/${RSVP_PHONE}?text=${encodeURIComponent(message)}`;

  window.open(url, "_blank", "noopener");
}

document.querySelector("#openInvitation")?.addEventListener("click", () => {
  scrollToSection("#countdown-section");
});

document.querySelector("#countdownNext")?.addEventListener("click", () => {
  scrollToSection("#venue-section");
});

document.querySelectorAll(".rsvp-click").forEach((button) => {
  button.addEventListener("click", () => {
    openRsvpWhatsApp(button.dataset.rsvp);
  });
});

updateCountdown();
observeSections();
window.setInterval(updateCountdown, 1000);
