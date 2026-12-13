
export default function Home() {
  return (
    <main className="main-content">

      {/* Statistics */}
      <section className="stats">

        <div className="stat-card">
          <p>Total Projects</p>
          <h2>12</h2>
          <span>All projects</span>
        </div>

        <div className="stat-card">
          <p>Active Projects</p>
          <h2>08</h2>
          <span>Currently running</span>
        </div>

        <div className="stat-card">
          <p>Completed</p>
          <h2>04</h2>
          <span>Successfully finished</span>
        </div>

        <div className="stat-card">
          <p>Pending Approvals</p>
          <h2>03</h2>
          <span>Waiting for clients</span>
        </div>

      </section>

      {/* Recent Projects */}
      <section className="projects-section">

        <div className="section-heading">
          <h2>Recent Projects</h2>
          <button>+ New Project</button>
        </div>

        <div className="project-card">
          <div>
            <h3>Modern Living Room</h3>
            <p>Residential · Client: Sarah Ahmed</p>
          </div>
          <span className="status progress">In Progress</span>
        </div>

        <div className="project-card">
          <div>
            <h3>Luxury Bedroom Design</h3>
            <p>Residential · Client: Ali Khan</p>
          </div>
          <span className="status review">Under Review</span>
        </div>

        <div className="project-card">
          <div>
            <h3>Office Interior Design</h3>
            <p>Commercial · Client: ABC Company</p>
          </div>
          <span className="status completed">Completed</span>
        </div>

      </section>

    </main>
  );
}
