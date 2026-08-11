import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { KMS_ADMIN_ROLES, KMS_MASTER_DATA_ROLES, ROLES, useAuth } from "../context/AuthContext";

const HRMS_NAV_ITEMS = [
  { label: "Dashboard", path: "/hrms", icon: "bi-speedometer2", roles: null },
  { label: "My Profile", path: "/hrms/profile", icon: "bi-person", roles: null },
  {
    label: "Users",
    path: "/hrms/users",
    icon: "bi-people",
    roles: [ROLES.ADMIN, ROLES.HR],
  },
  { label: "Clients", path: "/hrms/clients", icon: "bi-building", roles: [ROLES.ADMIN] },
  {
    label: "Survey Results",
    path: "/hrms/survey-results",
    icon: "bi-bar-chart",
    roles: [ROLES.ADMIN],
  },
  {
    label: "Update Requests",
    path: "/hrms/update-requests",
    icon: "bi-arrow-repeat",
    roles: [ROLES.ADMIN],
  },
  {
    label: "Profile Reviews",
    path: "/hrms/profile-reviews",
    icon: "bi-check2-square",
    roles: [ROLES.ADMIN],
  },
  { label: "Skills", path: "/hrms/skills", icon: "bi-award", roles: null },
  {
    label: "Skill Configuration",
    path: "/hrms/skill-configurations",
    icon: "bi-gear",
    roles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.BU_HEAD],
  },
  {
    label: "Current Openings",
    path: "/hrms/current-openings",
    icon: "bi-briefcase",
    roles: [ROLES.ADMIN, ROLES.MANAGER, ROLES.BU_HEAD],
  },
  {
    label: "Jobs",
    path: "/hrms/jobs",
    icon: "bi-file-earmark-text",
    roles: [ROLES.ADMIN, ROLES.HR, ROLES.BU_HEAD],
  },
  {
    label: "Candidates",
    path: "/hrms/candidates",
    icon: "bi-person-badge",
    roles: [ROLES.ADMIN, ROLES.HR, ROLES.BU_HEAD],
  },
  { label: "Testimonials", path: "/hrms/testimonials", icon: "bi-chat-quote", roles: null },
];

const KMS_NAV_ITEMS = [
  { label: "Document Library", path: "/hrms/kms/library", icon: "bi-journal-bookmark", roles: null },
  { label: "File Management", path: "/hrms/kms/files", icon: "bi-folder", roles: KMS_ADMIN_ROLES },
  { label: "Manage Categories", path: "/hrms/kms/categories", icon: "bi-tags", roles: KMS_MASTER_DATA_ROLES },
  {
    label: "Manage Sub Folders",
    path: "/hrms/kms/sub-folders",
    icon: "bi-folder-plus",
    roles: KMS_MASTER_DATA_ROLES,
  },
  {
    label: "Manage Departments",
    path: "/hrms/kms/departments",
    icon: "bi-diagram-3",
    roles: KMS_MASTER_DATA_ROLES,
  },
  {
    label: "Manage Account Types",
    path: "/hrms/kms/accounts",
    icon: "bi-briefcase",
    roles: KMS_MASTER_DATA_ROLES,
  },
];

const TRAINING_NAV_ITEMS = [
  {
    label: "Training Programs",
    path: "/hrms/training",
    icon: "bi-mortarboard",
    roles: [ROLES.ADMIN, ROLES.HR, ROLES.BU_HEAD, ROLES.TEAM_MEMBER],
  },
  {
    label: "Certificate Template",
    path: "/hrms/certificate-template",
    icon: "bi-award",
    roles: [ROLES.ADMIN, ROLES.HR],
  },
];

const TASK_ASSESSMENT_NAV_ITEMS = [
  {
    label: "Task Assessments",
    path: "/hrms/task-assessments",
    icon: "bi-list-check",
    roles: [ROLES.ADMIN, ROLES.HR, ROLES.TEAM_MEMBER],
  },
  {
    label: "Question Banks",
    path: "/hrms/task-assessments/banks",
    icon: "bi-collection",
    roles: [ROLES.ADMIN, ROLES.HR],
  },
];

