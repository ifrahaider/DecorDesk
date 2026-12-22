"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FolderKanban,
  Users,
  Wallet,
  ReceiptText,
  TrendingDown,
  CheckCircle2,
  Clock,
  CalendarDays,
  PiggyBank,
  RefreshCw,
  AlertCircle,
  Download,
} from "lucide-react";
import ExcelJS from "exceljs";

const PROJECTS_API = "http://localhost:5000/api/projects";
const CLIENTS_API = "http://localhost:5000/api/clients";
const EXPENSES_API = "http://localhost:5000/api/expenses";

const categoryPalette = [
  "#16A085",
  "#3B82F6",
  "#F59E0B",
  "#8B5CF6",
  "#EC4899",
  "#10B981",
  "#F97316",
  "#64748B",
];

const statusColors = {
  Completed: "#10B981",
  "In Progress": "#3B82F6",
  "Under Review": "#F59E0B",
  Other: "#94A3B8",
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getProjectStatus = (status) => {
  const validStatuses = [
    "Completed",
    "In Progress",
    "Under Review",
  ];

  return validStatuses.includes(status) ? status : "Other";
};

const getStatusClass = (status) => {
  if (status === "Completed") return "completed";
  if (status === "In Progress") return "in-progress";
  if (status === "Under Review") return "under-review";
  return "other";
};

const getExpenseDescription = (expense) =>
  expense.description || expense.title || expense.notes || "Expense";

const getArrayData = (data, key) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.[key])) return data.data[key];
  return [];
};

function makeDonutGradient(items) {
  const total = items.reduce(
    (sum, item) => sum + Number(item.value || 0),
    0
  );

  if (!total) return "#E8EAE5";

  let current = 0;

  const sections = items
    .filter((item) => item.value > 0)
    .map((item) => {
      const start = current;
      const percentage = (item.value / total) * 100;
      current += percentage;

      return `${item.color} ${start}% ${current}%`;
    });

  return `conic-gradient(${sections.join(", ")})`;
}

