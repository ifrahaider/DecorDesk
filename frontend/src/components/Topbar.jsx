
"use client";

import { useState, useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  Bell,
  ChevronDown,
  User,
  LayoutDashboard,
  FolderKanban,
  Users,
  Package,
  X,
  CheckCheck,
  ClipboardCheck,
  Clock,
  AlertCircle,
  CheckCircle2,
  BellRing,
  LogOut,
} from "lucide-react";

const PROJECTS_API = "http://localhost:5000/api/projects";
const CLIENTS_API = "http://localhost:5000/api/clients";
const MATERIALS_API = "http://localhost:5000/api/materials";
const TASKS_API = "http://localhost:5000/api/tasks";
const APPROVALS_API = "http://localhost:5000/api/approvals";

const SNAPSHOT_KEY = "decordesk-notification-snapshot-v1";
const EVENTS_KEY = "decordesk-notification-events-v1";
const READ_KEY = "decordesk-read-notifications-v1";

const pageNames = {
  "/": "Dashboard",
  "/projects": "Projects",
  "/clients": "Clients",
  "/design-studio": "Design Studio",
  "/materials": "Materials",
  "/tasks": "Tasks",
  "/approvals": "Approvals",
  "/budget": "Budget & Expenses",
  "/reports": "Reports & Analytics",
  "/settings": "Settings",
  "/help": "Help & Support",
};

function getRecordId(record) {
  return String(record?.id || record?._id || "");
}

function getArray(data) {
  return Array.isArray(data) ? data : [];
}

function getLocalDate(dateValue) {
  if (!dateValue) return null;

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return null;

  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
}

function getTaskDueNotification(task) {
  if ((task.status || "").toLowerCase() === "completed") {
    return null;
  }

  const dueDate = getLocalDate(task.dueDate);

  if (!dueDate) return null;

  const today = getLocalDate(new Date());

  const difference = Math.round(
    (dueDate - today) / (1000 * 60 * 60 * 24)
  );

  if (difference < 0) {
    return {
      id: `task-overdue-${getRecordId(task)}`,
      title: "Overdue task",
      message: `${task.title} · ${task.project}`,
      href: "/tasks",
      type: "overdue",
      date: dueDate,
    };
  }

  if (difference <= 3) {
    return {
      id: `task-due-${getRecordId(task)}`,
      title:
        difference === 0
          ? "Task due today"
          : `Task due in ${difference} day${difference === 1 ? "" : "s"}`,
      message: `${task.title} · ${task.project}`,
      href: "/tasks",
      type: "task",
      date: dueDate,
    };
  }

  return null;
}

