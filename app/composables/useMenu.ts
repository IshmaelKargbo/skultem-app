// The sidebar's menu - what each portal (admin, teacher, parent, accountant, system admin) sees and
// how it's grouped. Shared by the desktop sidebar (menu/index.vue) and the mobile drawer
// (menu/drawer.vue) so the two can't drift apart. Call it from a component's setup.

import { HEALTH_CARE_ICON, HEALTH_CARE_VISITS_ICON, HEALTH_CARE_REPORT_ICON, HEALTH_CARE_SETTINGS_ICON } from '~/utils/icons'

export interface SubNavItem {
  label: string
  to: string
  icon: string
  exact?: boolean
  roles?: Role[]
  // Shown to a teacher only while they're a class master of some class.
  classMasterOnly?: boolean
}

export interface NavItem {
  label: string
  to?: string
  icon: string
  exact?: boolean
  roles?: Role[]
  subNavs?: SubNavItem[]
  adminPortalOnly?: boolean
  // Shown to a teacher only while they're a class master of some class.
  classMasterOnly?: boolean
  // Planned but not built yet: shown dimmed with a "Soon" tag, and no link.
  soon?: boolean
  // The platform permission a system admin needs to see this (admin portal only).
  permission?: string
}

export type MenuSection = { id: string, tier: string, label: string, items: NavItem[], hint?: string, badge?: string, collapsible?: boolean }