function DonutChart({
  items,
  totalLabel,
  totalValue,
  formatLegendValue,
}) {
  const gradient = makeDonutGradient(items);

  return (
    <div className="reports-donut-wrapper">
      <div
        className="reports-donut"
        style={{ background: gradient }}
      >
        <div className="reports-donut-center">
          <span>{totalLabel}</span>
          <strong>{totalValue}</strong>
        </div>
      </div>

      <div className="reports-chart-legend">
        {items.map((item, index) => (
          <div
            className="reports-legend-item"
            key={`${item.label}-${index}`}
          >
            <div className="reports-legend-left">
              <span
                className="reports-legend-dot"
                style={{ background: item.color }}
              />

              <span className="reports-legend-label">
                {item.label}
              </span>
            </div>

            <strong>
              {formatLegendValue
                ? formatLegendValue(item.value)
                : item.value}
            </strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH REPORT DATA
  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [
        projectsResponse,
        clientsResponse,
        expensesResponse,
      ] = await Promise.all([
        fetch(PROJECTS_API, { cache: "no-store" }),
        fetch(CLIENTS_API, { cache: "no-store" }),
        fetch(EXPENSES_API, { cache: "no-store" }),
      ]);

      if (
        !projectsResponse.ok ||
        !clientsResponse.ok ||
        !expensesResponse.ok
      ) {
        throw new Error("Unable to load report data.");
      }

      const [
        projectsData,
        clientsData,
        expensesData,
      ] = await Promise.all([
        projectsResponse.json(),
        clientsResponse.json(),
        expensesResponse.json(),
      ]);

      setProjects(getArrayData(projectsData, "projects"));
      setClients(getArrayData(clientsData, "clients"));
      setExpenses(getArrayData(expensesData, "expenses"));
    } catch (err) {
      console.error("Reports error:", err);

      setError(
        "Could not load reports. Please check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // MAIN STATISTICS
  const stats = useMemo(() => {
    const totalProjects = projects.length;
    const totalClients = clients.length;

    const completedProjects = projects.filter(
      (project) => project.status === "Completed"
    ).length;

    const activeProjects = projects.filter(
      (project) => project.status === "In Progress"
    ).length;

    const totalBudget = projects.reduce(
      (sum, project) =>
        sum + (Number(project.budget) || 0),
      0
    );

    const totalExpenses = expenses.reduce(
      (sum, expense) =>
        sum + (Number(expense.amount) || 0),
      0
    );

    const remainingBudget = totalBudget - totalExpenses;

    const budgetUtilization =
      totalBudget > 0
        ? Math.min(
            (totalExpenses / totalBudget) * 100,
            100
          )
        : 0;

    const completionRate =
      totalProjects > 0
        ? (completedProjects / totalProjects) * 100
        : 0;

    return {
      totalProjects,
      totalClients,
      completedProjects,
      activeProjects,
      totalBudget,
      totalExpenses,
      remainingBudget,
      budgetUtilization,
      completionRate,
    };
  }, [projects, clients, expenses]);

  // PROJECT STATUS CHART
  const statusData = useMemo(() => {
    const statuses = [
      "Completed",
      "In Progress",
      "Under Review",
      "Other",
    ];

    return statuses
      .map((status) => ({
        label: status,
        value: projects.filter(
          (project) =>
            getProjectStatus(project.status) === status
        ).length,
        color: statusColors[status],
      }))
      .filter((item) => item.value > 0);
  }, [projects]);

  // EXPENSE CATEGORY CHART
  const categoryData = useMemo(() => {
    const categoryTotals = {};

    expenses.forEach((expense) => {
      const category = expense.category || "Other";

      categoryTotals[category] =
        (categoryTotals[category] || 0) +
        (Number(expense.amount) || 0);
    });

    return Object.entries(categoryTotals)
      .map(([category, amount]) => ({
        label: category,
        value: amount,
      }))
      .sort((a, b) => b.value - a.value)
      .map((item, index) => ({
        ...item,
        color:
          categoryPalette[index % categoryPalette.length],
      }));
  }, [expenses]);

  // SORT PROJECTS BY NEWEST FIRST
  const sortedProjects = useMemo(
    () =>
      [...projects].sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      ),
    [projects]
  );

  // SORT EXPENSES BY NEWEST FIRST
  const sortedExpenses = useMemo(
    () =>
      [...expenses].sort(
        (a, b) =>
          new Date(b.date || b.createdAt || 0) -
          new Date(a.date || a.createdAt || 0)
      ),
    [expenses]
  );

  const exportReportsToExcel = async () => {
    try {
      const workbook = new ExcelJS.Workbook();

      workbook.creator = "DecorDesk";
      workbook.subject = "Interior Design Management Reports";
      workbook.title = "DecorDesk Reports";
      workbook.created = new Date();

      const green = "263B32";
      const beige = "D9C6A5";
      const borderColor = "DDE3DC";
      const alternateRow = "F7F8F5";

      // Add table borders and alignment
      const addBorders = (row) => {
        row.eachCell((cell) => {
          cell.border = {
            bottom: {
              style: "thin",
              color: { argb: borderColor },
            },
          };

          cell.alignment = {
            vertical: "middle",
            wrapText: true,
          };
        });
      };

      // Style worksheet title
      const styleTitle = (sheet, title, lastColumn) => {
        sheet.mergeCells(1, 1, 1, lastColumn);

        const titleCell = sheet.getCell(1, 1);

        titleCell.value = title;
        titleCell.font = {
          name: "Arial",
          size: 17,
          bold: true,
          color: { argb: "FFFFFF" },
        };

        titleCell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: green },
        };

        titleCell.alignment = {
          vertical: "middle",
          horizontal: "left",
        };

        sheet.getRow(1).height = 36;

        sheet.mergeCells(2, 1, 2, lastColumn);

        const dateCell = sheet.getCell(2, 1);

        dateCell.value = `Generated on ${new Date().toLocaleDateString(
          "en-PK"
        )}`;

        dateCell.font = {
          italic: true,
          size: 10,
          color: { argb: "68756C" },
        };

        dateCell.alignment = {
          vertical: "middle",
        };

        sheet.getRow(2).height = 23;
      };

      // Style table headings
      const styleHeader = (row) => {
        row.height = 30;

        row.eachCell((cell) => {
          cell.font = {
            name: "Arial",
            bold: true,
            color: { argb: green },
            size: 10,
          };

          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: beige },
          };

          cell.alignment = {
            vertical: "middle",
            horizontal: "left",
            wrapText: true,
          };

          cell.border = {
            bottom: {
              style: "medium",
              color: { argb: green },
            },
          };
        });
      };

      // Alternate row backgrounds
      const addAlternatingFill = (row, rowIndex) => {
        if (rowIndex % 2 === 0) {
          row.eachCell((cell) => {
            cell.fill = {
              type: "pattern",
              pattern: "solid",
              fgColor: { argb: alternateRow },
            };
          });
        }
      };

      const financialSheet = workbook.addWorksheet(
        "Financial Summary"
      );

      financialSheet.columns = [
        { header: "Financial Metric", key: "metric", width: 34 },
        { header: "Value", key: "value", width: 25 },
      ];

      styleTitle(
        financialSheet,
        "DECORDESK | FINANCIAL SUMMARY",
        2
      );

      financialSheet.addRow([]);

      const financialHeader = financialSheet.addRow([
        "Financial Metric",
        "Value",
      ]);

      styleHeader(financialHeader);

      const financialRows = [
        ["Total Projects", stats.totalProjects],
        ["Total Clients", stats.totalClients],
        ["Completed Projects", stats.completedProjects],
        ["Active Projects", stats.activeProjects],
        ["Total Project Budget", stats.totalBudget],
        ["Total Expenses", stats.totalExpenses],
        ["Remaining Budget", stats.remainingBudget],
        ["Budget Utilization", stats.budgetUtilization / 100],
        ["Project Completion Rate", stats.completionRate / 100],
      ];

      financialRows.forEach((item, index) => {
        const row = financialSheet.addRow(item);

        addBorders(row);
        addAlternatingFill(row, index);

        if (index >= 4 && index <= 6) {
          row.getCell(2).numFmt = '"PKR" #,##0';
        }

        if (index >= 7) {
          row.getCell(2).numFmt = "0.0%";
        }

        row.height = 23;
      });

      financialSheet.views = [
        { state: "frozen", ySplit: 4 },
      ];

      financialSheet.autoFilter = {
        from: "A4",
        to: "B4",
      };

      const projectSheet = workbook.addWorksheet(
        "Project Records"
      );

      projectSheet.columns = [
        { width: 30 },
        { width: 25 },
        { width: 22 },
        { width: 20 },
        { width: 20 },
        { width: 20 },
      ];

      styleTitle(
        projectSheet,
        "DECORDESK | PROJECT RECORDS",
        6
      );

      projectSheet.addRow([]);

      const projectHeader = projectSheet.addRow([
        "Project Name",
        "Client",
        "Project Type",
        "Budget (PKR)",
        "Status",
        "Created Date",
      ]);

      styleHeader(projectHeader);

      sortedProjects.forEach((project, index) => {
        const row = projectSheet.addRow([
          project.name || "Untitled Project",
          project.client || "—",
          project.type || "—",
          Number(project.budget) || 0,
          project.status || "Other",
          formatDate(project.createdAt),
        ]);

        row.getCell(4).numFmt = '"PKR" #,##0';

        addBorders(row);
        addAlternatingFill(row, index);

        row.height = 24;
      });

      projectSheet.autoFilter = {
        from: "A4",
        to: "F4",
      };

      projectSheet.views = [
        { state: "frozen", ySplit: 4 },
      ];

      const expenseSheet = workbook.addWorksheet(
        "Expense Records"
      );

      expenseSheet.columns = [
        { width: 32 },
        { width: 26 },
        { width: 20 },
        { width: 24 },
        { width: 20 },
        { width: 20 },
      ];

      styleTitle(
        expenseSheet,
        "DECORDESK | EXPENSE RECORDS",
        6
      );

      expenseSheet.addRow([]);

      const expenseHeader = expenseSheet.addRow([
        "Description",
        "Project",
        "Category",
        "Vendor",
        "Amount (PKR)",
        "Date",
      ]);

      styleHeader(expenseHeader);

      sortedExpenses.forEach((expense, index) => {
        const row = expenseSheet.addRow([
          getExpenseDescription(expense),
          expense.projectName || expense.project?.name || "—",
          expense.category || "Other",
          expense.vendor || "—",
          Number(expense.amount) || 0,
          formatDate(expense.date || expense.createdAt),
        ]);

        row.getCell(5).numFmt = '"PKR" #,##0';

        addBorders(row);
        addAlternatingFill(row, index);

        row.height = 24;
      });

      expenseSheet.autoFilter = {
        from: "A4",
        to: "F4",
      };

      expenseSheet.views = [
        { state: "frozen", ySplit: 4 },
      ];

      const buffer = await workbook.xlsx.writeBuffer();

      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;

      link.download = `DecorDesk-Reports-${new Date()
        .toISOString()
        .slice(0, 10)}.xlsx`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);
    } catch (err) {
      console.error("Excel export error:", err);

      window.alert(
        "Could not export the Excel report. Please try again."
      );
    }
  };

  // LOADING STATE
  if (loading) {
    return (
      <main className="reports-main-content">
        <div className="reports-page">
          <div className="reports-loading">
            <div className="reports-loader" />
            <p>Preparing your reports...</p>
          </div>
        </div>
      </main>
    );
  }

  // ERROR STATE
  if (error) {
    return (
      <main className="reports-main-content">
        <div className="reports-page">
          <div className="reports-error">
            <AlertCircle size={30} />

            <h3>Unable to load reports</h3>

            <p>{error}</p>

            <button
              className="reports-retry-btn"
              onClick={fetchReports}
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="reports-main-content">
      <div className="reports-page">

        {/* FOUR SUMMARY CARDS */}
        <div className="reports-stats">

          <div className="reports-stat-card">
            <div className="reports-stat-top">
              <div className="reports-stat-icon green">
                <FolderKanban size={21} />
              </div>

              <span className="reports-stat-caption">
                Overall
              </span>
            </div>

            <h2>{stats.totalProjects}</h2>
            <p>Total Projects</p>
          </div>

          <div className="reports-stat-card">
            <div className="reports-stat-top">
              <div className="reports-stat-icon blue">
                <Users size={21} />
              </div>

              <span className="reports-stat-caption">
                Registered
              </span>
            </div>

            <h2>{stats.totalClients}</h2>
            <p>Total Clients</p>
          </div>

          <div className="reports-stat-card">
            <div className="reports-stat-top">
              <div className="reports-stat-icon amber">
                <CheckCircle2 size={21} />
              </div>

              <span className="reports-stat-caption">
                Finished
              </span>
            </div>

            <h2>{stats.completedProjects}</h2>
            <p>Completed Projects</p>
          </div>

          <div className="reports-stat-card">
            <div className="reports-stat-top">
              <div className="reports-stat-icon purple">
                <Clock size={21} />
              </div>

              <span className="reports-stat-caption">
                Ongoing
              </span>
            </div>

            <h2>{stats.activeProjects}</h2>
            <p>Active Projects</p>
          </div>

        </div>

        {/* FINANCIAL OVERVIEW */}
        <section className="reports-financial-overview">
           <div className="reports-financial-heading">
  <div className="reports-financial-title">
    <span className="reports-financial-eyebrow">
      FINANCIAL OVERVIEW
    </span>

    <h2>Project Financial Summary</h2>

    <p>
      A complete overview of your project budget and expenses.
    </p>
  </div>

  <div className="reports-financial-actions">
    <button
  className="reports-export-btn"
  onClick={exportReportsToExcel}
  title="Export Excel Report"
  aria-label="Export Excel Report"
>
  <Download size={17} />
  <span>Export</span>
</button>
  </div>
</div>
                
          <div className="reports-financial-grid">

            <div className="reports-financial-item">
              <div className="reports-financial-item-top">
                <span>Total Project Budget</span>
                <Wallet size={18} />
              </div>

              <h3>{formatCurrency(stats.totalBudget)}</h3>

              <small>
                Combined budget of all projects
              </small>
            </div>

            <div className="reports-financial-item">
              <div className="reports-financial-item-top">
                <span>Total Expenses</span>
                <TrendingDown size={18} />
              </div>

              <h3>{formatCurrency(stats.totalExpenses)}</h3>

              <small>
                Recorded project spending
              </small>
            </div>

            <div className="reports-financial-item">
              <div className="reports-financial-item-top">
                <span>Remaining Budget</span>
                <PiggyBank size={18} />
              </div>

              <h3>{formatCurrency(stats.remainingBudget)}</h3>

              <small>
                Budget remaining after expenses
              </small>
            </div>

          </div>

          {/* BUDGET UTILIZATION */}
          <div className="reports-budget-progress">

            <div className="reports-budget-progress-heading">
              <span>Budget Utilization</span>

              <strong>
                {stats.budgetUtilization.toFixed(1)}%
              </strong>
            </div>

            <div className="reports-budget-track">
              <div
                className="reports-budget-fill"
                style={{
                  width: `${stats.budgetUtilization}%`,
                }}
              />
            </div>

            <div className="reports-budget-bottom">
              <span>
                {formatCurrency(stats.totalExpenses)} spent
              </span>

              <span>
                {formatCurrency(stats.totalBudget)} total budget
              </span>
            </div>

          </div>

        </section>

        {/* ANALYTICS CHARTS */}
        <div className="reports-analysis-grid">

          {/* PROJECT STATUS */}
          <section className="reports-chart-card">

            <div className="reports-section-heading">
              <div>
                <h3>Project Status</h3>
                <p>Distribution of all projects</p>
              </div>

              <div className="reports-chart-heading-icon">
                <FolderKanban size={19} />
              </div>
            </div>

            {statusData.length > 0 ? (
              <DonutChart
                items={statusData}
                totalLabel="Projects"
                totalValue={stats.totalProjects}
              />
            ) : (
              <div className="reports-empty-chart">
                No project data available
              </div>
            )}

          </section>

          {/* EXPENSE BREAKDOWN */}
          <section className="reports-chart-card">

            <div className="reports-section-heading">
              <div>
                <h3>Expense Breakdown</h3>
                <p>Expenses grouped by category</p>
              </div>

              <div className="reports-chart-heading-icon">
                <ReceiptText size={19} />
              </div>
            </div>

            {categoryData.length > 0 ? (
              <DonutChart
                items={categoryData}
                totalLabel="Total spent"
                totalValue={formatCurrency(stats.totalExpenses)}
                formatLegendValue={formatCurrency}
              />
            ) : (
              <div className="reports-empty-chart">
                No expense data available
              </div>
            )}

          </section>

        </div>

        {/* PROJECT SUMMARY TABLE */}
        <section className="reports-table-section">

          <div className="reports-section-heading">
            <div>
              <h3>Project Summary</h3>
              <p>
                Overview of all your interior design projects
              </p>
            </div>

            <span className="reports-table-count">
              {projects.length} Projects
            </span>
          </div>

          <div className="reports-table-wrapper">
            <table className="reports-table">

              <thead>
                <tr>
                  <th>Project Name</th>
                  <th>Client</th>
                  <th>Project Type</th>
                  <th>Budget</th>
                  <th>Status</th>
                  <th>Created Date</th>
                </tr>
              </thead>

              <tbody>
                {sortedProjects.length > 0 ? (
                  sortedProjects.map((project, index) => (
                    <tr key={project._id || index}>
                      <td className="reports-project-name">
                        {project.name || "Untitled Project"}
                      </td>

                      <td>{project.client || "—"}</td>

                      <td>{project.type || "—"}</td>

                      <td className="reports-amount">
                        {formatCurrency(project.budget)}
                      </td>

                      <td>
                        <span
                          className={`reports-status-badge ${getStatusClass(
                            project.status
                          )}`}
                        >
                          {project.status || "Other"}
                        </span>
                      </td>

                      <td>
                        <span className="reports-date">
                          <CalendarDays size={14} />
                          {formatDate(project.createdAt)}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="6"
                      className="reports-empty-row"
                    >
                      No projects found.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>

        </section>

        {/* EXPENSE RECORDS TABLE */}
        <section className="reports-table-section">

          <div className="reports-section-heading">
            <div>
              <h3>Expense Records</h3>
              <p>Latest recorded project expenses</p>
            </div>

            <span className="reports-table-count">
              {expenses.length} Records
            </span>
          </div>

          <div className="reports-table-wrapper">
            <table className="reports-table">

              <thead>
                <tr>
                  <th>Description</th>
                  <th>Project</th>
                  <th>Category</th>
                  <th>Vendor</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {sortedExpenses.length > 0 ? (
                  sortedExpenses.map((expense, index) => (
                    <tr key={expense._id || index}>
                      <td className="reports-project-name">
                        {getExpenseDescription(expense)}
                      </td>

                      <td>
                        {expense.projectName ||
                          expense.project?.name ||
                          "—"}
                      </td>

                      <td>
                        <span className="reports-category-tag">
                          {expense.category || "Other"}
                        </span>
                      </td>

                      <td>{expense.vendor || "—"}</td>

                      <td className="reports-amount">
                        {formatCurrency(expense.amount)}
                      </td>

                      <td>
                        <span className="reports-date">
                          <CalendarDays size={14} />
                          {formatDate(
                            expense.date || expense.createdAt
                          )}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="6"
                      className="reports-empty-row"
                    >
                      No expense records found.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>
          </div>

        </section>

      </div>
    </main>
  );
}