
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FolderKanban,
  Clock3,
  CircleCheck,
  ClipboardCheck,
} from "lucide-react";

const API_URL = "http://localhost:5000/api/projects";

export default function Home() {
  const router = useRouter();

  const [projects, setProjects] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load projects directly from MongoDB through the backend API
  useEffect(() => {
    let isMounted = true;

    async function loadProjects() {
      try {
        const response = await fetch(API_URL, {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to load projects");
        }

        const data = await response.json();

        if (isMounted) {
          setProjects(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("Dashboard loading error:", error);

        if (isMounted) {
          setProjects([]);
        }
      } finally {
        if (isMounted) {
          setIsLoaded(true);
        }
      }
    }

    loadProjects();

    // Refresh data when returning to the Dashboard
    window.addEventListener("focus", loadProjects);

    return () => {
      isMounted = false;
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

            <h3>{isLoaded ? stat.value.toString().padStart(2, "0") : "--"}</h3>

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

        {!isLoaded ? (
          <div className="no-projects">Loading projects...</div>
        ) : recentProjects.length > 0 ? (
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
        ) : (
          <div className="no-projects">
            No projects available. Add your first project!
          </div>
        )}

      </section>

    </main>
  );
}
