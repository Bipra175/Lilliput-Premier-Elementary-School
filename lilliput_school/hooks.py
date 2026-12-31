app_name = "lilliput_school"
app_title = "LilliputSchool"
app_publisher = "Deskgoo"
app_description = "Custom ERP application for Lilliput Premier Elementary School"
app_email = "admin@deskgoo.com"
app_license = "mit"

# Apps
# ------------------

# required_apps = []

# Each item in the list will be shown as an app in the apps page
# add_to_apps_screen = [
# 	{
# 		"name": "lilliput_school",
# 		"logo": "/assets/lilliput_school/logo.png",
# 		"title": "LilliputSchool",
# 		"route": "/lilliput_school",
# 		"has_permission": "lilliput_school.api.permission.has_app_permission"
# 	}
# ]

# Includes in <head>
app_include_js = [
    "/assets/lilliput_school/js/calendar_utils_clean.js",
    "/assets/lilliput_school/js/calendar_toggle_clean.js",
    "/assets/lilliput_school/js/nepali_calendar.js",
    "/assets/lilliput_school/js/bs_only_calendar.js"
]

app_include_css = [
    "/assets/lilliput_school/css/nepali_calendar.css",
    "/assets/lilliput_school/css/lilliput_nepali_calendar.css",
    "/assets/lilliput_school/css/bs_only_calendar.css"
]
# ------------------

# include js, css files in header of desk.html
# app_include_css = "/assets/lilliput_school/css/lilliput_school.css"
# app_include_js = "/assets/lilliput_school/js/lilliput_school.js"

# include js, css files in header of web template
# web_include_css = "/assets/lilliput_school/css/lilliput_school.css"
# web_include_js = "/assets/lilliput_school/js/lilliput_school.js"

# include custom scss in every website theme (without file extension ".scss")
# website_theme_scss = "lilliput_school/public/scss/website"

# include js, css files in header of web form
# webform_include_js = {"doctype": "public/js/doctype.js"}
# webform_include_css = {"doctype": "public/css/doctype.css"}

# include js in page
# page_js = {"page" : "public/js/file.js"}

# include js in doctype views
doctype_js = {
    "School Notice": "public/js/school_notice.js",
}

# doctype_js = {"doctype" : "public/js/doctype.js"}
# doctype_list_js = {"doctype" : "public/js/doctype_list.js"}
# doctype_tree_js = {"doctype" : "public/js/doctype_tree.js"}
# doctype_calendar_js = {"doctype" : "public/js/doctype_calendar.js"}

# Svg Icons
# ------------------
# include app icons in desk
# app_include_icons = "lilliput_school/public/icons.svg"

# Home Pages
# ----------

# application home page (will override Website Settings)
# home_page = "login"

# website user home page (by Role)
# role_home_page = {
# 	"Role": "home_page"
# }

# Generators
# ----------

# automatically create page for each record of this doctype
# website_generators = ["Web Page"]

# automatically load and sync documents of this doctype from downstream apps
# importable_doctypes = [doctype_1]

# Jinja
# ----------

# add methods and filters to jinja environment
# jinja = {
# 	"methods": "lilliput_school.utils.jinja_methods",
# 	"filters": "lilliput_school.utils.jinja_filters"
# }

# Installation
# ------------

# before_install = "lilliput_school.install.before_install"
# after_install = "lilliput_school.install.after_install"

# Uninstallation
# ------------

# before_uninstall = "lilliput_school.uninstall.before_uninstall"
# after_uninstall = "lilliput_school.uninstall.after_uninstall"

# Integration Setup
# ------------------
# To set up dependencies/integrations with other apps
# Name of the app being installed is passed as an argument

# before_app_install = "lilliput_school.utils.before_app_install"
# after_app_install = "lilliput_school.utils.after_app_install"

# Integration Cleanup
# -------------------
# To clean up dependencies/integrations with other apps
# Name of the app being uninstalled is passed as an argument

# before_app_uninstall = "lilliput_school.utils.before_app_uninstall"
# after_app_uninstall = "lilliput_school.utils.after_app_uninstall"

