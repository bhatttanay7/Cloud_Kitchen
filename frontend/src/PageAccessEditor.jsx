import { ArrowDown, ArrowUp } from "lucide-react";
import "./PageAccessEditor.css";

const allPages = ["Home", "Menu", "About", "Reviews", "Cart", "Orders", "Me", "Kitchen", "Recipes", "Admin", "Checkout", "Order Confirmation", "Income"];

const roles = [
  { key: "user", label: "Customer pages" },
  { key: "employee", label: "Employee pages" },
  { key: "admin", label: "Administrator pages" },
];

export default function PageAccessEditor({ pagesByRole, onChange }) {
  function togglePage(role, page, enabled) {
    const current = pagesByRole[role] || [];
    const next = enabled
      ? [...current, allPages.find((item) => item === page)].filter(Boolean)
      : current.filter((item) => item !== page);
    onChange({ ...pagesByRole, [role]: next });
  }

  function movePage(role, index, direction) {
    const current = [...(pagesByRole[role] || [])];
    const target = index + direction;
    if (target < 0 || target >= current.length) return;
    [current[index], current[target]] = [current[target], current[index]];
    onChange({ ...pagesByRole, [role]: current });
  }

  return (
    <section className="page-access-editor">
      <div className="nav-editor">
        <b>Pages by account type</b>
        <p>Choose which pages each account can see in its navigation, then use the arrows to set their order.</p>
        <div className="page-role-grid">
          {roles.map(({ key, label }) => {
            const enabledPages = pagesByRole[key] || [];
            return (
              <div className="page-role-card" key={key}>
                <h3>{label}</h3>
                <div className="page-options">
                  {allPages.map((page) => (
                    <div className="page-option" key={page}>
                      <span>{page}</span>
                      <button
                        type="button"
                        className={`page-state-button ${enabledPages.includes(page) ? "active" : ""}`}
                        aria-pressed={enabledPages.includes(page)}
                        onClick={() => togglePage(key, page, !enabledPages.includes(page))}
                      >
                        {enabledPages.includes(page) ? "Active" : "Inactive"}
                      </button>
                    </div>
                  ))}
                </div>
                <div className="page-order-list">
                  {enabledPages.map((page, index) => (
                    <div className="nav-editor-row" key={page}>
                      <span>{index + 1}</span>
                      <b>{page}</b>
                      <div>
                        <button type="button" aria-label={`Move ${page} up`} disabled={!index} onClick={() => movePage(key, index, -1)}><ArrowUp size={15} /></button>
                        <button type="button" aria-label={`Move ${page} down`} disabled={index === enabledPages.length - 1} onClick={() => movePage(key, index, 1)}><ArrowDown size={15} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
