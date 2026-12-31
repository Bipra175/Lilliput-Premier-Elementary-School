frappe.ui.form.on("School Notice", {
    refresh(frm) {
        frm.toggle_display("student_group", frm.doc.send_to === "Student Group");
        frm.toggle_display("student", frm.doc.send_to === "Specific Student");
    },

    send_to(frm) {
        frm.toggle_display("student_group", frm.doc.send_to === "Student Group");
        frm.toggle_display("student", frm.doc.send_to === "Specific Student");

        if (frm.doc.send_to !== "Student Group") {
            frm.set_value("student_group", "");
        }

        if (frm.doc.send_to !== "Specific Student") {
            frm.set_value("student", "");
        }
    },

    send_sms(frm) {
        if (frm.is_new()) {
            frappe.msgprint("Please save the notice before sending SMS.");
            return;
        }

        if (frm.doc.status === "Sent") {
            frappe.msgprint("This notice has already been sent.");
            return;
        }

        frappe.confirm(
            "Send this notice to the selected parents?",
            () => {
                frappe.call({
                    method: "lilliput_school.school_notice.send_school_notice",
                    args: {
                        notice_name: frm.doc.name
                    },
                    freeze: true,
                    freeze_message: "Preparing SMS recipients...",
                    callback(r) {
                        if (!r.exc && r.message) {
                            frappe.msgprint({
                                title: "SMS Demo Completed",
                                message: `${r.message.message}<br>Recipients: ${r.message.recipients}<br>SMS Log: ${r.message.sms_log}`,
                                indicator: "green"
                            });
                            frm.reload_doc();
                        }
                    }
                });
            }
        );
    }
});
