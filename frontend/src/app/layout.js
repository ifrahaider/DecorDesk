
import "./globals.css";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

export const metadata = {
  title: "DecorDesk | Interior Design Management",
  description:
    "Manage interior design projects, clients, budgets and materials with DecorDesk.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="app-shell">
          <Sidebar />

          <div className="app-content">
            <Topbar />
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
