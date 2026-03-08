const storyRoot = document.querySelector("[data-story]");

if (storyRoot) {
  const lines = Array.from(storyRoot.querySelectorAll(".story-line"));

  lines.forEach((line) => {
    const words = Array.from(line.querySelectorAll(".story-word"));
    const focusWords = words.filter((word) =>
      word.classList.contains("story-word--focus")
    );

    line.addEventListener("click", (event) => {
      const trigger = event.target.closest(".story-word--focus");

      if (!trigger || trigger.classList.contains("is-consumed")) {
        return;
      }

      const focusIndex = words.indexOf(trigger);
      const focusOrder = focusWords.indexOf(trigger);
      const nextFocus = focusWords[focusOrder + 1] ?? null;
      const nextFocusIndex = nextFocus ? words.indexOf(nextFocus) : words.length;

      for (let index = focusIndex; index < nextFocusIndex; index += 1) {
        const word = words[index];

        if (!word.classList.contains("story-word--focus")) {
          word.classList.add("is-unblurred");
        }
      }

      trigger.classList.add("is-consumed");

      if (!nextFocus) {
        line.classList.add("is-fully-revealed");
      }
    });
  });
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const supportsHeavyScroll = window.matchMedia("(pointer: fine)");

if (supportsHeavyScroll.matches && !prefersReducedMotion.matches) {
  document.documentElement.classList.add("has-heavy-scroll");
}

const weekCounterRoot = document.querySelector("[data-week-counter]");
let weeksRemainingValue = 52;

if (weekCounterRoot) {
  const remainingNode = weekCounterRoot.querySelector("[data-weeks-remaining]");

  const getIsoWeek = (date) => {
    const utcDate = new Date(
      Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
    );
    const day = utcDate.getUTCDay() || 7;

    utcDate.setUTCDate(utcDate.getUTCDate() + 4 - day);

    const yearStart = new Date(Date.UTC(utcDate.getUTCFullYear(), 0, 1));
    const weekNumber = Math.ceil(((utcDate - yearStart) / 86400000 + 1) / 7);

    return Math.min(Math.max(weekNumber, 1), 52);
  };

  const currentWeek = getIsoWeek(new Date());
  const weeksPassed = Math.max(currentWeek - 1, 0);
  const weeksRemaining = Math.max(52 - weeksPassed, 1);
  weeksRemainingValue = weeksRemaining;

  if (remainingNode) {
    remainingNode.textContent = String(weeksRemaining);
  }
}

const modalRoot = document.querySelector("[data-availability-modal]");
const modalOpeners = document.querySelectorAll("[data-open-availability]");
const modalClosers = document.querySelectorAll("[data-close-availability]");
const modalWeeksRemaining = document.querySelector("[data-modal-weeks-remaining]");
const calendarMonthNode = document.querySelector("[data-calendar-month]");
const calendarGridNode = document.querySelector("[data-calendar-grid]");
const calendarSelectionNode = document.querySelector("[data-calendar-selection]");
const selectedDates = new Set();

if (modalWeeksRemaining) {
  modalWeeksRemaining.textContent = String(weeksRemainingValue);
}

if (calendarMonthNode && calendarGridNode) {
  const now = new Date();
  const monthLabel = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(now);

  calendarMonthNode.textContent =
    monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1);

  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const leadingEmptyDays = firstDay.getDay();
  const totalDays = lastDay.getDate();
  const formatter = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
  });

  const updateCalendarSelection = () => {
    if (!calendarSelectionNode) {
      return;
    }

    const sortedLabels = Array.from(selectedDates).sort((left, right) =>
      left.localeCompare(right)
    );

    if (sortedLabels.length === 0) {
      calendarSelectionNode.textContent = "Nenhuma data selecionada.";
      return;
    }

    calendarSelectionNode.textContent =
      sortedLabels.length === 1
        ? `Data escolhida: ${sortedLabels[0]}.`
        : `Datas escolhidas: ${sortedLabels.join(", ")}.`;
  };

  for (let index = 0; index < leadingEmptyDays; index += 1) {
    const emptyCell = document.createElement("span");
    emptyCell.className = "availability-calendar__day is-empty";
    emptyCell.setAttribute("aria-hidden", "true");
    calendarGridNode.append(emptyCell);
  }

  for (let day = 1; day <= totalDays; day += 1) {
    const cell = document.createElement("button");
    const date = new Date(year, month, day);
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const midnight = new Date(year, month, day);
    midnight.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const isPast = midnight < today;
    const isToday =
      day === now.getDate() &&
      month === now.getMonth() &&
      year === now.getFullYear();
    const dateKey = formatter.format(date);

    cell.className = "availability-calendar__day";
    cell.type = "button";
    cell.textContent = String(day);
    cell.setAttribute("aria-label", dateKey);

    if (isWeekend) {
      cell.classList.add("is-weekend");
    }

    if (isPast) {
      cell.classList.add("is-past");
    }

    if (isToday) {
      cell.classList.add("is-today");
    }

    if (!isWeekend || isPast) {
      cell.disabled = true;
      cell.setAttribute("aria-disabled", "true");
    } else {
      cell.addEventListener("click", () => {
        if (selectedDates.has(dateKey)) {
          selectedDates.delete(dateKey);
          cell.classList.remove("is-selected");
          cell.setAttribute("aria-pressed", "false");
        } else {
          selectedDates.add(dateKey);
          cell.classList.add("is-selected");
          cell.setAttribute("aria-pressed", "true");
        }

        updateCalendarSelection();
      });
    }

    calendarGridNode.append(cell);
  }

  updateCalendarSelection();
}

if (modalRoot) {
  const openModal = () => {
    modalRoot.classList.add("is-open");
    modalRoot.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-modal-open");
  };

  const closeModal = () => {
    modalRoot.classList.remove("is-open");
    modalRoot.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-modal-open");
  };

  modalOpeners.forEach((opener) => {
    opener.addEventListener("click", openModal);
  });

  modalClosers.forEach((closer) => {
    closer.addEventListener("click", closeModal);
  });

  modalRoot.addEventListener("click", (event) => {
    if (event.target === modalRoot) {
      closeModal();
    }
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modalRoot.classList.contains("is-open")) {
      closeModal();
    }
  });
}
