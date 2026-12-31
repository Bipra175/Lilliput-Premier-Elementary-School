// Lilliput-only Nepali calendar control.
// Uses canonical ERPNext values from frm.doc to prevent repeated conversion.

window.CalendarToggle = {
	setupNepaliDateField(frm, $wrapper, isDatetime) {
		const { formatDatetime, updateDisplay } = window.CalendarUtils;

		let $controlWrapper = $wrapper.find(".control-input-wrapper");

		if (!$controlWrapper.length) {
			$controlWrapper = $wrapper.hasClass("frappe-control")
				? $wrapper
				: $wrapper.find(".frappe-control");
		}

		if (!$controlWrapper.length) return;

		const $originalInput = $controlWrapper.find("input[data-fieldtype]");
		if (!$originalInput.length) return;

		const fieldname =
			$wrapper.attr("data-fieldname") ||
			$controlWrapper.closest(".frappe-control").attr("data-fieldname");

		if ($controlWrapper.find(".lilliput-bs-input").length) return;

		const $bsInput = $(
			`<input
				type="text"
				class="${$originalInput.attr("class")} lilliput-bs-input"
				style="display:none;"
			/>`
		);

		const $altDateDisplay = $(
			'<div class="nepali-date-display text-muted small mt-1" style="display:none;"></div>'
		);

		$bsInput.insertAfter($originalInput);
		$controlWrapper.append($altDateDisplay);

		function getCanonicalAdValue() {
			if (fieldname && frm.doc) {
				return frm.doc[fieldname] || "";
			}

			return $originalInput.val() || "";
		}

		function convertAdToBs() {
			const adVal = getCanonicalAdValue();

			if (!adVal) {
				$bsInput.val("");
				return;
			}

			try {
				const { date, time } = formatDatetime(adVal);
				const bsVal = window.adToBs(date);
				const fullBs = time ? `${bsVal} ${time}` : bsVal;

				$bsInput.val(fullBs);
			} catch (error) {
				console.error(
					"Lilliput AD to BS conversion error:",
					error,
					adVal
				);
			}
		}

		function convertBsToAd() {
			const bsVal = $bsInput.val();

			if (!bsVal) {
				if (fieldname) {
					frm.set_value(fieldname, "");
				} else {
					$originalInput.val("").trigger("change");
				}
				return;
			}

			try {
				const { date, time } = formatDatetime(bsVal);
				const convertedAd = window.bsToAd(date);
				const fullAd = time
					? `${convertedAd} ${time}`
					: convertedAd;

				const currentAd = getCanonicalAdValue();

				// Prevent unnecessary set_value calls and conversion loops.
				if (currentAd !== fullAd) {
					if (fieldname) {
						frm.set_value(fieldname, fullAd);
					} else {
						$originalInput.val(fullAd).trigger("change");
					}
				}
			} catch (error) {
				console.error(
					"Lilliput BS to AD conversion error:",
					error,
					bsVal
				);
			}
		}

		$originalInput.on(
			"change.lilliput_nepali_calendar",
			convertAdToBs
		);

		$bsInput.on(
			"change.lilliput_nepali_calendar",
			convertBsToAd
		);

		try {
			$bsInput.NepaliDatePicker({
				dateFormat: "YYYY-MM-DD",
				language: "english",
				miniEnglishDates: false,
				animation: "slide",
				onSelect: () => {
					$bsInput.trigger("change");
				},
			});
		} catch (error) {
			console.error(
				"Lilliput Nepali Date Picker initialization error:",
				error
			);
		}

		// Lilliput requirement: display only the BS input.
		$originalInput.hide();
		$bsInput.show();
		$altDateDisplay.hide();

		convertAdToBs();
	},
};
