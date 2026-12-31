(() => {
    "use strict";

    const MONTHS = [
        "Baisakh", "Jestha", "Ashar", "Shrawan",
        "Bhadra", "Ashoj", "Kartik", "Mangsir",
        "Poush", "Magh", "Falgun", "Chaitra"
    ];

    let activeInput = null;
    let selectedDate = null;
    let viewYear = 2083;
    let viewMonth = 4;

    function pad(value) {
        return String(value).padStart(2, "0");
    }

    function parseDate(value) {
        const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);

        if (!match) {
            const today = NepaliFunctions.BS.GetCurrentDate();
            return {
                year: today.year,
                month: today.month,
                day: today.day
            };
        }

        return {
            year: Number(match[1]),
            month: Number(match[2]),
            day: Number(match[3])
        };
    }

    function getFirstWeekday(year, month) {
        const fullDay = NepaliFunctions.BS.GetFullDay({
            year,
            month,
            day: 1
        });

        return NepaliFunctions.AD.GetDays().indexOf(fullDay);
    }

    function closeCalendar() {
        document.querySelector(".lilliput-bs-calendar")?.remove();
        activeInput = null;
    }

    function renderCalendar() {
        document.querySelector(".lilliput-bs-calendar")?.remove();

        const popup = document.createElement("div");
        popup.className = "lilliput-bs-calendar";

        popup.innerHTML = `
            <div class="lilliput-bs-header">
                <button type="button" class="lilliput-bs-arrow previous">‹</button>

                <select class="lilliput-bs-month">
                    ${MONTHS.map((month, index) =>
                        `<option value="${index + 1}" ${
                            index + 1 === viewMonth ? "selected" : ""
                        }>${month}</option>`
                    ).join("")}
                </select>

                <select class="lilliput-bs-year">
                    ${Array.from({ length: 101 }, (_, index) => 2000 + index)
                        .map(year =>
                            `<option value="${year}" ${
                                year === viewYear ? "selected" : ""
                            }>${year}</option>`
                        ).join("")}
                </select>

                <button type="button" class="lilliput-bs-arrow next">›</button>
            </div>

            <div class="lilliput-bs-weekdays">
                <span>S</span>
                <span>M</span>
                <span>T</span>
                <span>W</span>
                <span>T</span>
                <span>F</span>
                <span>S</span>
            </div>

            <div class="lilliput-bs-days"></div>

            <div class="lilliput-bs-footer">
                <button type="button" class="lilliput-bs-cancel">Cancel</button>
                <button type="button" class="lilliput-bs-apply">Apply</button>
            </div>
        `;

        document.body.appendChild(popup);

        const inputRect = activeInput.getBoundingClientRect();

        popup.style.top =
            `${window.scrollY + inputRect.bottom + 8}px`;

        popup.style.left =
            `${window.scrollX + inputRect.left}px`;

        const daysContainer = popup.querySelector(".lilliput-bs-days");
        const firstWeekday = getFirstWeekday(viewYear, viewMonth);
        const daysInMonth =
            NepaliFunctions.BS.GetDaysInMonth(viewYear, viewMonth);

        for (let index = 0; index < firstWeekday; index++) {
            const empty = document.createElement("span");
            empty.className = "empty";
            daysContainer.appendChild(empty);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = day;
            button.dataset.day = day;

            const isSelected =
                selectedDate &&
                selectedDate.year === viewYear &&
                selectedDate.month === viewMonth &&
                selectedDate.day === day;

            const today = NepaliFunctions.BS.GetCurrentDate();

            const isToday =
                today.year === viewYear &&
                today.month === viewMonth &&
                today.day === day;

            if (isSelected) button.classList.add("selected");
            if (isToday) button.classList.add("today");

            button.addEventListener("click", () => {
                selectedDate = {
                    year: viewYear,
                    month: viewMonth,
                    day
                };

                renderCalendar();
            });

            daysContainer.appendChild(button);
        }

        popup.querySelector(".previous").addEventListener("click", () => {
            viewMonth--;

            if (viewMonth < 1) {
                viewMonth = 12;
                viewYear--;
            }

            renderCalendar();
        });

        popup.querySelector(".next").addEventListener("click", () => {
            viewMonth++;

            if (viewMonth > 12) {
                viewMonth = 1;
                viewYear++;
            }

            renderCalendar();
        });

        popup.querySelector(".lilliput-bs-month")
            .addEventListener("change", event => {
                viewMonth = Number(event.target.value);
                renderCalendar();
            });

        popup.querySelector(".lilliput-bs-year")
            .addEventListener("change", event => {
                viewYear = Number(event.target.value);
                renderCalendar();
            });

        popup.querySelector(".lilliput-bs-cancel")
            .addEventListener("click", closeCalendar);

        popup.querySelector(".lilliput-bs-apply")
            .addEventListener("click", () => {
                if (!selectedDate || !activeInput) return;

                activeInput.value =
                    `${selectedDate.year}-${pad(selectedDate.month)}-${pad(selectedDate.day)}`;

                activeInput.dispatchEvent(
                    new Event("change", { bubbles: true })
                );

                closeCalendar();
            });
    }

    function openCalendar(input) {
        activeInput = input;

        const current = parseDate(input.value);

        selectedDate = { ...current };
        viewYear = current.year;
        viewMonth = current.month;

        renderCalendar();
    }

    function prepareInput(input) {
        if (input.dataset.lilliputBsReady === "1") return;

        input.dataset.lilliputBsReady = "1";

        try {
            input.NepaliDatePicker("destroy");
        } catch (error) {
            console.debug("Original picker destroy skipped:", error);
        }

        input.addEventListener("focus", event => {
            event.preventDefault();
            openCalendar(input);
        });

        input.addEventListener("click", event => {
            event.preventDefault();
            openCalendar(input);
        });
    }

    const observer = new MutationObserver(() => {
        document
            .querySelectorAll(".lilliput-bs-input")
            .forEach(prepareInput);
    });

    function removeOriginalPicker() {
        document
            .querySelectorAll(".ndp-container")
            .forEach((picker) => picker.remove());
    }

    function handleBsInput(event) {
        const input = event.target.closest(".lilliput-bs-input");

        if (!input) return;

        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();

        removeOriginalPicker();
        openCalendar(input);
    }

    function start() {
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        document
            .querySelectorAll(".lilliput-bs-input")
            .forEach(prepareInput);

        /*
         * Capture the event before the shared Nepali picker receives it.
         * This applies only to the Lilliput BS input.
         */
        document.addEventListener(
            "pointerdown",
            handleBsInput,
            true
        );

        document.addEventListener(
            "click",
            handleBsInput,
            true
        );
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();
