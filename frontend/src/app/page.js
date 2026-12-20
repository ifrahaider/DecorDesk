
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FolderKanban,
  Clock3,
  CircleCheck,
  ClipboardCheck,
} from "lucide-react";

const STORAGE_KEY = "decorDeskProjects";

export default function Home() {
  const router = useRouter();

  const [projects, setProjects] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load actual projects from browser storage
  useEffect(() => {
    function loadProjects() {
      try {
        const savedProjects = localStorage.getItem(STORAGE_KEY);
        const parsedProjects = savedProjects
          ? JSON.parse(savedProjects)
          : [];

        setProjects(Array.isArray(parsedProjects) ? parsedProjects : []);
      } catch (error) {
        console.error("Error loading dashboard projects:", error);
        setProjects([]);
      }

      setIsLoaded(true);
    }

    loadProjects();

    // Refresh dashboard data when returning to this page
    window.addEventListener("focus", loadProjects);

    return () => {
      window.removeEventListener("focus", loadProjects);
    };
  }, []);

  const totalProjects = projects.length;

  const activeProjects = projects.filter(
    (project) => project.status === "In Progress"
  ).length;

  const completedProjects = projects.filter(
    (project) => project.status === "Completed"
  ).length;

  const pendingApprovals = projects.filter(
    (project) => project.status === "Under Review"
  ).length;

  const recentProjects = projects.slice(0, 3);

  const statistics = [
    {
      title: "Total Projects",
      value: totalProjects,
      description: "All projects",
      icon: <FolderKanban size={19} />,
      iconClass: "",
    },
    {
      title: "Active Projects",
      value: activeProjects,
      description: "Currently running",
      icon: <Clock3 size={19} />,
      iconClass: "green",
    },
    {
      title: "Completed",
      value: completedProjects,
      description: "Successfully finished",
      icon: <CircleCheck size={19} />,
      iconClass: "blue",
    },
    {
      title: "Pending Approvals",
      value: pendingApprovals,
      description: "Waiting for clients",
      icon: <ClipboardCheck size={19} />,
      iconClass: "gold",
    },
  ];

  return (
    <main className="main-content">

      {/* Statistics */}
      <section className="stats">
        {statistics.map((stat) => (
          <div className="stat-card project-stat-card" key={stat.title}>
            <div className={`project-stat-icon ${stat.iconClass}`}>
              {stat.icon}
            </div>

            <p>{stat.title}</p>

            <h3>{stat.value.toString().padStart(2, "0")}</h3>

            <span>{stat.description}</span>
          </div>
        ))}
      </section>

      {/* Recent Projects */}
      <section className="projects-section">

        <div className="section-heading">
          <h2>Recent Projects</h2>

          <button onClick={() => router.push("/projects")}>
            + New Project
          </button>
        </div>

        {isLoaded && recentProjects.length > 0 ? (
          recentProjects.map((project) => (
            <div className="project-card" key={project.id}>

              <div>
                <h3>{project.name}</h3>

                <p>
                  {project.type} · Client: {project.client || "Not assigned"}
                </p>
              </div>

              <span
                className={`project-status ${
                  project.status === "In Progress"
                    ? "status-progress"
                    : project.status === "Under Review"
                    ? "status-review"
                    : "status-completed"
                }`}
              >
                {project.status}
              </span>

            </div>
          ))
        ) : isLoaded ? (
          <div className="no-projects">
            No projects available. Add your first project!
          </div>
        ) : null}

      </section>

    </main>
  );
}
