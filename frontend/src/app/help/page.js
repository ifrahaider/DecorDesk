
"use client";

import { useState } from "react";
import {
  ChevronDown,
  Mail,
  Headphones,
} from "lucide-react";

const faqs = [
  {
    question: "How do I create a new project?",
    answer:
      "Open the Projects module, select Add Project, enter the project details and client information, then save your project.",
  },
  {
    question: "How can I manage client information?",
    answer:
      "Go to the Clients module to add new clients, view their details and update existing client records.",
  },
  {
    question: "What is the purpose of Design Studio?",
    answer:
      "Design Studio allows you to create and manage interior design concepts and organize visual ideas for your projects.",
  },
  {
    question: "How do I manage materials and expenses?",
    answer:
      "Use the Materials module to manage material records and Budget & Expenses to maintain project budgets and expense records.",
  },
  {
    question: "How can I track project tasks and approvals?",
    answer:
      "The Tasks module helps you manage project activities, while Approvals allows you to review and manage submitted approval records.",
  },
  {
    question: "Can I export project reports?",
    answer:
      "Yes. Open Reports & Analytics and select Export in the Financial Overview section to download the Excel report.",
  },
  {
    question: "Can I customize my workspace settings?",
    answer:
      "Yes. Open Settings to update your profile, workspace details, regional preferences, notifications and project defaults.",
  },
];

export default function HelpPage() {
  const [openQuestion, setOpenQuestion] = useState(null);

  return (
    <main className="help-main-content">

      {/* FAQ CARD */}
      <section className="help-faq-box">

        {/* FAQ HEADING */}
        <div className="help-page-heading">
          <span className="help-eyebrow">
            HELP & SUPPORT
          </span>

          <h1>FAQ</h1>

          <p>Frequently Asked Questions</p>
        </div>

        {/* FAQ QUESTIONS */}
        <div className="help-faq-list">
          {faqs.map((item, index) => {
            const isOpen = openQuestion === index;

            return (
              <div
                className={`help-faq-item ${
                  isOpen ? "open" : ""
                }`}
                key={index}
              >
                <button
                  type="button"
                  className="help-faq-question"
                  onClick={() =>
                    setOpenQuestion(
                      isOpen ? null : index
                    )
                  }
                  aria-expanded={isOpen}
                >
                  <span>{item.question}</span>

                  <ChevronDown
                    size={19}
                    className="help-faq-chevron"
                  />
                </button>

                {isOpen && (
                  <div className="help-faq-answer">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </section>

      {/* CONTACT SUPPORT CARD */}
      <section className="help-contact-section">

        <div className="help-contact-icon">
          <Headphones size={26} />
        </div>

        <div className="help-contact-text">
          <span className="help-eyebrow">
            NEED MORE HELP?
          </span>

          <h2>Still have questions?</h2>

          <p>
            Contact your DecorDesk support team for assistance.
          </p>
        </div>

        <a
          className="help-contact-btn"
          href="mailto:support@decordesk.com?subject=DecorDesk%20Support"
        >
          <Mail size={17} />
          Contact Support
        </a>

      </section>

    </main>
  );
}
