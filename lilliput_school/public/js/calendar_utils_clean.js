// nepali_calendar/public/js/calendar_utils.js

window.CalendarUtils = {
	formatDatetime(dateStr) {
		try {
			if (!dateStr) return { date: "", time: "" };

			// Handle different date formats
			const cleanDateStr = dateStr.toString().trim();

			// Check if it's a datetime with space separator
			if (cleanDateStr.includes(" ")) {
				const [date, time] = cleanDateStr.split(" ");
				return {
					date: date || "",
					time: time || "",
				};
			}
			// Check if it's a datetime with 'T' separator (ISO format)
			else if (cleanDateStr.includes("T")) {
				const [date, timeWithZone] = cleanDateStr.split("T");
				const time = timeWithZone.split("+")[0].split(".")[0]; // Remove timezone and milliseconds
				return {
					date: date || "",
					time: time || "",
				};
			}
			// Just a date
			else {
				return {
					date: cleanDateStr,
					time: "",
				};
			}
		} catch (e) {
			console.error("Error formatting datetime:", e, "Input:", dateStr);
			return { date: "", time: "" };
		}
	},

	updateDisplay($displayEl, adDate, bsDate, isBsMode) {
		try {
			const display = isBsMode ? adDate : bsDate;
			$displayEl.text(display || "");
		} catch (e) {
			console.error("Error updating display:", e);
			$displayEl.text("Display Error");
		}
	},
};
