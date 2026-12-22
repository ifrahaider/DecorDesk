
"use client";

import { useEffect, useState } from "react";
import {
  Settings,
  UserRound,
  Building2,
  SlidersHorizontal,
  Save,
  CheckCircle2,
  Mail,
  ShieldCheck,
  Bell,
  Wallet,
  Clock,
  FolderCog,
  CalendarDays,
  LockKeyhole,
  MapPin,
  Globe,
} from "lucide-react";

const defaultSettings = {
  adminName: "Studio Admin",
  email: "",
  role: "Administrator",

  studioName: "Design Studio",
  workspaceEmail: "",
  description: "Interior design project management workspace.",
  studioAddress: "",

  currency: "PKR",
  timezone: "Asia/Karachi",
  dateFormat: "DD/MM/YYYY",
  language: "English",

  emailNotifications: true,
  projectNotifications: true,
  approvalNotifications: true,
  taskNotifications: true,

  defaultProjectStatus: "Planning",
  projectCodePrefix: "DD",
  defaultProjectDuration: "30",
};

const sections = [
  {
    id: "profile",
    label: "Profile",
    description: "Administrator information",
    icon: UserRound,
  },
  {
    id: "workspace",
    label: "Workspace",
    description: "Studio information",
    icon: Building2,
  },
  {
    id: "preferences",
    label: "Preferences",
    description: "Regional preferences",
    icon: SlidersHorizontal,
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Alert preferences",
    icon: Bell,
  },
  {
    id: "projects",
    label: "Project Settings",
    description: "Project defaults",
    icon: FolderCog,
  },
  {
    id: "security",
    label: "Security",
    description: "Account protection",
    icon: ShieldCheck,
  },
];

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("profile");
  const [settings, setSettings] = useState(defaultSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("decordesk-settings");

      if (stored) {
        setSettings({
          ...defaultSettings,
          ...JSON.parse(stored),
        });
      }
    } catch (error) {
      console.error("Unable to load settings:", error);
    }
  }, []);

  const updateSetting = (field, value) => {
    setSettings((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSaved(false);
  };

  const handleSave = (event) => {
    event.preventDefault();

    try {
      localStorage.setItem(
        "decordesk-settings",
        JSON.stringify(settings)
      );

      setSaved(true);
    } catch (error) {
      console.error("Unable to save settings:", error);
      setSaved(false);
    }
  };

  const activeItem = sections.find(
    (section) => section.id === activeSection
  );

  const ActiveIcon = activeItem?.icon || Settings;

  const renderToggle = (field, title, description) => (
    <label className="settings-v2-toggle-row" key={field}>
      <div>
        <strong>{title}</strong>
        <span>{description}</span>
      </div>

      <input
        type="checkbox"
        checked={settings[field]}
        onChange={(e) => updateSetting(field, e.target.checked)}
      />
    </label>
  );

  return (
    <main className="settings-main-content">
      
        {/* SIX SETTINGS CARDS */}
        <div className="settings-v2-grid">
          {sections.map((section) => {
            const Icon = section.icon;
            const isActive = activeSection === section.id;

            return (
              <button
                key={section.id}
                type="button"
                className={`settings-v2-card ${
                  isActive ? "active" : ""
                }`}
                onClick={() => {
                  setActiveSection(section.id);
                  setSaved(false);
                }}
              >
                <div className="settings-v2-card-icon">
                  <Icon size={23} strokeWidth={1.8} />
                </div>

                <div className="settings-v2-card-text">
                  <strong>{section.label}</strong>
                  <span>{section.description}</span>
                </div>

                <div className="settings-v2-card-arrow">
                  →
                </div>
              </button>
            );
          })}
        </div>

        {/* SELECTED SETTINGS CONTENT */}
        <section className="settings-v2-content">

          <div className="settings-v2-content-header">
            <div className="settings-v2-section-icon">
              <ActiveIcon size={22} />
            </div>

            <div>
              <span className="settings-v2-content-eyebrow">
                CONFIGURATION
              </span>

              <h2>{activeItem?.label}</h2>

              <p>{activeItem?.description}</p>
            </div>
          </div>

          <form onSubmit={handleSave}>

            {/* PROFILE */}
            {activeSection === "profile" && (
              <div className="settings-v2-form-section">

                <div className="settings-v2-profile-card">
                  <div className="settings-v2-avatar">
                    {settings.adminName?.charAt(0)?.toUpperCase() || "A"}
                  </div>

                  <div className="settings-v2-profile-info">
                    <strong>
                      {settings.adminName || "Studio Admin"}
                    </strong>
                    <span>{settings.role}</span>
                  </div>

                  <span className="settings-v2-admin-badge">
                    <CheckCircle2 size={13} />
                    Administrator
                  </span>
                </div>

                <div className="settings-v2-fields-grid">

                  <div className="settings-v2-field">
                    <label htmlFor="adminName">Full Name</label>
                    <input
                      id="adminName"
                      type="text"
                      value={settings.adminName}
                      onChange={(e) =>
                        updateSetting("adminName", e.target.value)
                      }
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="settings-v2-field">
                    <label htmlFor="role">Account Role</label>
                    <input
                      id="role"
                      type="text"
                      value={settings.role}
                      readOnly
                    />
                  </div>

                  <div className="settings-v2-field settings-v2-full">
                    <label htmlFor="email">Email Address</label>

                    <div className="settings-v2-input-icon">
                      <Mail size={17} />
                      <input
                        id="email"
                        type="email"
                        value={settings.email}
                        onChange={(e) =>
                          updateSetting("email", e.target.value)
                        }
                        placeholder="Enter your email address"
                      />
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* WORKSPACE */}
            {activeSection === "workspace" && (
              <div className="settings-v2-form-section">

                <div className="settings-v2-workspace-banner">
                  <div className="settings-v2-workspace-symbol">
                    <Building2 size={25} />
                  </div>

                  <div>
                    <strong>
                      {settings.studioName || "Design Studio"}
                    </strong>
                    <span>DecorDesk Workspace</span>
                  </div>
                </div>

                <div className="settings-v2-fields-grid">

                  <div className="settings-v2-field settings-v2-full">
                    <label htmlFor="studioName">Studio Name</label>
                    <input
                      id="studioName"
                      type="text"
                      value={settings.studioName}
                      onChange={(e) =>
                        updateSetting("studioName", e.target.value)
                      }
                      placeholder="Enter studio name"
                      required
                    />
                  </div>

                  <div className="settings-v2-field">
                    <label htmlFor="workspaceEmail">
                      Contact Email
                    </label>

                    <div className="settings-v2-input-icon">
                      <Mail size={17} />
                      <input
                        id="workspaceEmail"
                        type="email"
                        value={settings.workspaceEmail}
                        onChange={(e) =>
                          updateSetting("workspaceEmail", e.target.value)
                        }
                        placeholder="Studio email"
                      />
                    </div>
                  </div>

                  <div className="settings-v2-field">
                    <label htmlFor="studioAddress">Studio Address</label>

                    <div className="settings-v2-input-icon">
                      <MapPin size={17} />
                      <input
                        id="studioAddress"
                        type="text"
                        value={settings.studioAddress}
                        onChange={(e) =>
                          updateSetting("studioAddress", e.target.value)
                        }
                        placeholder="Enter studio address"
                      />
                    </div>
                  </div>

                  <div className="settings-v2-field settings-v2-full">
                    <label htmlFor="description">
                      Workspace Description
                    </label>

                    <textarea
                      id="description"
                      rows={4}
                      value={settings.description}
                      onChange={(e) =>
                        updateSetting("description", e.target.value)
                      }
                      placeholder="Describe your workspace"
                    />
                  </div>

                </div>
              </div>
            )}

            {/* PREFERENCES */}
            {activeSection === "preferences" && (
              <div className="settings-v2-form-section">

                <div className="settings-v2-group-heading">
                  <Globe size={20} />
                  <div>
                    <strong>Regional Preferences</strong>
                    <span>
                      Configure your currency, timezone and display format.
                    </span>
                  </div>
                </div>

                <div className="settings-v2-fields-grid">

                  <div className="settings-v2-field">
                    <label htmlFor="currency">Currency</label>
                    <select
                      id="currency"
                      value={settings.currency}
                      onChange={(e) =>
                        updateSetting("currency", e.target.value)
                      }
                    >
                      <option value="PKR">PKR – Pakistani Rupee</option>
                      <option value="USD">USD – US Dollar</option>
                      <option value="GBP">GBP – British Pound</option>
                      <option value="EUR">EUR – Euro</option>
                      <option value="AED">AED – UAE Dirham</option>
                    </select>
                  </div>

                  <div className="settings-v2-field">
                    <label htmlFor="timezone">Timezone</label>
                    <select
                      id="timezone"
                      value={settings.timezone}
                      onChange={(e) =>
                        updateSetting("timezone", e.target.value)
                      }
                    >
                      <option value="Asia/Karachi">
                        Pakistan (UTC+05:00)
                      </option>
                      <option value="Asia/Dubai">
                        Dubai (UTC+04:00)
                      </option>
                      <option value="Europe/London">
                        London
                      </option>
                      <option value="America/New_York">
                        New York
                      </option>
                    </select>
                  </div>

                  <div className="settings-v2-field">
                    <label htmlFor="dateFormat">Date Format</label>
                    <select
                      id="dateFormat"
                      value={settings.dateFormat}
                      onChange={(e) =>
                        updateSetting("dateFormat", e.target.value)
                      }
                    >
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    </select>
                  </div>

                  <div className="settings-v2-field">
                    <label htmlFor="language">Language</label>
                    <select
                      id="language"
                      value={settings.language}
                      onChange={(e) =>
                        updateSetting("language", e.target.value)
                      }
                    >
                      <option value="English">English</option>
                      <option value="Urdu">Urdu</option>
                    </select>
                  </div>

                </div>
              </div>
            )}

            {/* NOTIFICATIONS */}
            {activeSection === "notifications" && (
              <div className="settings-v2-form-section">

                <div className="settings-v2-group-heading">
                  <Bell size={20} />
                  <div>
                    <strong>Notification Preferences</strong>
                    <span>
                      Choose which notifications you want enabled.
                    </span>
                  </div>
                </div>

                <div className="settings-v2-toggle-list">
                  {renderToggle(
                    "emailNotifications",
                    "Email Notifications",
                    "Receive general updates by email."
                  )}

                  {renderToggle(
                    "projectNotifications",
                    "Project Notifications",
                    "Receive updates about project activities."
                  )}

                  {renderToggle(
                    "approvalNotifications",
                    "Approval Notifications",
                    "Get notified about pending approvals."
                  )}

                  {renderToggle(
                    "taskNotifications",
                    "Task Reminders",
                    "Receive reminders about project tasks."
                  )}
                </div>
              </div>
            )}

            {/* PROJECT SETTINGS */}
            {activeSection === "projects" && (
              <div className="settings-v2-form-section">

                <div className="settings-v2-group-heading">
                  <FolderCog size={20} />
                  <div>
                    <strong>Project Defaults</strong>
                    <span>
                      Set default values for your interior design projects.
                    </span>
                  </div>
                </div>

                <div className="settings-v2-fields-grid">

                  <div className="settings-v2-field">
                    <label htmlFor="defaultProjectStatus">
                      Default Project Status
                    </label>
                    <select
                      id="defaultProjectStatus"
                      value={settings.defaultProjectStatus}
                      onChange={(e) =>
                        updateSetting(
                          "defaultProjectStatus",
                          e.target.value
                        )
                      }
                    >
                      <option value="Planning">Planning</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  <div className="settings-v2-field">
                    <label htmlFor="projectCodePrefix">
                      Project Code Prefix
                    </label>
                    <input
                      id="projectCodePrefix"
                      type="text"
                      maxLength={5}
                      value={settings.projectCodePrefix}
                      onChange={(e) =>
                        updateSetting(
                          "projectCodePrefix",
                          e.target.value.toUpperCase()
                        )
                      }
                      placeholder="DD"
                    />
                  </div>

                  <div className="settings-v2-field">
                    <label htmlFor="defaultProjectDuration">
                      Default Project Duration
                    </label>
                    <div className="settings-v2-input-icon">
                      <Clock size={17} />
                      <input
                        id="defaultProjectDuration"
                        type="number"
                        min="1"
                        value={settings.defaultProjectDuration}
                        onChange={(e) =>
                          updateSetting(
                            "defaultProjectDuration",
                            e.target.value
                          )
                        }
                        placeholder="30"
                      />
                    </div>
                    <span className="settings-v2-field-hint">
                      Duration in days.
                    </span>
                  </div>

                </div>

                <div className="settings-v2-info-note">
                  <CalendarDays size={18} />
                  <span>
                    These are saved as your preferred defaults. They will
                    need to be connected to project creation before they
                    automatically affect new projects.
                  </span>
                </div>
              </div>
            )}

            {/* SECURITY */}
            {activeSection === "security" && (
              <div className="settings-v2-form-section">

                <div className="settings-v2-security-banner">
                  <div className="settings-v2-security-icon">
                    <ShieldCheck size={27} />
                  </div>

                  <div>
                    <strong>Account Security</strong>
                    <span>
                      Review the current security setup for your workspace.
                    </span>
                  </div>
                </div>

                <div className="settings-v2-security-row">
                  <div className="settings-v2-security-row-icon">
                    <UserRound size={19} />
                  </div>

                  <div>
                    <strong>Account Role</strong>
                    <span>{settings.role}</span>
                  </div>
                </div>

                <div className="settings-v2-security-row">
                  <div className="settings-v2-security-row-icon">
                    <LockKeyhole size={19} />
                  </div>

                  <div>
                    <strong>Password Management</strong>
                    <span>
                      Password changes are not available until backend
                      authentication is connected.
                    </span>
                  </div>

                  <span className="settings-v2-status-badge">
                    Not connected
                  </span>
                </div>

                <div className="settings-v2-info-note">
                  <ShieldCheck size={18} />
                  <span>
                    Your current Settings page stores preferences in this
                    browser. It does not provide login authentication or
                    password protection.
                  </span>
                </div>
              </div>
            )}

            {/* SAVE FOOTER */}
            {activeSection !== "security" && (
              <div className="settings-v2-form-footer">
                <div className="settings-v2-save-message">
                  {saved && (
                    <>
                      <CheckCircle2 size={17} />
                      <span>Settings saved successfully.</span>
                    </>
                  )}
                </div>

                <button
                  type="submit"
                  className="settings-v2-save-btn"
                >
                  <Save size={17} />
                  Save Changes
                </button>
              </div>
            )}

          </form>
        </section>

    </main>
  );
}
