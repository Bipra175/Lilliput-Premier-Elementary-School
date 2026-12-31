console.log("===== LILLIPUT NEPALI CALENDAR LOADED =====");

// Preserve the clean .24 calendar objects loaded through lilliput_school.
// The shared nepali_calendar app loads later and overwrites these objects,
// so restore the clean versions after all application scripts have loaded.
const lilliputCleanCalendarUtils = window.CalendarUtils;
const lilliputCleanCalendarToggle = window.CalendarToggle;

setTimeout(() => {
    if (lilliputCleanCalendarUtils) {
        window.CalendarUtils = lilliputCleanCalendarUtils;
    }

    if (lilliputCleanCalendarToggle) {
        window.CalendarToggle = lilliputCleanCalendarToggle;
    }

    console.log("===== LILLIPUT CLEAN CALENDAR RESTORED =====");
}, 0);


function open_bs_picker(frm, bs_field, ad_field) {
    let d = new frappe.ui.Dialog({
        title: "Nepali Calendar",
        fields: [
            {
                label: "Year",
                fieldname: "year",
                fieldtype: "Select",
                options: "2082\n2083",
                default: "2082"
            },
            {
                label: "Month",
                fieldname: "month",
                fieldtype: "Select",
                options: "01 - Baisakh\n02 - Jestha\n03 - Ashar\n04 - Shrawan\n05 - Bhadra\n06 - Ashwin\n07 - Kartik\n08 - Mangsir\n09 - Poush\n10 - Magh\n11 - Falgun\n12 - Chaitra",
                default: "01 - Baisakh"
            },
            {
                label: "Day",
                fieldname: "day",
                fieldtype: "Select",
                options: "01\n02\n03\n04\n05\n06\n07\n08\n09\n10\n11\n12\n13\n14\n15\n16\n17\n18\n19\n20\n21\n22\n23\n24\n25\n26\n27\n28\n29\n30\n31\n32",
                default: "01"
            }
        ],
        primary_action_label: "Set Date",
        primary_action(values) {
            let month = values.month.split(" ")[0];
            let bs_date = `${values.year}-${month}-${values.day}`;

            frm.set_value(bs_field, bs_date);

            // temporary conversion test
            if (bs_date === "2082-01-01") {
                frm.set_value(ad_field, "2025-04-14");
            }

            if (bs_date === "2082-12-30") {
                frm.set_value(ad_field, "2026-04-13");
            }

            d.hide();
        }
    });

    d.show();
}

function attach_bs_picker(frm, bs_field, ad_field) {
    let field = frm.fields_dict[bs_field];
    if (!field || !field.$input) return;

    field.$input.attr("placeholder", "Click to select BS date");
    field.$input.css("cursor", "pointer");

    field.$input.off("click.bs_picker").on("click.bs_picker", function () {
        open_bs_picker(frm, bs_field, ad_field);
    });
}

frappe.ui.form.on("Academic Year", {
    refresh(frm) {
        attach_bs_picker(frm, "custom_year_start_date_bs", "year_start_date");
        attach_bs_picker(frm, "custom_year_end_date_bs", "year_end_date");
    },

    custom_year_start_date_bs(frm) {
        if (frm.doc.custom_year_start_date_bs === "2082-01-01") {
            frm.set_value("year_start_date", "2025-04-14");
        }
    },

    custom_year_end_date_bs(frm) {
        if (frm.doc.custom_year_end_date_bs === "2082-12-30") {
            frm.set_value("year_end_date", "2026-04-13");
        }
    }
});