export function useMenu() {
  const { can } = useAuth()
  const { isPathAvailable } = useModules()
  const moduleStore = useModuleStore()
  const { isClassMaster } = useClassMaster()
  const onAdminPortal = isAdminPortalHost(useRequestURL().hostname)
  const platform = usePlatformAccess()
  const platformCan = platform.can
  // The menu loads the admin's permissions itself, so it never depends on a navigation having done it first.
  if (onAdminPortal) {
    onMounted(() => { platform.load() })
  }

  // Who runs the materials store; an accountant only handles its sales and pickups.
  const MATERIAL_MANAGERS = [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN]

  const navItems: NavItem[] = [
    { label: 'Dashboard', to: '/', exact: true, icon: DASHBOARD_ICON },

    {
      label: 'Attendance', icon: ATTENDANCE_ICON,
      roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN, Role.TEACHER],
      subNavs: [
        { label: 'Mark Attendance', to: '/attendance', icon: ATTENDANCE_ICON, exact: true },
        { label: 'Daily Register', to: '/attendance/daily-register', icon: DAILY_REGISTER_ICON },
        {
          label: 'Monthly Summary', to: '/attendance/monthly-summary', icon: MONTHLY_SUMMARY_ICON,
          roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN]
        },
        {
          label: 'Term Summary', to: '/attendance/term-summary', icon: TERM_SUMMARY_ICON,
          roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN]
        },
        {
          label: 'Class Summary', to: '/attendance/class-summary', icon: CLASS_SUMMARY_ICON,
          roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN]
        },
        {
          label: 'Inspection Reports', to: '/attendance/inspection-reports', icon: INSPECTION_REPORT_ICON,
          roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN]
        },
        {
          label: 'Attendance by Gender', to: '/attendance/gender-attendance', icon: 'i-lucide-venus-and-mars',
          roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN]
        },
        {
          label: 'Marking Compliance', to: '/attendance/marking-compliance', icon: 'i-lucide-clipboard-check',
          roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN]
        },
      ]
    },
    { label: 'Attendance', to: '/attendance', icon: ATTENDANCE_ICON, roles: [Role.PARENT] },
    { label: 'Grades', to: '/grades', icon: GRADES_ICON, exact: true, roles: [Role.PARENT] },
    { label: 'Exam Timetable', to: '/exam-office/timetable', icon: 'i-lucide-calendar-clock', roles: [Role.PARENT] },

    // A teacher's side of Grades & Exams: their grade entry, approval while they're a class master, and the
    // exam timetable (they invigilate and their classes sit the papers).
    {
      label: 'Grades & Exams', icon: GRADES_ICON, roles: [Role.TEACHER],
      subNavs: [
        { label: 'Grade Entry', to: '/grades', icon: GRADES_ICON, exact: true },
        { label: 'Grade Book', to: '/gradebook', icon: 'i-lucide-book-open-check', classMasterOnly: true },
        { label: 'Grade Approval', to: '/grades/approval', icon: GRADES_APPROVAL_ICON, classMasterOnly: true },
        { label: 'Exam Timetable', to: '/exam-office/timetable', icon: 'i-lucide-calendar-clock' },
        // How each class ranks on its assessments, and who is rising or slipping.
        { label: 'Leader Board', to: '/leader-board', icon: 'i-lucide-trophy' },
      ]
    },

    {
      label: 'Timetable', to: '/timetable', icon: TIMETABLE_ICON,
      roles: [Role.TEACHER, Role.PARENT]
    },

    { label: 'Behaviours', to: '/behaviours', icon: BEHAVIOUR_ICON, roles: [Role.TEACHER] },

    { label: 'Performance', to: '/performance', icon: PERFORMANCE_ICON, roles: [Role.PARENT] },

    { label: 'Report Cards', to: '/report-cards', icon: REPORT_ICON, roles: [Role.PARENT] },

    {
      label: 'Students', to: '/students', icon: STUDENT_ICON,
      roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.ACCOUNTANT, Role.PRINCIPAL, Role.SUPER_ADMIN]
    },
    {
      label: 'Teachers', to: '/teachers', icon: TEACHER_ICON,
      roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN]
    },
    {
      label: 'Classes', to: '/classes', icon: CLASS_ICON,
      roles: [Role.ACCOUNTANT, Role.TEACHER,]
    },

    {
      label: 'Subjects', to: '/subjects', icon: SUBJECT_ICON,
      roles: [Role.TEACHER,]
    },

    {
      label: 'Parents', to: '/parents', icon: PARENT_ICON,
      roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.ACCOUNTANT, Role.PRINCIPAL, Role.SUPER_ADMIN]
    },
    {
      label: 'Curriculums', to: '/curriculums', icon: CURRICULUM_ICON,
      roles: [Role.TEACHER, Role.PARENT]
    },
    {
      label: 'Classes', icon: CLASS_ICON,
      roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN],
      subNavs: [
        { label: 'Classes', to: '/classes', icon: CLASS_ICON, exact: true },
        { label: 'Sections', to: '/classes/sections', icon: LAYERS_ICON },
        { label: 'Streams', to: '/classes/streams', icon: CURRICULUM_STREAM_ICON },
      ]
    },
    {
      label: 'Subjects', icon: SUBJECT_ICON,
      roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN],
      subNavs: [
        { label: 'Subjects', to: '/subjects', icon: SUBJECT_ICON, exact: true },
        { label: 'Teacher Assignment', to: '/subjects/teacher-assignment', icon: TEACHER_ICON },
        { label: 'Subject Groups', to: '/subjects/subject-groups', icon: CURRICULUM_GROUP_ICON },
        { label: 'Class Subjects', to: '/subjects/class-subjects', icon: BOOK_OPEN_ICON }
      ]
    },
    {
      // Grades & Exams: entering grades, tracking submissions, approval (by the class master, an admin or the exam
      // officer, as the school chooses), the exam timetable and results - one place, one set of tabs.
      label: 'Grades & Exams', icon: GRADES_ASSIGN_ICON,
      roles: [Role.EXAM_OFFICER, Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN],
      subNavs: [
        { label: 'Overview', to: '/exam-office', icon: 'i-lucide-layout-dashboard', exact: true },
        { label: 'Grade Entry', to: '/grades', icon: GRADES_ASSIGN_ICON, exact: true, roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN] },
        { label: 'Submissions', to: '/exam-office/submissions', icon: 'i-lucide-list-checks' },
        { label: 'Grade Approval', to: '/grades/approval', icon: GRADES_APPROVAL_ICON },
        { label: 'Exam Timetable', to: '/exam-office/timetable', icon: 'i-lucide-calendar-clock' },
        // One page for a class's results: live marks during the term, report-card results (what the broadsheet was) after.
        { label: 'Grade Book', to: '/gradebook', icon: 'i-lucide-book-open-check' },
        // Not for the exam officer: the page is for teachers and the school's leadership.
        { label: 'Leader Board', to: '/leader-board', icon: 'i-lucide-trophy', roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN] },
      ]
    },

    {
      label: 'Behaviours', icon: BEHAVIOUR_ICON, roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN],
      subNavs: [
        { label: 'Behaviours', to: '/behaviours', icon: BEHAVIOUR_ICON, exact: true },
        { label: 'Category', to: '/behaviours/category', icon: MAIN_CATEGORY_ICON },
      ]
    },

    {
      label: 'Curriculums', icon: SCHEME_ICON, roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN],
      subNavs: [
        { label: 'Scheme of Work', to: '/curriculums', icon: SCHEME_ICON, exact: true },
        {
          label: 'Teacher Progress', to: '/curriculums/teacher-progress', icon: TEACHER_ICON,
          roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN]
        },
      ]
    },

    {
      label: 'Timetable', icon: TIMETABLE_ICON, roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN],
      subNavs: [
        { label: 'Timetable', to: '/timetable', icon: TIMETABLE_ICON, exact: true },
        { label: 'Settings', to: '/timetable/setting', icon: TIMETABLE_SETTINGS_ICON },
        { label: 'Design', to: '/timetable/design', icon: 'i-lucide-palette' },
      ]
    },

    {
      label: 'Communicate', icon: COMMUNICATE_ICON,
      roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.TEACHER, Role.PARENT, Role.ACCOUNTANT, Role.LIBRARIAN, Role.NURSE, Role.EXAM_OFFICER, Role.PRINCIPAL, Role.SUPER_ADMIN],
      subNavs: [
        { label: 'Notice Board', to: '/communicate', icon: NOTICE_ICON, exact: true },
        { label: 'Events & Holidays', to: '/communicate/events', icon: EVENT_ICON },
        { label: 'Notifications', to: '/communicate/notifications', icon: BELL_ICON },
        {
          label: 'Compose Broadcast', to: '/communicate/broadcast', icon: BROADCAST_ICON, exact: true,
          roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN]
        },
        {
          label: 'Broadcast History', to: '/communicate/broadcast/history', icon: BROADCAST_HISTORY_ICON,
          roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.TEACHER, Role.PRINCIPAL, Role.SUPER_ADMIN]
        },
        {
          label: 'Skully (WhatsApp)', to: '/communicate/skully', icon: 'i-lucide-message-circle',
          roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN]
        },
      ]
    },

    {
      label: 'ID Cards', icon: ID_CARD_ICON, roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN],
      subNavs: [
        { label: 'ID Cards', to: '/id-cards', icon: ID_CARD_ICON, exact: true },
        { label: 'Card Design', to: '/id-cards/settings', icon: SETTINGS_ICON },
      ]
    },

    {
      // A class teacher reviews the cards the admin generates: comments, then approves or sends back.
      label: 'Report Cards', to: '/report-cards', icon: REPORT_ICON, roles: [Role.TEACHER], classMasterOnly: true,
    },

    {
      label: 'Report Cards', icon: REPORT_ICON, roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN],
      subNavs: [
        { label: 'Report Cards', to: '/report-cards', icon: REPORT_ICON, exact: true },
        // Only admins generate results; the class teacher reviews and approves them.
        { label: 'Generate', to: '/report-cards/generate', icon: GENERATE_ICON, roles: [Role.ADMIN, Role.SUPER_ADMIN] },
        { label: 'Design', to: '/report-cards/templates', icon: SETTINGS_ICON },
        { label: 'Data Links', to: '/report-cards/data-links', icon: 'i-lucide-link' },
      ]
    },

    {
      // NPSE, BECE, WASSCE...: its own module - exam classes and their results, the exams, and the print designs.
      label: 'External Exams', icon: 'i-lucide-award',
      roles: [Role.EXAM_OFFICER, Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN],
      subNavs: [
        { label: 'Exam Classes', to: '/external-exams', icon: 'i-lucide-award', exact: true },
        { label: 'Exams & Grading', to: '/external-exams/exams', icon: 'i-lucide-list-checks' },
        { label: 'Print Designs', to: '/external-exams/designs', icon: 'i-lucide-layout-template' },
        { label: 'Data Links', to: '/external-exams/data-links', icon: 'i-lucide-link' },
      ]
    },

    { label: 'Fees', to: '/fees', icon: PAYMENT_ICON, roles: [Role.PARENT, Role.TEACHER] },

    {
      label: 'Fees & Payments', icon: PAYMENT_ICON,
      roles: [Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN],
      subNavs: [
        { label: 'Fees', to: '/fees-payment', icon: STUDENT_FEES_ICON, exact: true },
        { label: 'Reports', to: '/fees-payment/reports', icon: 'i-lucide-layout-dashboard' },
        { label: 'Discounts', to: '/fees-payment/discounts', icon: DISCOUNT_ICON },
        { label: 'Structures', to: '/fees-payment/structure', icon: FEE_STRUCTURE_ICON },
        { label: 'Category', to: '/fees-payment/category', icon: MAIN_CATEGORY_ICON },
        {
          label: 'Receipt Design', to: '/fees-payment/receipt-design', icon: SETTINGS_ICON,
          roles: [Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN]
        },
      ]
    },
    {
      label: 'Fees & Payments', icon: PAYMENT_ICON,
      roles: [Role.ACCOUNTANT],
      subNavs: [
        { label: 'Fees', to: '/fees-payment', icon: STUDENT_FEES_ICON, exact: true },
        { label: 'Payments', to: '/fees-payment/pay', icon: PAYMENT_ICON },
        { label: 'Reports', to: '/fees-payment/reports', icon: 'i-lucide-layout-dashboard' },
        { label: 'Discounts', to: '/fees-payment/discounts', icon: DISCOUNT_ICON },
        { label: 'Structures', to: '/fees-payment/structure', icon: FEE_STRUCTURE_ICON },
        { label: 'Category', to: '/fees-payment/category', icon: MAIN_CATEGORY_ICON },
        {
          label: 'Receipt Design', to: '/fees-payment/receipt-design', icon: SETTINGS_ICON,
          roles: [Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN]
        },
      ]
    },

    {
      label: 'Expenses', icon: EXPENSES_ICON,
      roles: [Role.PROPRIETOR, Role.OWNER, Role.ACCOUNTANT, Role.PRINCIPAL, Role.SUPER_ADMIN],
      subNavs: [
        { label: 'Expenses', to: '/expenses', icon: EXPENSES_ICON, exact: true },
        { label: 'Category', to: '/expenses/category', icon: MAIN_CATEGORY_ICON },
      ]
    },

    {
      label: 'Transactions', icon: TRANSACTION_ICON,
      roles: [Role.PROPRIETOR, Role.OWNER, Role.ACCOUNTANT, Role.PRINCIPAL, Role.SUPER_ADMIN],
      subNavs: [
        { label: 'Transactions', to: '/transactions/', icon: LEDGER_ICON, exact: true },
        { label: 'Student Ledger', to: '/transactions/student-ledger', icon: LEDGER_ICON },
        { label: 'Platform Fee', to: '/transactions/platform-fee', icon: PLATFORM_ICON },
      ]
    },

    {
      label: 'Analytics', icon: REPORT_ICON,
      roles: [Role.ACCOUNTANT],
      subNavs: [
        { label: 'Financial Reports', to: '/analytics/financial-reports', icon: SCHEME_ICON },
      ]
    },

    {
      label: 'Analytics', icon: REPORT_ICON,
      roles: [Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN],
      subNavs: [
        { label: 'Reports', to: '/analytics', icon: REPORT_ICON, exact: true },
        { label: 'Financial Reports', to: '/analytics/financial-reports', icon: SCHEME_ICON },
        { label: 'Academic Reports', to: '/analytics/academic-reports', icon: 'i-lucide-bar-chart-3' },
        { label: 'Demographics', to: '/analytics/demographics', icon: 'i-lucide-users-round' },
      ]
    },

    {
      label: 'Analytics', icon: SCHEME_ICON, roles: [Role.ADMIN],
      subNavs: [
        { label: 'Academic Reports', to: '/analytics/academic-reports', icon: 'i-lucide-bar-chart-3' },
        { label: 'Demographics', to: '/analytics/demographics', icon: 'i-lucide-users-round' },
      ]
    },

    {
      label: 'Schools', to: '/schools', icon: SCHOOL_ICON,
      roles: [Role.SYSTEM_ADMIN], adminPortalOnly: true, permission: 'SCHOOLS'
    },
    {
      label: 'Demo Requests', to: '/demo-requests', icon: 'i-lucide-presentation',
      roles: [Role.SYSTEM_ADMIN], adminPortalOnly: true, permission: 'MARKETING'
    },
    {
      label: 'Platform Fee Collection', to: '/fee-collection', icon: 'i-lucide-hand-coins',
      roles: [Role.SYSTEM_ADMIN], adminPortalOnly: true, permission: 'BILLING'
    },
    {
      label: 'Leads & Follow-ups', to: '/leads', icon: 'i-lucide-target',
      roles: [Role.SYSTEM_ADMIN], adminPortalOnly: true, permission: 'MARKETING'
    },
    {
      label: 'School Onboarding', to: '/onboarding', icon: 'i-lucide-list-checks',
      roles: [Role.SYSTEM_ADMIN], adminPortalOnly: true, permission: 'MARKETING'
    },
    {
      label: 'Announcements', to: '/announcements', icon: 'i-lucide-megaphone',
      roles: [Role.SYSTEM_ADMIN], adminPortalOnly: true, permission: 'COMMUNICATION'
    },
    {
      label: 'Testimonials', to: '/testimonials', icon: 'i-lucide-quote',
      roles: [Role.SYSTEM_ADMIN], adminPortalOnly: true, permission: 'MARKETING'
    },
    {
      label: 'Videos', to: '/videos', icon: 'i-lucide-youtube',
      roles: [Role.SYSTEM_ADMIN], adminPortalOnly: true, permission: 'MARKETING'
    },
    {
      label: 'Blog', to: '/blog', icon: 'i-lucide-newspaper',
      roles: [Role.SYSTEM_ADMIN], adminPortalOnly: true, permission: 'MARKETING'
    },
    {
      label: 'Contact Messages', to: '/contact-messages', icon: 'i-lucide-inbox',
      roles: [Role.SYSTEM_ADMIN], adminPortalOnly: true, permission: 'MARKETING'
    },
    {
      label: 'Support Tickets', to: '/support', icon: 'i-lucide-life-buoy',
      roles: [Role.SYSTEM_ADMIN], adminPortalOnly: true, permission: 'SUPPORT'
    },
    {
      label: 'Notifications', to: '/notifications', icon: 'i-lucide-bell',
      roles: [Role.SYSTEM_ADMIN], adminPortalOnly: true, permission: 'COMMUNICATION'
    },
    {
      label: 'System Health', to: '/system-health', icon: 'i-lucide-activity',
      roles: [Role.SYSTEM_ADMIN], adminPortalOnly: true, permission: 'HEALTH'
    },
    {
      label: 'Roles & Permissions', to: '/roles', icon: 'i-lucide-shield-check',
      roles: [Role.SYSTEM_ADMIN], adminPortalOnly: true, permission: 'ROLES'
    },
    {
      label: 'Platform Settings', to: '/platform-settings', icon: 'i-lucide-settings-2',
      roles: [Role.SYSTEM_ADMIN], adminPortalOnly: true, permission: 'SETTINGS'
    },
    {
      label: 'Audit Logs', to: '/audit-logs', icon: 'i-lucide-scroll-text',
      roles: [Role.SYSTEM_ADMIN], adminPortalOnly: true, permission: 'AUDIT'
    },
    {
      label: 'Academic Calendar', to: '/calendar', icon: 'i-lucide-calendar-range',
      roles: [Role.SYSTEM_ADMIN], adminPortalOnly: true, permission: 'SCHOOLS'
    },
    {
      label: 'Admins', to: '/users', icon: USERS_ICON,
      roles: [Role.SYSTEM_ADMIN], adminPortalOnly: true, permission: 'ADMINS'
    },
    {
      label: 'Payroll', icon: 'i-lucide-wallet', roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.ACCOUNTANT, Role.TEACHER, Role.PRINCIPAL, Role.SUPER_ADMIN, Role.LIBRARIAN, Role.NURSE, Role.EXAM_OFFICER],
      subNavs: [
        { label: 'Overview', to: '/payroll', icon: 'i-lucide-layout-dashboard', exact: true, roles: [Role.ADMIN, Role.ACCOUNTANT, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN] },
        { label: 'Salary Structure', to: '/payroll/salaries', icon: 'i-lucide-banknote', roles: [Role.ADMIN, Role.ACCOUNTANT, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN] },
        { label: 'Salary Templates', to: '/payroll/salary-templates', icon: 'i-lucide-layout-template', roles: [Role.ADMIN, Role.ACCOUNTANT, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN] },
        { label: 'Payroll Runs', to: '/payroll/runs', icon: 'i-lucide-history', roles: [Role.ADMIN, Role.ACCOUNTANT, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN] },
        { label: 'Payslip Design', to: '/payroll/payslip-design', icon: 'i-lucide-palette', roles: [Role.ADMIN, Role.ACCOUNTANT, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN] },
        { label: 'Payslips', to: '/payroll/history', icon: 'i-lucide-receipt', roles: [Role.ADMIN, Role.ACCOUNTANT, Role.OWNER, Role.PROPRIETOR, Role.TEACHER, Role.PRINCIPAL, Role.SUPER_ADMIN, Role.LIBRARIAN, Role.NURSE, Role.EXAM_OFFICER] },
      ]
    },
      {
      label: 'Human Resource', icon: 'i-lucide-wallet', roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.ACCOUNTANT, Role.TEACHER, Role.PRINCIPAL, Role.SUPER_ADMIN, Role.LIBRARIAN, Role.NURSE, Role.EXAM_OFFICER],
      subNavs: [
        { label: 'Overview', to: '/hr', icon: 'i-lucide-layout-dashboard', exact: true, roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN] },
        { label: 'Mark Attendance', to: '/hr/teacher-attendance', icon: ATTENDANCE_ICON, exact: true, roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN] },
        { label: 'Daily Register', to: '/hr/teacher-attendance/daily-register', icon: DAILY_REGISTER_ICON, roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN] },
        { label: 'Monthly Summary', to: '/hr/teacher-attendance/monthly-summary', icon: MONTHLY_SUMMARY_ICON, roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN] },
        { label: 'Term Summary', to: '/hr/teacher-attendance/term-summary', icon: TERM_SUMMARY_ICON, roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN] },
        { label: 'Management Reports', to: '/hr/teacher-attendance/management-reports', icon: INSPECTION_REPORT_ICON, roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.PRINCIPAL, Role.SUPER_ADMIN] },
        { label: 'Clock In / Out', to: '/hr/teacher-attendance/clock-in', icon: 'i-lucide-log-in', roles: [Role.ADMIN, Role.PRINCIPAL, Role.ACCOUNTANT, Role.TEACHER, Role.LIBRARIAN, Role.NURSE, Role.EXAM_OFFICER, Role.SUPER_ADMIN] },
        { label: 'Leave', to: '/hr/leave', icon: LAYERS_ICON, roles: [Role.ADMIN, Role.OWNER, Role.PROPRIETOR, Role.TEACHER, Role.ACCOUNTANT, Role.LIBRARIAN, Role.NURSE, Role.EXAM_OFFICER, Role.PRINCIPAL, Role.SUPER_ADMIN] },
      ]
    },
    {
      label: 'Athletic House', icon: ATHLETIC_ICON,
      roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN],
      subNavs: [
        { label: 'Management', to: '/athletic-house', icon: ATHLETIC_ICON, exact: true },
        { label: 'House', to: '/athletic-house/house', icon: MAIN_CATEGORY_ICON },
      ]
    },
    {
      label: 'Materials & Supplies', icon: MATERIAL_ICON,
      roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN, Role.ACCOUNTANT],
      subNavs: [
        { label: 'Materials', to: '/material', icon: MATERIAL_ICON, exact: true, roles: MATERIAL_MANAGERS },
        { label: 'Sales', to: '/material/sales', icon: SALE_ICON },
        { label: 'Supplies', to: '/material/supply', icon: CURRICULUM_GROUP_ICON, roles: MATERIAL_MANAGERS },
        { label: 'Pending Pickups', to: '/material/pending-pickups', icon: PENDING_PICKUP_ICON },
        { label: 'Category', to: '/material/category', icon: MAIN_CATEGORY_ICON, roles: MATERIAL_MANAGERS },
      ]
    },
    {
      label: 'Library', icon: LIBRARY_ICON,
      roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN, Role.LIBRARIAN],
      subNavs: [
        { label: 'Dashboard', to: '/library', icon: LIBRARY_ICON, exact: true },
        { label: 'Books', to: '/library/books', icon: BOOK_ICON },
        { label: 'Issue / Return', to: '/library/issue', icon: ISSUE_BOOK_ICON },
        // Attendance: same roles as useLibraryAccess().canViewAttendance - teachers don't see it.
        { label: 'Library Visits', to: '/library/attendance', icon: CHECK_IN_ICON, exact: true, roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN, Role.LIBRARIAN] },
        { label: 'Class Sessions', to: '/library/attendance/sessions', icon: LIBRARY_SESSION_ICON, roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN, Role.LIBRARIAN] },
        { label: 'Attendance Reports', to: '/library/attendance/reports', icon: LIBRARY_REPORT_ICON, roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN, Role.LIBRARIAN] },
        { label: 'Categories', to: '/library/categories', icon: BOOK_CATEGORY_ICON },
        { label: 'Settings', to: '/library/settings', icon: TIMETABLE_SETTINGS_ICON, roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN, Role.LIBRARIAN] },
      ]
    },
    {
      // Medical details: the nurse and principal-level only - not a plain admin or teachers (docs/HEALTH_CARE.md §4).
      label: 'Health Care', icon: HEALTH_CARE_ICON,
      roles: [Role.NURSE, Role.PRINCIPAL, Role.OWNER, Role.PROPRIETOR, Role.SUPER_ADMIN],
      subNavs: [
        { label: 'Dashboard', to: '/health-care', icon: HEALTH_CARE_ICON, exact: true },
        // Recording is the nurse's (SUPER_ADMIN passes the backend gate too) - not principal-level.
        { label: 'Start Visit', to: '/health-care/start-visit', icon: 'i-lucide-plus', roles: [Role.NURSE, Role.SUPER_ADMIN] },
        { label: 'Visits', to: '/health-care/visits', icon: HEALTH_CARE_VISITS_ICON },
        // Each report on its own, as attendance lists its reports.
        { label: 'Visits Summary', to: '/health-care/reports/summary', icon: HEALTH_CARE_REPORT_ICON },
        { label: 'Health Trends', to: '/health-care/reports/trends', icon: 'i-lucide-trending-up' },
        { label: 'Daily Log', to: '/health-care/reports/daily', icon: 'i-lucide-calendar-days' },
        { label: 'Frequent Visitors', to: '/health-care/reports/frequent', icon: 'i-lucide-repeat' },
        { label: 'Limits & Turned Away', to: '/health-care/reports/limits', icon: 'i-lucide-gauge' },
        { label: 'Settings', to: '/health-care/settings', icon: HEALTH_CARE_SETTINGS_ICON },
      ]
    },

    {
      label: 'Academics', icon: ACADEMIC_ICON,
      roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN],
      subNavs: [
        { label: 'Academic Year', to: '/academics', icon: CALANDA_ICON, exact: true },
        { label: 'Terms', to: '/academics/terms', icon: TERM_ICON },
        { label: 'Template', to: '/academics/assessment-templates', icon: TEMPLATE_ICON },
        { label: 'Academic Cycle', to: '/academics/assessment-cycle', icon: CYCLE_ICON },
        { label: 'Assessment Check', to: '/academics/assessment-check', icon: 'i-lucide-clipboard-check' },
        { label: 'Grade Scale', to: '/academics/grade-scale', icon: GRADE_ICON },
        { label: 'Promotions', to: '/academics/promotions', icon: PROMOTE_STUDENTS_ICON },
      ]
    },
    {
      label: 'Auth', icon: AUTH_ICON, roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN],
      subNavs: [
        { label: 'Users', to: '/auth', icon: USERS_ICON, exact: true },
        { label: 'Audits', to: '/auth/audits', icon: AUDIT_ICON },
        { label: 'Sessions', to: '/auth/sessions', icon: SESSIONS_ICON },
      ]
    },
    {
      label: 'Modules', to: '/modules', icon: 'i-lucide-blocks',
      roles: [Role.ADMIN, Role.PROPRIETOR, Role.OWNER, Role.PRINCIPAL, Role.SUPER_ADMIN]
    },
  ]

  const visibleNavItems = computed(() =>
    navItems
      .filter((item) => onAdminPortal
        ? (item.adminPortalOnly || !item.roles) && (!item.permission || platformCan(item.permission))
        : (!item.roles || can(item.roles)) && !item.adminPortalOnly
          && (!item.classMasterOnly || isClassMaster.value))
      // Class-master-only links (a teacher's Grade Approval) appear only for class masters.
      .map((item) => item.subNavs
        ? { ...item, subNavs: item.subNavs.filter((nav) => !nav.classMasterOnly || isClassMaster.value) }
        : item)
      // Hide whatever belongs to a module this school hasn't installed (see utils/modules.ts) - a
      // link for its own page, or just the sub-links of a group; a group left empty disappears.
      .map((item) => {
        if (item.subNavs) {
          const subNavs = item.subNavs.filter((nav) => isPathAvailable(nav.to))
          return subNavs.length ? { ...item, subNavs } : null
        }
        return !item.to || isPathAvailable(item.to) ? item : null
      })
      .filter((item): item is NavItem => item !== null)
  )
  
  const ESSENTIAL_GROUPS: { id: string, label: string, items: string[] }[] = [
    { id: 'overview', label: '', items: ['Dashboard'] },
    { id: 'people', label: 'People', items: ['Students', 'Teachers', 'Parents'] },
    { id: 'classroom', label: 'Classroom', items: ['Attendance', 'Classes', 'Subjects', 'Academics'] },
    { id: 'finance', label: 'Finance', items: ['Fees', 'Fees & Payments', 'Transactions'] },
    { id: 'reports', label: 'Reports', items: ['Analytics'] },
    { id: 'communication', label: 'Communication', items: ['Communicate'] },
  ]

  // The system admin's menu. A plain string is a page that exists (matched by its label); an object is
  // something planned that is not built yet - it only shows once "Show upcoming" is switched on.
  type PlannedItem = { label: string, icon: string }
  const ADMIN_PORTAL_GROUPS: { id: string, label: string, hint?: string, badge?: string, items: (string | PlannedItem)[] }[] = [
    { id: 'overview', label: '', items: ['Dashboard'] },
    {
      id: 'platform', label: 'Platform Management', hint: 'Manage schools and platform access.',
      items: [
        'Schools', 'Admins',
        'Roles & Permissions',
        'Academic Calendar',
        'Platform Settings',
      ],
    },
    {
      id: 'business', label: 'Business Management', hint: 'Manage the business side of Skultem.',
      items: [
        'Platform Fee Collection',
        'School Onboarding',
      ],
    },
    {
      id: 'growth', label: 'Growth & Marketing', hint: 'Turn interest into paying schools.',
      items: [
        'Leads & Follow-ups',
        'Demo Requests', 'Contact Messages', 'Blog', 'Testimonials',
      ],
    },
    {
      id: 'communication', label: 'Communication', hint: 'Communicate with schools and platform users.',
      items: [
        'Announcements',
        'Notifications',
      ],
    },
    {
      id: 'operations', label: 'Support & Operations', hint: 'Help schools and keep the platform reliable.',
      items: [
        'Support Tickets',
        'System Health',
        'Audit Logs',
      ],
    },
  ]

  const isPlanned = (item: string | PlannedItem): item is PlannedItem => typeof item !== 'string'
  // Remembered across the desktop sidebar and the mobile drawer, and across pages.
  const showUpcoming = useState('menu-show-upcoming', () => false)
  const upcomingCount = ADMIN_PORTAL_GROUPS.flatMap((group) => group.items).filter(isPlanned).length

  // The module a whole menu item (or group) belongs to, if all of it does.
  function moduleInfoFor(item: NavItem) {
    const paths = item.subNavs ? item.subNavs.map((nav) => nav.to) : item.to ? [item.to] : []
    const key = moduleForPaths(paths)
    return key ? moduleStore.modules.find((m) => m.key === key) : undefined
  }

  const menuSections = computed<MenuSection[]>(() => {
    const items = visibleNavItems.value

    // The system admin's menu: grouped by what the admin does there, in this order. A page that exists but
    // is not listed (a new one nobody has placed yet) lands in a last group instead of disappearing.
    if (onAdminPortal) {
      const placed = new Set(ADMIN_PORTAL_GROUPS.flatMap((group) => group.items.filter((i) => !isPlanned(i))))
      return [
        ...ADMIN_PORTAL_GROUPS.map((group) => ({
          id: group.id,
          tier: '',
          label: group.label,
          hint: group.hint,
          badge: group.badge,
          collapsible: !!group.label,
          // In the order the group lists them; planned ones only when asked for.
          items: group.items
            .map((entry) => isPlanned(entry)
              ? (showUpcoming.value ? { label: entry.label, icon: entry.icon, soon: true } as NavItem : undefined)
              : items.find((item) => item.label === entry))
            .filter((item): item is NavItem => !!item),
        })),
        { id: 'other', tier: '', label: 'More', items: items.filter((item) => !placed.has(item.label)) },
      ].filter((section) => section.items.length)
    }

    // The librarian's and the nurse's portals have only a few pages, so every group is laid out flat: its
    // pages are listed directly under a section heading instead of behind a dropdown. Home already shows the
    // library / health care dashboard, so the section's own Dashboard link would only repeat it.
    const rank = (id: string) => id === 'Dashboard' ? 0 : id === 'Library' || id === 'Health Care' || id === 'Grades & Exams' ? 1 : 2
    if (can([Role.LIBRARIAN, Role.NURSE, Role.EXAM_OFFICER])) {
      return items
        .map((item): MenuSection => {
          if (!item.subNavs) return { id: item.label, tier: '', label: '', items: [item] }

          const pages = item.subNavs
            .filter((nav) => (!nav.roles || can(nav.roles)) && nav.to !== '/library' && nav.to !== '/health-care' && nav.to !== '/exam-office')
            .map((nav): NavItem => ({ label: nav.label, to: nav.to, icon: nav.icon, exact: nav.exact }))
          return { id: item.label, tier: '', label: item.label, items: pages }
        })
        .filter((section) => section.items.length)
        // Dashboard, then the library itself, then everything else (communication).
        .sort((a, b) => rank(a.id) - rank(b.id))
    }

    const essentials: NavItem[] = []
    const byCategory = new Map<string, NavItem[]>()

    for (const item of items) {
      const info = moduleInfoFor(item)
      if (!info) {
        essentials.push(item)
      } else {
        byCategory.set(info.category, [...(byCategory.get(info.category) ?? []), item])
      }
    }

    const known = new Set(ESSENTIAL_GROUPS.flatMap((group) => group.items))
    const essentialSections: MenuSection[] = [
      ...ESSENTIAL_GROUPS.map((group) => ({
        id: group.id,
        tier: '',
        label: group.label,
        items: essentials.filter((item) => group.items.includes(item.label)),
      })),
      {
        id: 'administration',
        tier: '',
        label: 'Administration',
        items: essentials.filter((item) => !known.has(item.label)),
      },
    ].filter((section) => section.items.length)

    // The "Essentials" / "Modules" titles only mean something once there are modules to set apart.
    const hasModules = byCategory.size > 0
    if (hasModules && essentialSections[0]) essentialSections[0].tier = 'Essentials'

    const moduleSections: MenuSection[] = []
    // Categories in the order the catalog lists them.
    for (const category of new Set(moduleStore.modules.map((m) => m.category))) {
      const categoryItems = byCategory.get(category)
      if (!categoryItems) continue

      moduleSections.push({
        // Prefixed: categories like "finance", "people" and "communication" share a name with an
        // essentials group, and a repeated id makes the menu's v-for draw a section twice.
        id: `module-${category}`,
        tier: moduleSections.length ? '' : 'Modules',
        label: moduleStore.modules.find((m) => m.category === category)?.categoryLabel ?? category,
        items: categoryItems,
      })
    }

    return [...essentialSections, ...moduleSections]
  })

  // Which of the system admin's groups are folded away (remembered across pages).
  const collapsed = useState<Record<string, boolean>>('menu-collapsed', () => ({}))
  const toggleSection = (id: string) => { collapsed.value = { ...collapsed.value, [id]: !collapsed.value[id] } }

  return { menuSections, onAdminPortal, showUpcoming, collapsed, toggleSection, upcomingCount: onAdminPortal ? upcomingCount : 0 }
}