export default function Topbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [approvals, setApprovals] = useState([]);

  const [events, setEvents] = useState([]);
  const [readIds, setReadIds] = useState([]);

  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const [admin, setAdmin] = useState({
    name: "Studio Admin",
    email: "",
  });

  const currentPage = pageNames[pathname] || "DecorDesk";

  // LOAD ADMIN PROFILE
  useEffect(() => {
    try {
      const savedAdmin = JSON.parse(
        localStorage.getItem("decordesk-admin") || "null"
      );

      if (savedAdmin) {
        setAdmin({
          name: savedAdmin.name || "Studio Admin",
          email: savedAdmin.email || "",
        });
      }
    } catch (error) {
      console.error("Admin profile loading error:", error);
    }
  }, []);

  // LOAD SAVED NOTIFICATION STATUS
  useEffect(() => {
    try {
      const savedRead = JSON.parse(
        localStorage.getItem(READ_KEY) || "[]"
      );

      const savedEvents = JSON.parse(
        localStorage.getItem(EVENTS_KEY) || "[]"
      );

      setReadIds(Array.isArray(savedRead) ? savedRead : []);
      setEvents(Array.isArray(savedEvents) ? savedEvents : []);
    } catch (error) {
      console.error("Notification storage error:", error);
    }
  }, []);

  // FETCH DATA AND DETECT NEW RECORDS
  useEffect(() => {
    let active = true;

    async function loadHeaderData() {
      try {
        const responses = await Promise.all([
          fetch(PROJECTS_API, { cache: "no-store" }),
          fetch(CLIENTS_API, { cache: "no-store" }),
          fetch(MATERIALS_API, { cache: "no-store" }),
          fetch(TASKS_API, { cache: "no-store" }),
          fetch(APPROVALS_API, { cache: "no-store" }),
        ]);

        const data = await Promise.all(
          responses.map(async (response) => {
            if (!response.ok) return [];
            return getArray(await response.json());
          })
        );

        if (!active) return;

        const [
          projectData,
          clientData,
          materialData,
          taskData,
          approvalData,
        ] = data;

        setProjects(projectData);
        setClients(clientData);
        setMaterials(materialData);
        setTasks(taskData);
        setApprovals(approvalData);

        const currentSnapshot = {
          projects: projectData.map(getRecordId).filter(Boolean),
          clients: clientData.map(getRecordId).filter(Boolean),
          materials: materialData.map(getRecordId).filter(Boolean),
          tasks: taskData.map(getRecordId).filter(Boolean),
          approvals: Object.fromEntries(
            approvalData
              .filter((item) => getRecordId(item))
              .map((item) => [
                getRecordId(item),
                item.status || "Pending",
              ])
          ),
        };

        const savedSnapshot = JSON.parse(
          localStorage.getItem(SNAPSHOT_KEY) || "null"
        );

        // FIRST VISIT: SAVE EXISTING RECORDS AS BASELINE
        if (!savedSnapshot) {
          localStorage.setItem(
            SNAPSHOT_KEY,
            JSON.stringify(currentSnapshot)
          );
          return;
        }

        const newEvents = [];

        const previousEvents = JSON.parse(
          localStorage.getItem(EVENTS_KEY) || "[]"
        );

        function addNewRecords(
          currentRecords,
          previousIds,
          type,
          title,
          href,
          getMessage
        ) {
          const oldIds = new Set(previousIds || []);

          currentRecords.forEach((record) => {
            const recordId = getRecordId(record);

            if (recordId && !oldIds.has(recordId)) {
              newEvents.push({
                id: `new-${type}-${recordId}`,
                title,
                message: getMessage(record),
                href,
                type,
                createdAt: new Date().toISOString(),
              });
            }
          });
        }

        addNewRecords(
          projectData,
          savedSnapshot.projects,
          "project",
          "New project added",
          "/projects",
          (item) => item.name || "A new project was created."
        );

        addNewRecords(
          clientData,
          savedSnapshot.clients,
          "client",
          "New client added",
          "/clients",
          (item) => item.name || "A new client was added."
        );

        addNewRecords(
          taskData,
          savedSnapshot.tasks,
          "task",
          "New task assigned",
          "/tasks",
          (item) => item.title || "A new task was created."
        );

        addNewRecords(
          approvalData,
          Object.keys(savedSnapshot.approvals || {}),
          "approval",
          "New approval submitted",
          "/approvals",
          (item) => item.clientName || "A new approval is waiting."
        );

        // DETECT APPROVAL STATUS CHANGES
        approvalData.forEach((approval) => {
          const id = getRecordId(approval);
          const previousStatus = savedSnapshot.approvals?.[id];

          if (
            id &&
            previousStatus &&
            previousStatus !== approval.status
          ) {
            newEvents.push({
              id: `approval-status-${id}-${approval.status}`,
              title: "Approval status updated",
              message: `${approval.clientName || "Client"} · ${approval.status}`,
              href: "/approvals",
              type: "approval",
              createdAt: new Date().toISOString(),
            });
          }
        });

        let updatedEvents = previousEvents;

        if (newEvents.length > 0) {
          updatedEvents = [
            ...newEvents,
            ...previousEvents.filter(
              (oldEvent) =>
                !newEvents.some((event) => event.id === oldEvent.id)
            ),
          ].slice(0, 40);

          localStorage.setItem(
            EVENTS_KEY,
            JSON.stringify(updatedEvents)
          );
        }

        setEvents(updatedEvents);

        localStorage.setItem(
          SNAPSHOT_KEY,
          JSON.stringify(currentSnapshot)
        );
      } catch (error) {
        console.error("Topbar data loading error:", error);
      }
    }

    loadHeaderData();

    const interval = setInterval(loadHeaderData, 30000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // GLOBAL SEARCH RESULTS
  const searchResults = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return [];

    const results = [
      ...projects.map((project) => ({
        id: getRecordId(project),
        title: project.name,
        subtitle: `Project · ${project.client || "No client"}`,
        href: "/projects",
        type: "Project",
        icon: FolderKanban,
      })),

      ...clients.map((client) => ({
        id: getRecordId(client),
        title: client.name,
        subtitle: `Client · ${client.email || ""}`,
        href: "/clients",
        type: "Client",
        icon: Users,
      })),

      ...materials.map((material) => ({
        id: getRecordId(material),
        title: material.name,
        subtitle: `Material · ${material.category || ""}`,
        href: "/materials",
        type: "Material",
        icon: Package,
      })),
    ];

    return results
      .filter(
        (item) =>
          (item.title || "").toLowerCase().includes(query) ||
          (item.subtitle || "").toLowerCase().includes(query)
      )
      .slice(0, 8);
  }, [search, projects, clients, materials]);

  // BUILD NOTIFICATIONS
  const notifications = useMemo(() => {
    const activeNotifications = [];

    projects
      .filter(
        (project) =>
          (project.status || "").toLowerCase() === "under review"
      )
      .forEach((project) => {
        activeNotifications.push({
          id: `project-review-${getRecordId(project)}`,
          title: "Project awaiting review",
          message: project.name || "A project needs review.",
          href: "/projects",
          type: "project",
        });
      });

    approvals
      .filter(
        (approval) =>
          (approval.status || "").toLowerCase() === "pending"
      )
      .forEach((approval) => {
        activeNotifications.push({
          id: `approval-pending-${getRecordId(approval)}`,
          title: "Pending approval",
          message: `${approval.clientName || "Client"} · Waiting for review`,
          href: "/approvals",
          type: "approval",
        });
      });

    tasks.forEach((task) => {
      const notification = getTaskDueNotification(task);

      if (notification) {
        activeNotifications.push(notification);
      }
    });

    return [...events, ...activeNotifications]
      .filter(
        (item, index, array) =>
          array.findIndex((other) => other.id === item.id) === index
      )
      .sort((a, b) => {
        const dateA = new Date(a.createdAt || a.date || 0).getTime();
        const dateB = new Date(b.createdAt || b.date || 0).getTime();

        return dateB - dateA;
      });
  }, [events, projects, approvals, tasks]);

  const unreadCount = notifications.filter(
    (item) => !readIds.includes(item.id)
  ).length;

  // TOGGLE INDIVIDUAL READ STATUS
  function toggleNotificationRead(id) {
    setReadIds((previous) => {
      const updated = previous.includes(id)
        ? previous.filter((readId) => readId !== id)
        : [...previous, id];

      localStorage.setItem(READ_KEY, JSON.stringify(updated));

      return updated;
    });
  }

  // MARK ALL AS READ
  function markAllAsRead() {
    const allIds = notifications.map((item) => item.id);

    setReadIds((previous) => {
      const updated = [...new Set([...previous, ...allIds])];

      localStorage.setItem(READ_KEY, JSON.stringify(updated));

      return updated;
    });
  }

  function openSearchResult(href) {
    router.push(href);
    setSearch("");
    setShowSearchResults(false);
  }

  function openNotification(notification) {
    router.push(notification.href);
    setShowNotifications(false);
  }

  function goToDashboard() {
    router.push("/");
    setShowProfile(false);
  }

  // ADMIN LOGOUT
  function handleLogout() {
    localStorage.removeItem("decordesk-token");
    localStorage.removeItem("decordesk-admin");

    setShowProfile(false);
    router.replace("/login");
    router.refresh();
  }

  function getNotificationIcon(type) {
    if (type === "approval") return ClipboardCheck;
    if (type === "task") return Clock;
    if (type === "overdue") return AlertCircle;
    if (type === "client") return Users;
    if (type === "project") return FolderKanban;

    return BellRing;
  }

  return (
    <header className="topbar">
      <div className="topbar-heading">
        <div className="breadcrumb">
          Workspace <span>/</span> {currentPage}
        </div>

        <h1>{currentPage}</h1>
        <p>Manage your interior design studio efficiently.</p>
      </div>

      <div className="topbar-actions">

        {/* GLOBAL SEARCH */}
        <div className="search-box" style={{ position: "relative" }}>
          <Search size={18} />

          <input
            type="text"
            placeholder="Search projects, clients..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setShowSearchResults(true);
              setShowNotifications(false);
              setShowProfile(false);
            }}
            onFocus={() => {
              if (search.trim()) setShowSearchResults(true);
            }}
          />

          {search ? (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setShowSearchResults(false);
              }}
              aria-label="Clear search"
              style={{
                border: "none",
                background: "transparent",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
              }}
            >
              <X size={16} />
            </button>
          ) : (
            <span className="search-shortcut">⌘ K</span>
          )}

          {showSearchResults && search.trim() && (
            <div className="topbar-search-results">
              <p className="topbar-dropdown-label">Search Results</p>

              {searchResults.length > 0 ? (
                searchResults.map((result, index) => {
                  const ResultIcon = result.icon;

                  return (
                    <button
                      type="button"
                      key={`${result.type}-${result.id || index}`}
                      onClick={() => openSearchResult(result.href)}
                      className="topbar-search-result"
                    >
                      <ResultIcon size={18} color="#53664f" />

                      <span>
                        <strong>{result.title}</strong>
                        <small>{result.subtitle}</small>
                      </span>
                    </button>
                  );
                })
              ) : (
                <p className="topbar-empty-search">
                  No matching results found.
                </p>
              )}
            </div>
          )}
        </div>

        {/* NOTIFICATIONS */}
        <div className="topbar-notification-wrapper">
          <button
            type="button"
            className="notification-btn"
            aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
            aria-expanded={showNotifications}
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
              setShowSearchResults(false);
            }}
          >
            <Bell size={19} />

            {unreadCount > 0 && (
              <span className="notification-count">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="topbar-notification-panel">
              <div className="topbar-notification-header">
                <div>
                  <strong>Notifications</strong>
                  <span>
                    {unreadCount > 0
                      ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
                      : "You're all caught up"}
                  </span>
                </div>

                <button
                  type="button"
                  className="topbar-close-btn"
                  onClick={() => setShowNotifications(false)}
                  aria-label="Close notifications"
                >
                  <X size={18} />
                </button>
              </div>

              {notifications.length > 0 && unreadCount > 0 && (
                <button
                  type="button"
                  className="topbar-mark-read"
                  onClick={markAllAsRead}
                >
                  <CheckCheck size={15} />
                  Mark all as read
                </button>
              )}

              <div className="topbar-notification-list">
                {notifications.length > 0 ? (
                  notifications.map((notification) => {
                    const NotificationIcon = getNotificationIcon(
                      notification.type
                    );

                    const isRead = readIds.includes(notification.id);

                    return (
                      <div
                        key={notification.id}
                        className={`topbar-notification-item ${
                          isRead ? "read" : "unread"
                        }`}
                      >
                        <button
                          type="button"
                          className="topbar-notification-main"
                          onClick={() =>
                            openNotification(notification)
                          }
                        >
                          <span className="topbar-notification-icon">
                            <NotificationIcon size={18} />
                          </span>

                          <span className="topbar-notification-content">
                            <strong>{notification.title}</strong>
                            <small>{notification.message}</small>
                          </span>
                        </button>

                        <button
                          type="button"
                          className="topbar-toggle-read"
                          onClick={() =>
                            toggleNotificationRead(notification.id)
                          }
                        >
                          {isRead ? "Mark as unread" : "Mark as read"}
                        </button>

                        {!isRead && (
                          <span className="topbar-unread-indicator"></span>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="topbar-no-notifications">
                    <span>
                      <CheckCircle2 size={25} />
                    </span>
                    <strong>You're all caught up!</strong>
                    <p>No new notifications at the moment.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ADMIN PROFILE */}
        <div style={{ position: "relative" }}>
          <button
            type="button"
            className="topbar-profile"
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
              setShowSearchResults(false);
            }}
            aria-label="Admin profile menu"
            aria-expanded={showProfile}
            style={{
              border: "none",
              background: "transparent",
              cursor: "pointer",
              font: "inherit",
              color: "inherit",
            }}
          >
            <div className="topbar-avatar">
              {(admin.name || "A").charAt(0).toUpperCase()}
            </div>

            <div className="topbar-user-info">
              <strong>{admin.name}</strong>
              <span>Administrator</span>
            </div>

            <ChevronDown size={16} />
          </button>

          {showProfile && (
            <div className="topbar-profile-menu">
              <div className="topbar-profile-menu-heading">
                <strong>{admin.name}</strong>
                <span>{admin.email || "Administrator"}</span>
              </div>

              <button
                type="button"
                onClick={goToDashboard}
                className="topbar-profile-menu-link"
              >
                <LayoutDashboard size={17} />
                Go to Dashboard
              </button>

              <div className="topbar-profile-account">
                <User size={17} />
                Admin account
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="topbar-profile-menu-link"
                style={{ color: "#b42318" }}
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