# Build
# ------------------
# To hook into the build process

# after_build = "lilliput_school.build.after_build"

# Desk Notifications
# ------------------
# See frappe.core.notifications.get_notification_config

# notification_config = "lilliput_school.notifications.get_notification_config"

# Permissions
# -----------
# Permissions evaluated in scripted ways

# permission_query_conditions = {
# 	"Event": "frappe.desk.doctype.event.event.get_permission_query_conditions",
# }
#
# has_permission = {
# 	"Event": "frappe.desk.doctype.event.event.has_permission",
# }

# Document Events
# ---------------
# Hook on document methods and events

# doc_events = {
# 	"*": {
# 		"on_update": "method",
# 		"on_cancel": "method",
# 		"on_trash": "method"
# 	}
# }

# Scheduled Tasks
# ---------------

# scheduler_events = {
# 	"all": [
# 		"lilliput_school.tasks.all"
# 	],
# 	"daily": [
# 		"lilliput_school.tasks.daily"
# 	],
# 	"hourly": [
# 		"lilliput_school.tasks.hourly"
# 	],
# 	"weekly": [
# 		"lilliput_school.tasks.weekly"
# 	],
# 	"monthly": [
# 		"lilliput_school.tasks.monthly"
# 	],
# }

# Testing
# -------

# before_tests = "lilliput_school.install.before_tests"

# Extend DocType Class
# ------------------------------
#
# Specify custom mixins to extend the standard doctype controller.
# extend_doctype_class = {
# 	"Task": "lilliput_school.custom.task.CustomTaskMixin"
# }

# Overriding Methods
# ------------------------------
#
# override_whitelisted_methods = {
# 	"frappe.desk.doctype.event.event.get_events": "lilliput_school.event.get_events"
# }
#
# each overriding function accepts a `data` argument;
# generated from the base implementation of the doctype dashboard,
# along with any modifications made in other Frappe apps
# override_doctype_dashboards = {
# 	"Task": "lilliput_school.task.get_dashboard_data"
# }

# exempt linked doctypes from being automatically cancelled
#
# auto_cancel_exempted_doctypes = ["Auto Repeat"]

# Ignore links to specified DocTypes when deleting documents
# -----------------------------------------------------------

# ignore_links_on_delete = ["Communication", "ToDo"]

# Request Events
# ----------------
# before_request = ["lilliput_school.utils.before_request"]
# after_request = ["lilliput_school.utils.after_request"]

# Job Events
# ----------
# before_job = ["lilliput_school.utils.before_job"]
# after_job = ["lilliput_school.utils.after_job"]

# User Data Protection
# --------------------

# user_data_fields = [
# 	{
# 		"doctype": "{doctype_1}",
# 		"filter_by": "{filter_by}",
# 		"redact_fields": ["{field_1}", "{field_2}"],
# 		"partial": 1,
# 	},
# 	{
# 		"doctype": "{doctype_2}",
# 		"filter_by": "{filter_by}",
# 		"partial": 1,
# 	},
# 	{
# 		"doctype": "{doctype_3}",
# 		"strict": False,
# 	},
# 	{
# 		"doctype": "{doctype_4}"
# 	}
# ]

# Authentication and authorization
# --------------------------------

# auth_hooks = [
# 	"lilliput_school.auth.validate"
# ]

# Automatically update python controller files with type annotations for this app.
# export_python_type_annotations = True

# default_log_clearing_doctypes = {
# 	"Logging DocType Name": 30  # days to retain logs
# }

# Translation
# ------------
# List of apps whose translatable strings should be excluded from this app's translations.
# ignore_translatable_strings_from = []



doc_events = {
    "Payment Entry": {
        "on_submit": "lilliput_school.fee_payment_sms.send_fee_payment_sms",
    },
    "Front Desk Income": {
        "on_submit": "lilliput_school.front_desk_income_sms.send_front_desk_income_sms",
    },
}


scheduler_events = {
    "cron": {
        "0 0 1 * *": [
            "lilliput_school.scheduled_tasks.monthly_fees.run_monthly_fee_generation"
        ]
    }
}



