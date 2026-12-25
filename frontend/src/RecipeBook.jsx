import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "./api";
import Pagination from "./Pagination";

const pageSize = 8;
const fallbackImage = "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1400&q=88";

export default function RecipeBook({ user, notify }) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role === "user") {
      setLoading(false);
      return;
    }

    api("/menu")
      .then(setItems)
      .catch((error) => notify(error.message))
      .finally(() => setLoading(false));
  }, [user, notify]);

  const pageCount = Math.ceil(items.length / pageSize);
  const pageItems = items.slice((page - 1) * pageSize, page * pageSize);
  const selectedRecipe = pageItems.find((item) => item.id === expandedId);
  const orderedItems = selectedRecipe
    ? [selectedRecipe, ...pageItems.filter((item) => item.id !== expandedId)]
    : pageItems;

  if (!user || user.role === "user") {
    return (
      <section className="page-section">
        <div className="empty-state">
          <h1>Kitchen team access</h1>
          <p>Sign in with an employee or administrator account to view the recipe book.</p>
          <Link className="button button-primary" to="/login">Sign in</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page-section">
      <div className="page-intro compact">
        <div className="eyebrow"><span className="eyebrow-line" /> FROM THE RECIPE BOOK</div>
        <h1>Made fresh,<br /><em>every time.</em></h1>
        <p>Ingredients and preparation for every dish and combo on the menu.</p>
      </div>
      {loading ? (
        <p role="status">Loading recipes...</p>
      ) : items.length > 0 ? (
        <>
          <div className="recipe-grid">
            {orderedItems.map((item) => {
              const recipeText = item.recipe || `Ingredients: ${item.description || item.name}\n\nMethod: Prepare the ingredients fresh, cook until done, season to taste, and serve immediately.`;
              const [ingredients, method] = String(recipeText).split(/\n\nMethod:\s*/);
              return (
                <article
                  className={`recipe-card ${expandedId === item.id ? "expanded" : ""}`}
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  aria-expanded={expandedId === item.id}
                  onClick={() => setExpandedId((current) => current === item.id ? null : item.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setExpandedId((current) => current === item.id ? null : item.id);
                    }
                  }}
                >
                  <img src={item.image_url || fallbackImage} alt={item.name} />
                  <div>
                    <span className="dish-category">{item.category.toUpperCase()} · KITCHEN NOTES</span>
                    <h2>{item.name}</h2>
                    <p>{item.description}</p>
                    <span className="recipe-expand-hint">{expandedId === item.id ? "Close recipe" : "View ingredients and method"}</span>
                    {expandedId === item.id && (
                      <div className="recipe-details">
                        <p><b>Ingredients</b> {ingredients.replace(/^Ingredients:\s*/, "")}</p>
                        <p><b>Method</b> {method || "Prepare fresh, season to taste, and serve immediately."}</p>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          <Pagination
            page={page}
            pageCount={pageCount}
            onPageChange={(nextPage) => {
              setPage(nextPage);
              setExpandedId(null);
            }}
            label="Recipes"
          />
        </>
      ) : (
        <div className="empty-state">
          <h2>Nothing on the recipe board yet.</h2>
          <p>Menu dishes will show up here once they are added.</p>
        </div>
      )}
    </section>
  );
}
