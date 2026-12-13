
export default function Projects() {
  const projects = [
    {
      id: 1,
      name: "Modern Living Room",
      client: "Sarah Ahmed",
      type: "Residential",
      budget: "Rs. 800,000",
      status: "In Progress",
    },
    {
      id: 2,
      name: "Luxury Bedroom",
      client: "Ali Khan",
      type: "Residential",
      budget: "Rs. 500,000",
      status: "Under Review",
    },
    {
      id: 3,
      name: "Office Interior",
      client: "ABC Company",
      type: "Commercial",
      budget: "Rs. 1,200,000",
      status: "Completed",
    },
  ];

  return (
    <main className="main-content">
      <header className="topbar">
        <div>
          <h2>Projects</h2>
          <p>Manage and track all your interior design projects.</p>
        </div>

        <button className="new-project-btn">
          + New Project
        </button>
      </header>

      <section className="projects-section">
        <h2>All Projects</h2>

        <div className="project-list">
          {projects.map((project) => (
            <div className="project-card" key={project.id}>
              <div>
                <h3>{project.name}</h3>
                <p>Client: {project.client}</p>
                <p>Type: {project.type}</p>
                <p>Budget: {project.budget}</p>
              </div>

              <span className="status progress">
                {project.status}
              </span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
