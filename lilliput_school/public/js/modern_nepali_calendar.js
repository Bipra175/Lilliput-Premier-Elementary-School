(() => {
    "use strict";

    const MONTH_NUMBERS = {
        Baisakh: "01",
        Jestha: "02",
        Ashar: "03",
        Shrawan: "04",
        Bhadra: "05",
        Ashoj: "06",
        Kartik: "07",
        Mangsir: "08",
        Poush: "09",
        Magh: "10",
        Falgun: "11",
        Chaitra: "12",
    };

    function closePickerSafely(container, input) {
        const focusTarget = document.createElement("button");

        focusTarget.type = "button";
        focusTarget.tabIndex = -1;
        focusTarget.style.position = "fixed";
        focusTarget.style.opacity = "0";
        focusTarget.style.pointerEvents = "none";

        document.body.appendChild(focusTarget);
        focusTarget.focus();

        if (input) {
            input.blur();
        }

        window.setTimeout(() => {
            focusTarget.remove();

            if (container && container.isConnected) {
                container.remove();
            }
        }, 350);
    }

    function getDisplayedMonthAndYear(container) {
        const headerText = container
            .querySelector(".ndp-header-display")
            ?.textContent
            ?.trim();

        if (!headerText) return null;

        const parts = headerText.split(/\s+/);

        if (parts.length < 2) return null;

        const monthName = parts[0];
        const year = parts[parts.length - 1];
        const month = MONTH_NUMBERS[monthName];

        if (!month || !/^\d{4}$/.test(year)) {
            return null;
        }

        return { monthName, month, year };
    }

    function enhanceHeader(container) {
        const display = container.querySelector(".ndp-header-display");
        const date = getDisplayedMonthAndYear(container);

        if (!display || !date) return;

        const expectedKey = `${date.monthName}-${date.year}`;

        if (display.dataset.lilliputHeaderKey === expectedKey) {
            return;
        }

        display.dataset.lilliputHeaderKey = expectedKey;
        display.innerHTML = `
            <span class="lilliput-month-pill">
                ${date.monthName}
                <span class="lilliput-pill-arrow">⌄</span>
            </span>
            <span class="lilliput-year-pill">
                ${date.year}
                <span class="lilliput-pill-arrow">⌄</span>
            </span>
        `;
    }

    function addFooter(container) {
        if (container.querySelector(".lilliput-calendar-footer")) {
            return;
        }

        const footer = document.createElement("div");
        footer.className = "lilliput-calendar-footer";

        const cancelButton = document.createElement("button");
        cancelButton.type = "button";
        cancelButton.className = "lilliput-calendar-cancel";
        cancelButton.textContent = "Cancel";

        const applyButton = document.createElement("button");
        applyButton.type = "button";
        applyButton.className = "lilliput-calendar-apply";
        applyButton.textContent = "Apply";
        applyButton.disabled = !container._lilliputPendingCell;

        cancelButton.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();

            closePickerSafely(
                container,
                container._lilliputInput
            );
        });

        applyButton.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();

            const pendingCell = container._lilliputPendingCell;

            if (!pendingCell || !pendingCell.isConnected) {
                return;
            }

            /*
             * Allow one native date click.
             * The original date-picker will then:
             * 1. update the BS input,
             * 2. run the Lilliput conversion,
             * 3. close itself correctly.
             */
            container._lilliputAllowNativeSelection = true;
            pendingCell.click();
        });

        footer.append(cancelButton, applyButton);
        container.appendChild(footer);
    }

    function installDateSelection(container) {
        if (container.dataset.lilliputSelectionInstalled === "1") {
            return;
        }

        container.dataset.lilliputSelectionInstalled = "1";

        container.addEventListener(
            "click",
            (event) => {
                if (container._lilliputAllowNativeSelection) {
                    container._lilliputAllowNativeSelection = false;
                    return;
                }

                const cell = event.target.closest(
                    "td[data-bs-day]:not(.ndp-disabled)"
                );

                if (!cell || !container.contains(cell)) {
                    return;
                }

                event.preventDefault();
                event.stopPropagation();
                event.stopImmediatePropagation();

                container
                    .querySelectorAll(
                        ".ndp-table td.ndp-selected"
                    )
                    .forEach((item) => {
                        item.classList.remove("ndp-selected");
                    });

                cell.classList.add("ndp-selected");
                container._lilliputPendingCell = cell;

                const applyButton = container.querySelector(
                    ".lilliput-calendar-apply"
                );

                if (applyButton) {
                    applyButton.disabled = false;
                }
            },
            true
        );
    }

    function enhanceContainer(container) {
        if (!(container instanceof HTMLElement)) return;

        container.classList.add("lilliput-modern-calendar");

        if (!container._lilliputInput) {
            const focusedElement = document.activeElement;

            if (
                focusedElement instanceof HTMLInputElement &&
                (
                    focusedElement.classList.contains(
                        "lilliput-bs-input"
                    ) ||
                    focusedElement.offsetParent !== null
                )
            ) {
                container._lilliputInput = focusedElement;
            }
        }

        enhanceHeader(container);
        installDateSelection(container);
        addFooter(container);
    }

    function enhanceExistingCalendars() {
        document
            .querySelectorAll(".ndp-container")
            .forEach(enhanceContainer);
    }

    const observer = new MutationObserver(() => {
        enhanceExistingCalendars();
    });

    function start() {
        observer.observe(document.body, {
            childList: true,
            subtree: true,
        });

        enhanceExistingCalendars();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();
