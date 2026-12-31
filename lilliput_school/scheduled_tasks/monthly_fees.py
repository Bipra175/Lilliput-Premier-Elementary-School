import frappe
from frappe.utils import get_first_day, get_last_day, getdate, today


def check_monthly_fee_candidates():
    """
    Read-only check for Lilliput monthly fee generation.

    This function does not create, update, submit, cancel,
    or delete any document.
    """

    run_date = getdate(today())
    month_start = get_first_day(run_date)
    month_end = get_last_day(run_date)

    result = {
        "run_date": str(run_date),
        "month_start": str(month_start),
        "month_end": str(month_end),
        "checked": 0,
        "eligible": [],
        "already_created": [],
        "skipped": [],
    }

    enrollments = frappe.get_all(
        "Program Enrollment",
        filters={"docstatus": 1},
        fields=[
            "name",
            "student",
            "student_name",
            "program",
            "academic_year",
            "academic_term",
        ],
        order_by="name asc",
    )

    for enrollment in enrollments:
        result["checked"] += 1

        if not enrollment.student or not enrollment.program:
            result["skipped"].append(
                {
                    "program_enrollment": enrollment.name,
                    "reason": "Student or Program is missing",
                }
            )
            continue



        student_enabled = frappe.db.get_value(
            "Student",
            enrollment.student,
            "enabled",
        )

        if not student_enabled:
            result["skipped"].append(
                {
                    "program_enrollment": enrollment.name,
                    "student": enrollment.student,
                    "student_name": enrollment.student_name,
                    "reason": "Student is disabled",
                }
            )
            continue

        structure_filters = {
            "docstatus": 1,
            "program": enrollment.program,
            "academic_year": enrollment.academic_year,
        }

        if enrollment.academic_term:
            structure_filters["academic_term"] = enrollment.academic_term

        fee_structure = frappe.db.get_value(
            "Fee Structure",
            structure_filters,
            "name",
            order_by="modified desc",
        )

        if not fee_structure:
            result["skipped"].append(
                {
                    "program_enrollment": enrollment.name,
                    "student": enrollment.student,
                    "student_name": enrollment.student_name,
                    "reason": "No matching submitted Fee Structure",
                }
            )
            continue

        existing_fee = frappe.db.get_value(
            "Fees",
            {
                "student": enrollment.student,
                "program_enrollment": enrollment.name,
                "fee_structure": fee_structure,
                "posting_date": ["between", [month_start, month_end]],
                "docstatus": ["!=", 2],
            },
            "name",
        )

        if existing_fee:
            result["already_created"].append(
                {
                    "program_enrollment": enrollment.name,
                    "student": enrollment.student,
                    "student_name": enrollment.student_name,
                    "fee_structure": fee_structure,
                    "existing_fee": existing_fee,
                }
            )
            continue

        result["eligible"].append(
            {
                "program_enrollment": enrollment.name,
                "student": enrollment.student,
                "student_name": enrollment.student_name,
                "program": enrollment.program,
                "academic_year": enrollment.academic_year,
                "academic_term": enrollment.academic_term,
                "fee_structure": fee_structure,
            }
        )

    return result



def create_test_monthly_fee_draft(
    program_enrollment,
    posting_date,
    due_date,
):
    """
    Create one draft Fees document for controlled testing only.

    This function:
    - requires one specific Program Enrollment;
    - creates only a Draft;
    - does not submit;
    - does not create accounting entries;
    - does not send SMS.
    """

    enrollment = frappe.get_doc(
        "Program Enrollment",
        program_enrollment,
    )

    if enrollment.docstatus != 1:
        frappe.throw("Program Enrollment must be submitted.")

    if not frappe.db.get_value(
        "Student",
        enrollment.student,
        "enabled",
    ):
        frappe.throw("Student is disabled.")

    structure_filters = {
        "docstatus": 1,
        "program": enrollment.program,
        "academic_year": enrollment.academic_year,
    }

    if enrollment.academic_term:
        structure_filters["academic_term"] = enrollment.academic_term

    fee_structure_name = frappe.db.get_value(
        "Fee Structure",
        structure_filters,
        "name",
        order_by="modified desc",
    )

    if not fee_structure_name:
        frappe.throw("No matching submitted Fee Structure found.")

    month_start = frappe.utils.get_first_day(posting_date)
    month_end = frappe.utils.get_last_day(posting_date)

    existing_fee = frappe.db.exists(
        "Fees",
        {
            "student": enrollment.student,
            "program_enrollment": enrollment.name,
            "fee_structure": fee_structure_name,
            "posting_date": ["between", [month_start, month_end]],
            "docstatus": ["!=", 2],
        },
    )

    if existing_fee:
        frappe.throw(
            f"Fee already exists: {existing_fee}"
        )

    structure = frappe.get_doc(
        "Fee Structure",
        fee_structure_name,
    )

    fee = frappe.new_doc("Fees")
    fee.student = enrollment.student
    fee.company = structure.company
    fee.posting_date = posting_date
    fee.due_date = due_date
    fee.program_enrollment = enrollment.name
    fee.program = enrollment.program
    fee.academic_year = enrollment.academic_year
    fee.academic_term = enrollment.academic_term
    fee.fee_structure = structure.name
    fee.receivable_account = structure.receivable_account
    fee.income_account = frappe.db.get_value(
        "Company",
        structure.company,
        "default_income_account",
    )
    fee.cost_center = structure.cost_center

    for component in structure.components:
        fee.append(
            "components",
            {
                "fees_category": component.fees_category,
                "description": component.description,
                "amount": component.amount,
                "item": component.item,
                "discount": component.discount,
                "total": component.total,
            },
        )

    fee.insert(ignore_permissions=True)

    return {
        "name": fee.name,
        "docstatus": fee.docstatus,
        "student": fee.student,
        "posting_date": str(fee.posting_date),
        "due_date": str(fee.due_date),
        "grand_total": fee.grand_total,
    }

