
export default function Clients() {
  const clients = [
    {
      id: 1,
      name: "Sarah Ahmed",
      email: "sarah@gmail.com",
      phone: "0300-1234567",
      projects: 2,
    },
    {
      id: 2,
      name: "Ali Khan",
      email: "ali@gmail.com",
      phone: "0312-7654321",
      projects: 1,
    },
    {
      id: 3,
      name: "ABC Company",
      email: "contact@abc.com",
      phone: "042-1234567",
      projects: 3,
    },
  ];

  return (
    <main className="main-content">

      <header className="topbar">
        <div>
          <h2>Clients</h2>
          <p>Manage your interior design clients.</p>
        </div>

        <button className="new-project-btn">
          + Add Client
        </button>
      </header>

      <section className="projects-section">
        <h2>All Clients</h2>

        {clients.map((client) => (
          <div className="project-card" key={client.id}>
            <div>
              <h3>{client.name}</h3>
              <p>Email: {client.email}</p>
              <p>Phone: {client.phone}</p>
              <p>Total Projects: {client.projects}</p>
            </div>

            <span className="status progress">
              Active Client
            </span>
          </div>
        ))}

      </section>
    </main>
  );
}
