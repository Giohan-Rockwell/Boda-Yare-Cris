const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzFOt3WMgRGzu_vhH6LoX9PBu0YYiwJFbhHrWyXp7EA6hUjEiZpwSSirFpyAUQVMM_Jhw/exec";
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

function getGuestIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return String(params.get("guest") || "").trim();
}

function getGuestFromUrl() {
  const guestId = normalizeGuestId(getGuestIdFromUrl());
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

function createRsvpModal() {
  const modal = document.createElement("div");
  modal.className = "rsvp-modal";
  modal.id = "rsvp-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="rsvp-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="rsvp-modal-title">
      <button class="rsvp-modal__close" type="button" aria-label="Cerrar formulario">×</button>
      <h2 id="rsvp-modal-title">Confirma tu asistencia</h2>
      <form class="rsvp-form" novalidate>
        <label for="rsvp-name">Nombre completo</label>
        <input id="rsvp-name" name="name" type="text" autocomplete="name" required>

        <label for="rsvp-message">Mensaje para los novios <span>(opcional)</span></label>
        <textarea id="rsvp-message" name="message" rows="4"></textarea>

        <p class="rsvp-form__status" role="status" aria-live="polite"></p>

        <div class="rsvp-form__actions">
          <button class="rsvp-form__cancel" type="button">Cancelar</button>
          <button class="rsvp-form__submit" type="submit">Enviar confirmación</button>
        </div>
      </form>
    </div>
  `;
  document.body.append(modal);
  return modal;
}

const rsvpModal = createRsvpModal();
const rsvpForm = rsvpModal.querySelector(".rsvp-form");
const rsvpNameInput = rsvpModal.querySelector("#rsvp-name");
const rsvpMessageInput = rsvpModal.querySelector("#rsvp-message");
const rsvpFormStatus = rsvpModal.querySelector(".rsvp-form__status");
const rsvpSubmitButton = rsvpModal.querySelector(".rsvp-form__submit");
const rsvpCloseButton = rsvpModal.querySelector(".rsvp-modal__close");
const rsvpCancelButton = rsvpModal.querySelector(".rsvp-form__cancel");
let selectedRsvpResponse = "";
let rsvpCloseTimer;

function openRsvpModal(response) {
  window.clearTimeout(rsvpCloseTimer);
  selectedRsvpResponse = response === "yes" ? "Sí asistiré" : "No podré asistir";
  rsvpForm.reset();
  rsvpFormStatus.textContent = "";
  rsvpFormStatus.dataset.state = "";
  rsvpSubmitButton.disabled = false;
  rsvpModal.hidden = false;
  document.body.classList.add("rsvp-modal-open");
  rsvpNameInput.focus();
}

function closeRsvpModal() {
  window.clearTimeout(rsvpCloseTimer);
  rsvpModal.hidden = true;
  document.body.classList.remove("rsvp-modal-open");
  selectedRsvpResponse = "";
}

async function submitRsvp() {
  const name = rsvpNameInput.value.trim();
  const guestIdFromUrl = getGuestIdFromUrl();
  const guest = getGuestFromUrl();

  if (!name) {
    rsvpFormStatus.textContent = "Por favor escribe tu nombre.";
    rsvpFormStatus.dataset.state = "error";
    rsvpNameInput.focus();
    return;
  }

  const payload = {
    guestId: guestIdFromUrl || "manual",
    name,
    passes: guest?.passes || "",
    response: selectedRsvpResponse,
    message: rsvpMessageInput.value.trim(),
    userAgent: navigator.userAgent,
  };

  rsvpSubmitButton.disabled = true;
  rsvpFormStatus.textContent = "Registrando respuesta...";
  rsvpFormStatus.dataset.state = "loading";

  try {
    const result = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(payload),
    });

    if (!result.ok) {
      throw new Error(`Google Apps Script respondió con estado ${result.status}.`);
    }

    rsvpFormStatus.textContent = "Gracias, tu confirmación fue registrada.";
    rsvpFormStatus.dataset.state = "success";
    rsvpCloseTimer = window.setTimeout(closeRsvpModal, 2000);
  } catch (error) {
    console.error("No se pudo registrar el RSVP:", error);
    rsvpSubmitButton.disabled = false;
    rsvpFormStatus.textContent = "No pudimos registrar tu respuesta. Intenta nuevamente.";
    rsvpFormStatus.dataset.state = "error";
  }
}

document.querySelector("#openInvitation")?.addEventListener("click", () => {
  scrollToSection("#countdown-section");
});

document.querySelector("#countdownNext")?.addEventListener("click", () => {
  scrollToSection("#venue-section");
});

document.querySelectorAll(".rsvp-click").forEach((button) => {
  button.addEventListener("click", () => {
    openRsvpModal(button.dataset.rsvp);
  });
});

rsvpForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitRsvp();
});

rsvpCloseButton.addEventListener("click", closeRsvpModal);
rsvpCancelButton.addEventListener("click", closeRsvpModal);

rsvpModal.addEventListener("click", (event) => {
  if (event.target === rsvpModal) {
    closeRsvpModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !rsvpModal.hidden) {
    closeRsvpModal();
  }
});

updateCountdown();
observeSections();
window.setInterval(updateCountdown, 1000);