def generate_monthly_fee_drafts(posting_date, due_date):
    """
    Create Draft Fees for all eligible submitted Program Enrollments.

    Existing Fees for the same month are skipped.
    No Fee is submitted, so no accounting entry or payment request is created.
    """

    result = {
        "posting_date": posting_date,
        "due_date": due_date,
        "checked": 0,
        "created": [],
        "already_created": [],
        "skipped": [],
        "errors": [],
    }

    enrollments = frappe.get_all(
        "Program Enrollment",
        filters={"docstatus": 1},
        fields=[
            "name",
            "student",
            "student_name",
            "program",
            "academic_year",
            "academic_term",
        ],
        order_by="name asc",
    )

    month_start = frappe.utils.get_first_day(posting_date)
    month_end = frappe.utils.get_last_day(posting_date)

    for enrollment in enrollments:
        result["checked"] += 1

        if not enrollment.student or not enrollment.program:
            result["skipped"].append(
                {
                    "program_enrollment": enrollment.name,
                    "reason": "Student or Program is missing",
                }
            )
            continue

        student_enabled = frappe.db.get_value(
            "Student",
            enrollment.student,
            "enabled",
        )

        if not student_enabled:
            result["skipped"].append(
                {
                    "program_enrollment": enrollment.name,
                    "student": enrollment.student,
                    "student_name": enrollment.student_name,
                    "reason": "Student is disabled",
                }
            )
            continue

        structure_filters = {
            "docstatus": 1,
            "program": enrollment.program,
            "academic_year": enrollment.academic_year,
        }

        if enrollment.academic_term:
            structure_filters["academic_term"] = enrollment.academic_term

        fee_structure = frappe.db.get_value(
            "Fee Structure",
            structure_filters,
            "name",
            order_by="modified desc",
        )

        if not fee_structure:
            result["skipped"].append(
                {
                    "program_enrollment": enrollment.name,
                    "student": enrollment.student,
                    "student_name": enrollment.student_name,
                    "reason": "No matching submitted Fee Structure",
                }
            )
            continue

        existing_fee = frappe.db.get_value(
            "Fees",
            {
                "student": enrollment.student,
                "program_enrollment": enrollment.name,
                "fee_structure": fee_structure,
                "posting_date": ["between", [month_start, month_end]],
                "docstatus": ["!=", 2],
            },
            "name",
        )

        if existing_fee:
            result["already_created"].append(
                {
                    "program_enrollment": enrollment.name,
                    "student": enrollment.student,
                    "student_name": enrollment.student_name,
                    "existing_fee": existing_fee,
                }
            )
            continue

        try:
            created_fee = create_test_monthly_fee_draft(
                program_enrollment=enrollment.name,
                posting_date=posting_date,
                due_date=due_date,
            )

            result["created"].append(created_fee)

        except Exception as error:
            result["errors"].append(
                {
                    "program_enrollment": enrollment.name,
                    "student": enrollment.student,
                    "student_name": enrollment.student_name,
                    "error": str(error),
                }
            )

    return result

def run_monthly_fee_generation():
    """
    Scheduler entry point for monthly Draft Fee generation.

    Uses the first day of the current month as the posting date
    and the tenth day as the due date.
    """

    today_date = frappe.utils.getdate()
    posting_date = frappe.utils.get_first_day(today_date)
    due_date = frappe.utils.add_days(posting_date, 9)

    result = generate_monthly_fee_drafts(
        posting_date=str(posting_date),
        due_date=str(due_date),
    )

    frappe.logger("lilliput_monthly_fees").info(result)

    return result