const REPORTS_NAV_ITEMS = [
  { label: "Reports", path: "/hrms/reports", icon: "bi-graph-up", roles: [ROLES.ADMIN, ROLES.HR] },
];

const NAV_SECTIONS = [
  { label: null, items: HRMS_NAV_ITEMS },
  { label: "Knowledge Management (KMS)", items: KMS_NAV_ITEMS },
  { label: "Training", items: TRAINING_NAV_ITEMS },
  { label: "Task Assessments", items: TASK_ASSESSMENT_NAV_ITEMS },
  { label: "Reports", items: REPORTS_NAV_ITEMS },
];

export default function HrmsLayout() {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const visibleSections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => !item.roles || item.roles.includes(user.role)),
  })).filter((section) => section.items.length > 0);

  return (
    <div className="d-flex" style={{ height: "100vh", overflow: "hidden" }}>
      <aside
        className={`hrms-sidebar bg-dark text-white flex-shrink-0 d-flex flex-column ${collapsed ? "is-collapsed" : ""}`}
        style={{ width: collapsed ? 70 : 230, transition: "width 0.15s", height: "100%" }}
      >
        <div className="p-3 border-bottom border-secondary d-flex align-items-center justify-content-between flex-shrink-0">
          {!collapsed && <span className="fw-bold hrms-sidebar-label">MKS HRMS</span>}
          <button
            className="btn btn-sm btn-outline-light"
            onClick={() => setCollapsed((c) => !c)}
            aria-label="Toggle sidebar"
          >
            <i className="bi bi-list" />
          </button>
        </div>
        {/* Own scroll region, independent of the main content column - a long nav list
            must never stretch the page (it used to drag the whole layout, including the
            content area, down with it, leaving a big blank gap below short pages). */}
        <nav className="hrms-sidebar-nav nav flex-column flex-nowrap p-2 flex-grow-1 overflow-y-auto overflow-x-hidden">
          {visibleSections.map((section, index) => (
            <div key={section.label || "core"} className={index > 0 ? "mt-2 pt-2 border-top border-secondary" : ""}>
              {section.label && !collapsed && (
                <div
                  className="hrms-sidebar-label text-uppercase text-white-50 small fw-semibold px-2 mb-1"
                  style={{ fontSize: "0.7rem" }}
                >
                  {section.label}
                </div>
              )}
              {section.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/hrms"}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `hrms-nav-link nav-link text-white d-flex align-items-center gap-2 rounded px-2 py-2 mb-1 ${
                      isActive ? "active bg-primary" : "text-white-50"
                    }`
                  }
                >
                  <i className={`bi ${item.icon} flex-shrink-0`} />
                  {!collapsed && <span className="hrms-sidebar-label text-truncate">{item.label}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex-grow-1 d-flex flex-column" style={{ minWidth: 0, height: "100%" }}>
        <header className="navbar navbar-light bg-white border-bottom px-3 flex-shrink-0 shadow-sm">
          <span className="navbar-text fw-semibold">Welcome, {user.name}</span>
          <div className="dropdown">
            <button
              className="btn btn-outline-secondary btn-sm dropdown-toggle"
              type="button"
              data-bs-toggle="dropdown"
            >
              <i className="bi bi-person-circle me-1" />
              Account
            </button>
            <ul className="dropdown-menu dropdown-menu-end">
              <li>
                <Link className="dropdown-item" to="/hrms/change-password">
                  Change Password
                </Link>
              </li>
              <li>
                <button className="dropdown-item" onClick={logout}>
                  Logout
                </button>
              </li>
            </ul>
          </div>
        </header>
        {/* Only this pane scrolls for page content - decoupled from the sidebar's own
            scroll above, and overflow-x-hidden here is a backstop against any one page's
            table/content briefly overflowing before its own responsive wrapper kicks in. */}
        <main className="flex-grow-1 p-4 bg-light overflow-y-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
