import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { ArrowDown, ArrowRight, ArrowUp, Check, ChefHat, CircleUserRound, Clock3, Eye, EyeOff, LayoutDashboard, LogOut, Menu as MenuIcon, Moon, Plus, Search, Settings as SettingsIcon, ShoppingBag, Sparkles, Sun, UtensilsCrossed, X, } from "lucide-react";
import Swal from "sweetalert2";
import { api, clearAuthToken, getAuthToken } from "./api";
import CartPage from "./CartPage";
import ChangePasswordForm from "./ChangePasswordForm";
import CheckoutPage from "./CheckoutPage";
import HomePage from "./HomePage";
import IncomePage from "./IncomePage";
import LoginPage from "./LoginPage";
import PaginatedMenuPage from "./MenuPage";
import MyOrdersPage from "./MyOrdersPage";
import PageAccessEditor from "./PageAccessEditor";
import Pagination from "./Pagination";
import RecipeBook from "./RecipeBook";
import OrderBillPage from "./OrderBillPage";
const defaultPagesByRole = {
    user: ["Home", "Menu", "About", "Reviews", "Cart", "Orders", "Me", "Checkout", "Order Confirmation"],
    employee: ["Home", "Orders", "Kitchen", "Recipes"],
    admin: ["Home", "Menu", "About", "Reviews", "Cart", "Orders", "Me", "Kitchen", "Recipes", "Admin", "Income"],
};
const defaultSettings = {
    brandName: "Saffron & Stone",
    tagline: "Thoughtful food, made fresh.",
    accent: "#e4774f",
    pagesByRole: defaultPagesByRole,
    footerText: "Made with care. Delivered with love.",
};
const photo = "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1400&q=88";
function App() {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState(defaultSettings);
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ck-cart") || "{}"); }
    catch { return {}; }
  });
  const [toast, setToast] = useState(null);
  const [darkMode, setDarkMode] = useState(localStorage.getItem("ck-theme") === "dark");
  const [mobileMenu, setMobileMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const notify = useCallback((message) => {
    const text = String(message);
    const type = /could not|incorrect|failed|invalid|missing|error|permission|not found/i.test(text) ? "error" : "success";
    setToast({ text, type });
    window.setTimeout(() => setToast(null), 3400);
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const value = await api("/settings");
      setSettings({ ...defaultSettings, ...value });
    } catch (error) {
      notify(error instanceof Error ? error.message : "Could not load site settings.");
    }
  }, [notify]);

  useEffect(() => {
    refreshSettings();
    const token = getAuthToken();
    if (token) api("/auth/me").then(setUser).catch(clearAuthToken);
  }, [refreshSettings]);

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
    document.documentElement.style.setProperty("--accent", settings.accent);
    localStorage.setItem("ck-theme", darkMode ? "dark" : "light");
  }, [darkMode, settings.accent]);
  useEffect(() => localStorage.setItem("ck-cart", JSON.stringify(cart)), [cart]);
  useEffect(() => setMobileMenu(false), [location.pathname]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const root = document.querySelector(".app-shell");
    if (!root) return undefined;
    const selector = [
      "header, footer, nav, section, article, aside, form, figure",
      ".page-section > *, .home-page > *, .admin-content > *, .auth-page > *, .account-page > *",
      ".home-feature-grid > *, .menu-grid > *, .recipe-grid > *, .review-grid > *, .orders-list > *, .kanban-board > *",
      ".income-summary > *, .admin-quick-grid > *, .stats-grid > *, .page-role-grid > *",
      ".page-intro, .section-heading, .menu-toolbar, .cart-layout > *, .cart-item, .checkout-layout > *",
      ".cart-summary-panel, .checkout-line, .bill-line, .bill-card, .bill-delivery",
      ".order-card, .recipe-card, .menu-card, .review-card, .feature-card, .kanban-column",
      ".income-row, .admin-panel, .admin-menu-entry, .admin-menu-row, .page-role-card",
      ".account-details > *, .password-change-heading, .auth-panel, .auth-image, .about-copy, .about-visual",
      ".hero-copy, .hero-image-wrap, .floating-note, .promise-strip > *, .order-items, .order-progress",
      ".admin-welcome, .admin-panel-heading, .recipe-steps",
      ".admin-sidebar, .admin-tab",
      "[class*='-card'], [class*='-panel'], [class*='-row'], [class*='-grid'], [class*='-list'], [class*='-summary'], [class*='-column'], [class*='-item'], [class*='-content'], [class*='-heading'], [class*='-image'], [class*='-copy'], [class*='-actions']",
      ".empty-state, .loading-state",
    ].join(", ");
    const supportsScrollTimeline = Boolean(window.CSS && window.CSS.supports("animation-timeline: view()"));
    const revealTargets = new Set();
    let order = 0;
    const revealVisibleTargets = () => {
      if (supportsScrollTimeline) return;
      revealTargets.forEach((target) => {
        const bounds = target.getBoundingClientRect();
        if (bounds.top < window.innerHeight - 36 && bounds.bottom > 36) {
          target.classList.add("is-visible");
          revealTargets.delete(target);
        }
      });
    };
    const observeTargets = (node) => {
      const candidates = [];
      if (node instanceof Element && node.matches(selector)) candidates.push(node);
      if (node.querySelectorAll) candidates.push(...node.querySelectorAll(selector));
      candidates.forEach((target) => {
        if (target.classList.contains("scroll-reveal")) return;
        target.classList.add("scroll-reveal", order++ % 2 === 0 ? "from-left" : "from-right");
        revealTargets.add(target);
      });
      if (!supportsScrollTimeline) revealVisibleTargets();
    };
    observeTargets(root);
    const mutations = new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach(observeTargets)));
    mutations.observe(root, { childList: true, subtree: true });
    if (!supportsScrollTimeline) {
      window.addEventListener("scroll", revealVisibleTargets, { passive: true });
      window.addEventListener("resize", revealVisibleTargets);
    }
    return () => {
      mutations.disconnect();
      if (!supportsScrollTimeline) {
        window.removeEventListener("scroll", revealVisibleTargets);
        window.removeEventListener("resize", revealVisibleTargets);
      }
    };
  }, [location.pathname]);

  const logout = async () => {
    const result = await Swal.fire({
      title: "Sign out?",
      text: "You can sign back in whenever you are ready.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sign out",
      cancelButtonText: "Stay signed in",
      confirmButtonColor: settings.accent,
      cancelButtonColor: "#777a72",
      background: "var(--surface)",
      color: "var(--ink)",
      reverseButtons: true,
      focusCancel: true,
    });
    if (!result.isConfirmed) return;
    clearAuthToken();
    setUser(null);
    notify("You have been signed out.");
  };

  const configuredPages = settings.pagesByRole?.[user?.role || "user"] || defaultPagesByRole[user?.role || "user"];
  const navigationPages = configuredPages.filter((page) => !["Checkout", "Order Confirmation"].includes(page));
  const navigation = user
    ? navigationPages
    : navigationPages.filter((page) => !["Orders", "Me", "Admin", "Kitchen", "Recipes", "Income"].includes(page));
  const paths = { Home: "/", Menu: "/menu", About: "/about", Reviews: "/reviews", Cart: "/cart", Orders: "/orders", Me: "/me", Admin: "/admin", Kitchen: "/kitchen", Recipes: "/recipes", Income: "/income" };

  function placeOrder() {
    navigate("/checkout");
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label={settings.brandName + " home"}>
          <span className="brand-mark"><UtensilsCrossed size={19} /></span>
          <span>{settings.brandName}<small>GOOD FOOD, GOOD MOOD</small></span>
        </Link>
        <nav className={"main-nav " + (mobileMenu ? "open" : "")}>
          {navigation.map((item) => {
            const path = paths[item] || "/";
            const label = user?.role === "user" && item === "Orders" ? "My Orders" : item;
            return <NavLink key={item} to={path} end={path === "/"}>{label}</NavLink>;
          })}
        </nav>
        <div className="header-actions">
          <button className="icon-button theme-toggle" onClick={() => setDarkMode((value) => !value)} aria-label="Toggle dark mode">
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {user ? (
            <button className="account-chip" onClick={logout}><CircleUserRound size={17} /><span>{user.name.split(" ")[0]}</span><LogOut size={15} /></button>
          ) : <Link className="sign-in-link" to="/login">Sign in <ArrowRight size={15} /></Link>}
          {navigation.includes("Cart") && (
            <Link className="cart-button" to="/cart" aria-label="View cart">
              <ShoppingBag size={18} />
              {Object.values(cart).reduce((sum, quantity) => sum + quantity, 0) > 0 && <span>{Object.values(cart).reduce((sum, quantity) => sum + quantity, 0)}</span>}
            </Link>
          )}
          <button className="icon-button mobile-toggle" onClick={() => setMobileMenu((value) => !value)} aria-label="Toggle navigation">
            {mobileMenu ? <X size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<AvailablePage user={user} settings={settings} page="Home"><HomePage settings={settings} /></AvailablePage>} />
          <Route path="/menu" element={<AvailablePage user={user} settings={settings} page="Menu"><PaginatedMenuPage user={user} cart={cart} setCart={setCart} notify={notify} /></AvailablePage>} />
          <Route path="/cart" element={<AvailablePage user={user} settings={settings} page="Cart"><CartPage user={user} cart={cart} setCart={setCart} notify={notify} onCheckout={placeOrder} /></AvailablePage>} />
          <Route path="/about" element={<AvailablePage user={user} settings={settings} page="About"><About /></AvailablePage>} />
          <Route path="/reviews" element={<AvailablePage user={user} settings={settings} page="Reviews"><Reviews user={user} notify={notify} /></AvailablePage>} />
          <Route path="/login" element={<LoginPage onAuth={setUser} notify={notify} />} />
          <Route path="/register" element={<AuthPage mode="register" onAuth={setUser} notify={notify} />} />
          <Route path="/checkout" element={<AvailablePage user={user} settings={settings} page="Checkout"><CheckoutPage user={user} cart={cart} setCart={setCart} notify={notify} /></AvailablePage>} />
          <Route path="/order-confirmation/:id" element={<AvailablePage user={user} settings={settings} page="Order Confirmation"><OrderBillPage user={user} notify={notify} confirmation /></AvailablePage>} />
          <Route path="/orders" element={<AvailablePage user={user} settings={settings} page="Orders">{user?.role === "user" ? <MyOrdersPage user={user} notify={notify} /> : <Orders user={user} notify={notify} />}</AvailablePage>} />
          <Route path="/orders/:id/bill" element={<AvailablePage user={user} settings={settings} page="Orders"><OrderBillPage user={user} notify={notify} /></AvailablePage>} />
          <Route path="/me" element={<AvailablePage user={user} settings={settings} page="Me"><Account user={user} notify={notify} /></AvailablePage>} />
          <Route path="/kitchen" element={<AvailablePage user={user} settings={settings} page="Kitchen"><Kitchen user={user} notify={notify} /></AvailablePage>} />
          <Route path="/recipes" element={<AvailablePage user={user} settings={settings} page="Recipes"><RecipeBook user={user} notify={notify} /></AvailablePage>} />
          <Route path="/admin" element={<AvailablePage user={user} settings={settings} page="Admin"><Admin user={user} settings={settings} refreshSettings={refreshSettings} notify={notify} /></AvailablePage>} />
          <Route path="/income" element={<AvailablePage user={user} settings={settings} page="Income"><IncomePage user={user} notify={notify} /></AvailablePage>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <Link className="brand footer-brand" to="/">
          <span className="brand-mark"><UtensilsCrossed size={18} /></span>
          <span>{settings.brandName}<small>GOOD FOOD, GOOD MOOD</small></span>
        </Link>
        <p>{settings.footerText}</p>
        <span className="footer-note">{"\u00A9"} {new Date().getFullYear()} {settings.brandName}</span>
      </footer>
      {toast && <div className={`toast toast-${toast.type}`} role={toast.type === "error" ? "alert" : "status"}><span className="toast-check">{toast.type === "error" ? "!" : <Check size={15} />}</span>{toast.text}</div>}
    </div>
  );
}
function AvailablePage({ user, settings, page, children }) {
    const role = user?.role || "user";
    const pages = settings.pagesByRole?.[role] || defaultPagesByRole[role];
    if ((page === "Admin" && role === "admin") || pages.includes(page))
        return children;
    return <NotFound />;
}
function Home({ settings }) {
    return (_jsxs("div", { className: "home-page", children: [_jsxs("section", { className: "hero", children: [_jsxs("div", { className: "hero-copy", children: [_jsxs("div", { className: "eyebrow", children: [_jsx("span", { className: "eyebrow-line" }), " A LITTLE JOY, DELIVERED"] }), _jsxs("h1", { children: ["Good food.", _jsx("br", {}), _jsx("em", { children: "Better days." })] }), _jsx("p", { children: "Beautifully simple, thoughtfully sourced meals \u2014 made fresh in our kitchen and brought right to your door." }), _jsxs("div", { className: "hero-actions", children: [_jsxs(Link, { className: "button button-primary", to: "/menu", children: ["Explore the menu ", _jsx(ArrowRight, { size: 17 })] }), _jsxs(Link, { className: "text-link", to: "/about", children: ["Our little story ", _jsx(ArrowRight, { size: 15 })] })] }), _jsxs("div", { className: "hero-proof", children: [_jsxs("div", { className: "avatar-stack", children: [_jsx("span", { children: "M" }), _jsx("span", { children: "A" }), _jsx("span", { children: "J" }), _jsx("span", { children: "+" })] }), _jsxs("div", { children: [_jsx("div", { className: "stars", children: "\u2605\u2605\u2605\u2605\u2605" }), _jsx("small", { children: "Loved by hungry humans everywhere" })] })] })] }), _jsxs("div", { className: "hero-image-wrap", children: [_jsx("img", { className: "hero-image", src: photo, alt: "Colorful fresh meal bowl" }), _jsxs("div", { className: "floating-note", children: [_jsx("span", { className: "note-icon", children: _jsx(Sparkles, { size: 17 }) }), _jsxs("span", { children: [_jsx("b", { children: "Fresh, always." }), _jsx("small", { children: "Never from a freezer." })] })] }), _jsxs("div", { className: "image-caption", children: [_jsx("span", { children: "01 / 04" }), _jsx("span", { children: "Made with the good stuff" })] })] }), _jsx("div", { className: "hero-side-label", children: "SMALL BATCH \u00B7 BIG HEART" })] }), _jsxs("section", { className: "promise-strip", children: [_jsxs("div", { children: [_jsx("span", { className: "promise-number", children: "01" }), _jsxs("span", { children: [_jsx("b", { children: "Real ingredients" }), _jsx("small", { children: "Locally sourced, always." })] })] }), _jsxs("div", { children: [_jsx("span", { className: "promise-number", children: "02" }), _jsxs("span", { children: [_jsx("b", { children: "Made just for you" }), _jsx("small", { children: "Fresh from our kitchen." })] })] }), _jsxs("div", { children: [_jsx("span", { className: "promise-number", children: "03" }), _jsxs("span", { children: [_jsx("b", { children: "At your door, fast" }), _jsx("small", { children: "From us to your table." })] })] })] }), _jsxs("section", { className: "popular-section section-wrap", children: [_jsxs("div", { className: "section-heading", children: [_jsxs("div", { children: [_jsxs("div", { className: "eyebrow", children: [_jsx("span", { className: "eyebrow-line" }), " A FEW FAVOURITES"] }), _jsxs("h2", { children: ["A good place", _jsx("br", {}), "to ", _jsx("em", { children: "start." })] })] }), _jsxs(Link, { className: "text-link", to: "/menu", children: ["See everything ", _jsx(ArrowRight, { size: 16 })] })] }), _jsxs("div", { className: "home-feature-grid", children: [_jsxs("article", { className: "feature-card", children: [_jsx("img", { src: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=1000&q=85", alt: "Fresh pasta with tomato sauce" }), _jsxs("div", { children: [_jsx("span", { className: "dish-category", children: "THE CROWD PLEASER" }), _jsx("h3", { children: "Roasted tomato rigatoni" }), _jsx("p", { children: "Slow-roasted tomatoes, basil, parmesan, a little sunshine." }), _jsxs(Link, { to: "/menu", children: ["Find your new favourite ", _jsx(ArrowRight, { size: 14 })] })] })] }), _jsxs("article", { className: "feature-card feature-card-alt", children: [_jsx("img", { src: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=85", alt: "Seasonal garden salad" }), _jsxs("div", { children: [_jsx("span", { className: "dish-category", children: "SOMETHING FRESH" }), _jsx("h3", { children: "The garden, gathered" }), _jsx("p", { children: "Bright, crunchy, and full of the good things in season." }), _jsxs(Link, { to: "/menu", children: ["A little more green ", _jsx(ArrowRight, { size: 14 })] })] })] })] })] }), _jsxs("section", { className: "end-cta", children: [_jsxs("div", { className: "eyebrow", children: [_jsx("span", { className: "eyebrow-line" }), " YOUR NEXT GOOD MEAL"] }), _jsxs("h2", { children: ["Hungry for", _jsx("br", {}), _jsx("em", { children: "something good?" })] }), _jsxs(Link, { className: "button button-primary", to: "/menu", children: ["Meet the menu ", _jsx(ArrowRight, { size: 17 })] })] }), _jsx("p", { className: "visually-hidden", children: settings.tagline })] }));
}
function MenuPage({ user, cart, setCart, notify }) {
    const [items, setItems] = useState([]);
    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("All");
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    useEffect(() => { api("/menu").then(setItems).catch((error) => notify(error.message)).finally(() => setLoading(false)); }, [notify]);
    const categories = ["All", ...new Set(items.map((item) => item.category))];
    const visible = items.filter((item) => (category === "All" || item.category === category) && item.name.toLowerCase().includes(query.toLowerCase()));
    const add = (item) => {
        if (!user) {
            notify("Create an account to order something delicious.");
            navigate("/register");
            return;
        }
        setCart((value) => ({ ...value, [item.id]: (value[item.id] ?? 0) + 1 }));
        notify(`${item.name} added to your bag.`);
    };
    return _jsxs("section", { className: "page-section menu-page", children: [_jsxs("div", { className: "page-intro", children: [_jsxs("div", { className: "eyebrow", children: [_jsx("span", { className: "eyebrow-line" }), " FRESH FROM OUR KITCHEN"] }), _jsxs("h1", { children: ["Made with care.", _jsx("br", {}), _jsx("em", { children: "Made for you." })] }), _jsx("p", { children: "Seasonal favourites and little everyday luxuries, cooked fresh when you order." })] }), _jsxs("div", { className: "menu-toolbar", children: [_jsx("div", { className: "category-pills", children: categories.map((name) => _jsx("button", { className: category === name ? "pill active" : "pill", onClick: () => setCategory(name), children: name }, name)) }), _jsxs("label", { className: "search-field", children: [_jsx(Search, { size: 16 }), _jsx("input", { placeholder: "Find something lovely...", value: query, onChange: (event) => setQuery(event.target.value) })] })] }), loading ? _jsx(Loading, {}) : _jsx("div", { className: "menu-grid", children: visible.map((item) => _jsxs("article", { className: "menu-card", children: [_jsxs("div", { className: "menu-card-image", children: [_jsx("img", { src: item.image_url || photo, alt: item.name }), _jsx("span", { children: item.category })] }), _jsxs("div", { className: "menu-card-content", children: [_jsxs("div", { children: [_jsx("h3", { children: item.name }), _jsxs("b", { className: "price", children: ["$", Number(item.price).toFixed(2)] })] }), _jsx("p", { children: item.description }), _jsxs("button", { className: "add-button", onClick: () => add(item), children: [cart[item.id] ? `Add another · ${cart[item.id]} in bag` : "Add to your bag", " ", _jsx(Plus, { size: 16 })] })] })] }, item.id)) }), !loading && visible.length === 0 && _jsx(Empty, { title: "Nothing on this plate just yet.", detail: "Try another search or category." }), Object.values(cart).some(Boolean) && _jsx(CartBar, { items: items, cart: cart, onOrder: async () => {
                    try {
                        await api("/orders", { method: "POST", body: JSON.stringify({ items: Object.entries(cart).filter(([, quantity]) => quantity > 0).map(([id, quantity]) => ({ id: Number(id), quantity })) }) });
                        setCart({});
                        notify("Order placed! We’re getting right on it.");
                        navigate("/orders");
                    }
                    catch (error) {
                        notify(error instanceof Error ? error.message : "Could not place your order.");
                    }
                } })] });
}
function CartBar({ items, cart }) {
    const total = items.reduce((sum, item) => sum + Number(item.price) * (cart[item.id] ?? 0), 0);
    const count = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
    return (
        <div className="cart-bar">
            <Link className="cart-bar-link" to="/cart" aria-label="Review your cart">
                <ShoppingBag size={18} />
                <span>Review your bag: {count} {count === 1 ? "item" : "items"}</span>
                <strong>{"$" + total.toFixed(2)}</strong>
                <ArrowRight size={16} />
            </Link>
        </div>
    );
}
function About() {
    return _jsxs("section", { className: "about-page page-section", children: [_jsxs("div", { className: "about-visual", children: [_jsx("img", { src: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=85", alt: "Chef preparing a fresh meal" }), _jsxs("span", { className: "about-stamp", children: ["GOOD THINGS", _jsx("br", {}), "TAKE A LITTLE", _jsx("br", {}), "CARE ", _jsx(Sparkles, { size: 19 })] })] }), _jsxs("div", { className: "about-copy", children: [_jsxs("div", { className: "eyebrow", children: [_jsx("span", { className: "eyebrow-line" }), " A NOTE FROM OUR KITCHEN"] }), _jsxs("h1", { children: ["Food should", _jsx("br", {}), "feel like ", _jsx("em", { children: "something." })] }), _jsx("p", { className: "large-copy", children: "A favourite meal has a way of making an ordinary day feel a little more like yours." }), _jsx("p", { children: "That feeling is why we started this kitchen. We work with people who grow good things, cook in small batches, and believe that making lunch is a pretty lovely thing to do. No fuss, no shortcuts \u2014 just honest food, made fresh and delivered with care." }), _jsx("p", { children: "So pull up a chair. We saved you the good seat." }), _jsx("span", { className: "signature", children: "With love, The Saffron & Stone family" }), _jsxs(Link, { className: "button button-primary", to: "/menu", children: ["See what\u2019s cooking ", _jsx(ArrowRight, { size: 16 })] })] })] });
}
function Reviews({ user, notify }) {
    const [reviews, setReviews] = useState([]);
    const [comment, setComment] = useState("");
    const [rating, setRating] = useState(5);
    const load = useCallback(() => api("/reviews").then(setReviews).catch((error) => notify(error.message)), [notify]);
    useEffect(() => { load(); }, [load]);
    async function submit(event) {
        event.preventDefault();
        try {
            await api("/reviews", { method: "POST", body: JSON.stringify({ rating, comment }) });
            setComment("");
            notify("Thank you for sharing a little love.");
            load();
        }
        catch (error) {
            notify(error instanceof Error ? error.message : "Could not submit your review.");
        }
    }
    return _jsxs("section", { className: "page-section", children: [_jsxs("div", { className: "page-intro", children: [_jsxs("div", { className: "eyebrow", children: [_jsx("span", { className: "eyebrow-line" }), " KIND WORDS, FULL HEARTS"] }), _jsxs("h1", { children: ["Good food brings", _jsx("br", {}), _jsx("em", { children: "people together." })] }), _jsx("p", { children: "A few notes from people who have pulled up a chair." })] }), _jsx("div", { className: "review-grid", children: reviews.map((review) => _jsxs("article", { className: "review-card", children: [_jsxs("div", { className: "stars", children: ["★".repeat(review.rating), _jsx("span", { children: "★".repeat(5 - review.rating) })] }), _jsxs("p", { children: ["\u201C", review.comment, "\u201D"] }), _jsx("b", { children: review.customer_name })] }, review.id)) }), !reviews.length && _jsx(Empty, { title: "Be the first to leave a little love.", detail: "Your note could make someone's day." }), user?.role === "user" && _jsxs("form", { className: "review-form", onSubmit: submit, children: [_jsx("h3", { children: "Leave us a little note" }), _jsxs("label", { children: ["Your rating ", _jsx("select", { value: rating, onChange: (e) => setRating(Number(e.target.value)), children: [5, 4, 3, 2, 1].map((n) => _jsxs("option", { value: n, children: [n, " stars"] }, n)) })] }), _jsx("textarea", { required: true, maxLength: 1000, value: comment, onChange: (e) => setComment(e.target.value), placeholder: "What made your meal special?" }), _jsxs("button", { className: "button button-primary", children: ["Share your review ", _jsx(ArrowRight, { size: 16 })] })] })] });
}
function AuthPage({ mode, onAuth, notify }) {
    const navigate = useNavigate();
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    async function submit(event) {
        event.preventDefault();
        setError("");
        setBusy(true);
        const data = Object.fromEntries(new FormData(event.currentTarget).entries());
        try {
            if (mode === "register") {
                const result = await api("/auth/register", { method: "POST", body: JSON.stringify(data) });
                notify(result.message);
                navigate("/login");
            }
            else {
                const result = await api("/auth/login", { method: "POST", body: JSON.stringify(data) });
                localStorage.setItem("ck-token", result.token);
                onAuth(result.user);
                notify(`Welcome back, ${result.user.name.split(" ")[0]}.`);
                navigate("/");
            }
        }
        catch (exception) {
            setError(exception instanceof Error ? exception.message : "Something went wrong.");
        }
        finally {
            setBusy(false);
        }
    }
    return (
        <section className="auth-page">
            <div className="auth-image">
                <img src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1100&q=85" alt="A freshly prepared meal" />
                <div><span>COOKED WITH A LITTLE MORE CARE</span><h2>Pull up a<br /><em>chair.</em></h2></div>
            </div>
            <div className="auth-panel">
                <div className="eyebrow"><span className="eyebrow-line" /> {mode === "login" ? "NICE TO SEE YOU AGAIN" : "YOUR TABLE IS WAITING"}</div>
                <h1>{mode === "login" ? "Welcome back." : "Come on in."}</h1>
                <p>{mode === "login" ? "Your next favourite meal is just around the corner." : "A little account makes ordering the good stuff easy."}</p>
                <form onSubmit={submit}>
                    {mode === "register" && (
                        <label>Your name<input name="name" autoComplete="name" required placeholder="How should we say hello?" /></label>
                    )}
                    <label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label>
                    <label>Password
                        <span className="password-field">
                            <input name="password" type={showPassword ? "text" : "password"} minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} required placeholder="At least 8 characters" />
                            <button type="button" className="password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </span>
                    </label>
                    {error && <div className="form-error">{error}</div>}
                    <button className="button button-primary auth-submit" disabled={busy}>
                        {busy ? "One moment..." : mode === "login" ? "Sign in" : "Create my account"} <ArrowRight size={16} />
                    </button>
                </form>
                <div className="auth-swap">
                    {mode === "login" ? <>New around here? <Link to="/register">Make yourself at home</Link></> : <>Already have a seat? <Link to="/login">Sign in here</Link></>}
                </div>
            </div>
        </section>
    );
}
function Orders({ user, notify }) {
    const [orders, setOrders] = useState([]);
    const load = useCallback(() => { if (user)
        api("/orders").then(setOrders).catch((error) => notify(error.message)); }, [user, notify]);
    useEffect(() => { load(); }, [load]);
    if (!user)
        return _jsx(SignInPrompt, {});
    return _jsxs("section", { className: "page-section", children: [_jsxs("div", { className: "page-intro compact", children: [_jsxs("div", { className: "eyebrow", children: [_jsx("span", { className: "eyebrow-line" }), " YOUR LITTLE ORDER HISTORY"] }), _jsx("h1", { children: user.role === "user" ? "The good stuff." : "The order board." }), _jsx("p", { children: user.role === "user" ? "Every lovely thing you have ordered, all in one place." : "A live look at what the kitchen is cooking up." })] }), orders.length ? _jsx("div", { className: "orders-list", children: orders.map((order) => _jsx(OrderCard, { order: order, canUpdate: user.role !== "user", onUpdate: async (status) => { try {
                        await api(`/orders/${order.id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
                        load();
                        notify("Order updated.");
                    }
                    catch (error) {
                        notify(error instanceof Error ? error.message : "Could not update order.");
                    } } }, order.id)) }) : _jsx(Empty, { title: "No orders just yet.", detail: "That is easily fixed. Find something lovely on the menu.", action: _jsxs(Link, { className: "button button-primary", to: "/menu", children: ["Meet the menu ", _jsx(ArrowRight, { size: 16 })] }) })] });
}
function OrderCard({ order, canUpdate, onUpdate }) {
    const groups = [
        { name: "Received", key: "received" }, { name: "Preparing", key: "preparing" },
        { name: "Ready", key: "ready" }, { name: "Completed", key: "completed" },
    ];
    return _jsxs("article", { className: "order-card", children: [_jsxs("div", { className: "order-top", children: [_jsxs("div", { children: [_jsxs("span", { className: "eyebrow", children: ["ORDER #", order.id] }), _jsxs("p", { children: [order.customer_name && `${order.customer_name} · `, new Date(order.created_at).toLocaleString()] })] }), _jsxs("b", { className: "price", children: ["$", Number(order.total).toFixed(2)] })] }), _jsx("div", { className: "order-items", children: order.items.map((item) => _jsxs("span", { children: [item.quantity, " \u00D7 ", item.name] }, item.id)) }), _jsx("div", { className: "order-progress", children: groups.map((group, index) => _jsxs("button", { disabled: !canUpdate || order.status === "cancelled", onClick: () => onUpdate(group.key), className: `${groups.findIndex((g) => g.key === order.status) >= index ? "done" : ""} ${order.status === group.key ? "current" : ""}`, children: [_jsx("span", { children: groups.findIndex((g) => g.key === order.status) >= index ? _jsx(Check, { size: 12 }) : index + 1 }), group.name] }, group.key)) }), order.status === "cancelled" && _jsx("span", { className: "status-cancelled", children: "This order was cancelled." })] });
}
function Kitchen({ user, notify }) {
    const [orders, setOrders] = useState([]);
    const load = useCallback(() => { if (user)
        api("/orders").then(setOrders).catch((error) => notify(error.message)); }, [user, notify]);
    useEffect(() => { load(); }, [load]);
    if (!user || user.role === "user")
        return _jsx(SignInPrompt, {});
    const columns = [{ status: "received", name: "New orders", icon: _jsx(ShoppingBag, { size: 16 }) }, { status: "preparing", name: "In the kitchen", icon: _jsx(ChefHat, { size: 16 }) }, { status: "ready", name: "Ready to go", icon: _jsx(Check, { size: 16 }) }];
    async function moveOrder(orderId, status) {
        try {
            await api(`/orders/${orderId}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
            load();
            notify("Ticket moved along.");
        }
        catch (error) {
            notify(error instanceof Error ? error.message : "Could not update order.");
        }
    }
    return _jsxs("section", { className: "page-section", children: [_jsxs("div", { className: "page-intro compact", children: [_jsxs("div", { className: "eyebrow", children: [_jsx("span", { className: "eyebrow-line" }), " THE KITCHEN FLOOR"] }), _jsxs("h1", { children: ["Keep things ", _jsx("em", { children: "moving." })] }), _jsx("p", { children: "Drag a ticket to the next station, or tap its button to move it along." })] }), _jsx("div", { className: "kanban-board", children: columns.map((column) => _jsxs("div", { className: "kanban-column", onDragOver: (event) => event.preventDefault(), onDrop: (event) => { event.preventDefault(); const orderId = Number(event.dataTransfer.getData("text/plain")); if (orderId)
                        moveOrder(orderId, column.status); }, children: [_jsxs("div", { className: "kanban-heading", children: [column.icon, _jsx("h3", { children: column.name }), _jsx("span", { children: orders.filter((order) => order.status === column.status).length })] }), orders.filter((order) => order.status === column.status).map((order) => _jsxs("article", { className: "ticket", draggable: true, onDragStart: (event) => event.dataTransfer.setData("text/plain", String(order.id)), children: [_jsxs("div", { className: "ticket-header", children: [_jsxs("b", { children: ["#", order.id, " \u00B7 ", order.customer_name ?? "Guest"] }), _jsxs("small", { children: [_jsx(Clock3, { size: 12 }), new Date(order.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })] })] }), order.items.map((item) => _jsxs("p", { children: [_jsxs("span", { children: [item.quantity, "\u00D7"] }), " ", item.name] }, item.id)), _jsxs("button", { className: "ticket-action", onClick: () => moveOrder(order.id, { received: "preparing", preparing: "ready", ready: "completed" }[order.status] ?? "completed"), children: [column.status === "ready" ? "Mark picked up" : "Move to next station", " ", _jsx(ArrowRight, { size: 14 })] })] }, order.id))] }, column.status)) })] });
}
function Recipes({ user, notify }) {
    const [items, setItems] = useState([]);
    useEffect(() => {
        if (user && user.role !== "user")
            api("/menu").then((items) => setItems(items.filter((item) => item.category !== "Combo Offers"))).catch((error) => notify(error.message));
    }, [user, notify]);
    if (!user || user.role === "user")
        return _jsx(SignInPrompt, {});
    return _jsxs("section", { className: "page-section", children: [_jsxs("div", { className: "page-intro compact", children: [_jsxs("div", { className: "eyebrow", children: [_jsx("span", { className: "eyebrow-line" }), " FROM THE RECIPE BOOK"] }), _jsxs("h1", { children: ["Made fresh, ", _jsx("em", { children: "every time." })] }), _jsx("p", { children: "Kitchen notes and menu details for the dishes we are serving today." })] }), _jsx("div", { className: "recipe-grid", children: items.map((item) => _jsxs("article", { className: "recipe-card", children: [_jsx("img", { src: item.image_url || photo, alt: item.name }), _jsxs("div", { children: [_jsxs("span", { className: "dish-category", children: [item.category.toUpperCase(), " \u00B7 KITCHEN NOTES"] }), _jsx("h2", { children: item.name }), _jsx("p", { children: item.description || "Freshly prepare to order, check seasoning, and plate with care." }), _jsxs("div", { className: "recipe-steps", children: [_jsxs("span", { children: [_jsx("b", { children: "01" }), " Check today's ingredients"] }), _jsxs("span", { children: [_jsx("b", { children: "02" }), " Prepare fresh to order"] }), _jsxs("span", { children: [_jsx("b", { children: "03" }), " Plate neatly and call it through"] })] })] })] }, item.id)) }), items.length === 0 && _jsx(Empty, { title: "Nothing on the recipe board yet.", detail: "Menu dishes will show up here once they are added." })] });
}
function Admin({ user, settings, refreshSettings, notify }) {
    const [tab, setTab] = useState("overview");
    const [items, setItems] = useState([]);
    const [employeeMessage, setEmployeeMessage] = useState("");
    const [menuMessage, setMenuMessage] = useState("");
    const loadMenu = useCallback(() => { if (user?.role === "admin")
        api("/admin/menu").then(setItems).catch((error) => notify(error.message)); }, [user, notify]);
    useEffect(() => { loadMenu(); }, [loadMenu]);
    if (!user || user.role !== "admin")
        return _jsx(SignInPrompt, { admin: true });
    const tabs = [{ id: "overview", name: "Overview", icon: _jsx(LayoutDashboard, { size: 17 }) }, { id: "menu", name: "Menu & dishes", icon: _jsx(UtensilsCrossed, { size: 17 }) }, { id: "people", name: "Team", icon: _jsx(CircleUserRound, { size: 17 }) }, { id: "site", name: "Site & theme", icon: _jsx(SettingsIcon, { size: 17 }) }];
    async function addEmployee(event) {
        event.preventDefault();
        setEmployeeMessage("");
        const form = event.currentTarget;
        try {
            await api("/admin/employees", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(form).entries())) });
            form.reset();
            setEmployeeMessage("Employee account created. They can sign in straight away.");
            notify("Your new teammate is all set.");
        }
        catch (error) {
            setEmployeeMessage(error instanceof Error ? error.message : "Could not create employee.");
        }
    }
    async function addDish(event) {
        event.preventDefault();
        setMenuMessage("");
        const form = event.currentTarget;
        const data = Object.fromEntries(new FormData(form).entries());
        try {
            await api("/admin/menu", { method: "POST", body: JSON.stringify({ ...data, price: Number(data.price), is_active: true, sort_order: items.length + 1 }) });
            form.reset();
            setMenuMessage("Dish added to the menu.");
            loadMenu();
            notify("A fresh new dish, added.");
        }
        catch (error) {
            setMenuMessage(error instanceof Error ? error.message : "Could not add dish.");
        }
    }
    return _jsxs("section", { className: "admin-layout", children: [_jsxs("aside", { className: "admin-sidebar", children: [_jsx("div", { className: "admin-sidebar-label", children: "WORKSPACE" }), tabs.map((item) => _jsxs("button", { className: `admin-tab ${tab === item.id ? "active" : ""}`, onClick: () => setTab(item.id), children: [item.icon, item.name, tab === item.id && _jsx(ArrowRight, { size: 14 })] }, item.id)), _jsxs("div", { className: "sidebar-bottom", children: [_jsx("span", { className: "admin-avatar", children: user.name[0] }), _jsxs("div", { children: [_jsx("b", { children: user.name }), _jsx("small", { children: "Administrator" })] })] })] }), _jsxs("div", { className: "admin-content", children: [_jsxs("div", { className: "admin-welcome", children: [_jsxs("div", { children: [_jsxs("div", { className: "eyebrow", children: [_jsx("span", { className: "eyebrow-line" }), " YOUR LITTLE CORNER"] }), _jsx("h1", { children: tab === "overview" ? "Good morning." : tabs.find((item) => item.id === tab)?.name }), _jsxs("p", { children: ["Here is what is happening at ", settings.brandName, "."] })] }), _jsx("span", { className: "admin-date", children: new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) })] }), tab === "overview" && _jsx(AdminOverview, { items: items, onTab: setTab, notify: notify }), tab === "menu" && _jsxs("div", { className: "admin-panel", children: [_jsx("div", { className: "admin-panel-heading", children: _jsxs("div", { children: [_jsx("h2", { children: "Your menu" }), _jsx("p", { children: "Keep the good things fresh, in order, and available." })] }) }), _jsxs("form", { className: "inline-add-form", onSubmit: addDish, children: [_jsx("input", { name: "name", required: true, placeholder: "Dish name" }), _jsx("input", { name: "category", required: true, placeholder: "Category" }), _jsx("input", { name: "price", type: "number", min: "0", step: "0.01", required: true, placeholder: "Price" }), _jsx("input", { name: "image_url", placeholder: "Photo URL (optional)" }), _jsx("input", { name: "description", placeholder: "One lovely sentence" }), _jsxs("button", { className: "button button-primary", children: [_jsx(Plus, { size: 15 }), " Add dish"] })] }), menuMessage && _jsx("p", { className: "inline-message", children: menuMessage }), _jsx(AdminMenuList, { items: items, loadMenu: loadMenu, notify: notify })] }), tab === "people" && _jsxs("div", { className: "admin-panel team-panel", children: [_jsxs("div", { className: "admin-panel-heading", children: [_jsxs("div", { children: [_jsx("h2", { children: "Make room at the table" }), _jsx("p", { children: "Only administrators can create employee accounts." })] }), _jsx("span", { className: "team-icon", children: _jsx(ChefHat, { size: 24 }) })] }), _jsxs("form", { className: "employee-form", onSubmit: addEmployee, children: [_jsxs("label", { children: ["Employee name", _jsx("input", { name: "name", required: true, placeholder: "First and last name" })] }), _jsxs("label", { children: ["Work email", _jsx("input", { name: "email", type: "email", required: true, placeholder: "teammate@example.com" })] }), _jsxs("label", { children: ["Temporary password", _jsx("input", { name: "password", type: "password", minLength: 8, required: true, placeholder: "At least 8 characters" })] }), employeeMessage && _jsx("p", { className: "inline-message", children: employeeMessage }), _jsxs("button", { className: "button button-primary", children: ["Create employee account ", _jsx(ArrowRight, { size: 16 })] }), _jsx("p", { className: "form-footnote", children: "Their account will be active straight away with kitchen and order-board access." })] })] }), tab === "site" && _jsx(SiteSettings, { settings: settings, refreshSettings: refreshSettings, notify: notify })] })] });
}
function LegacyAdminMenuList({ items, loadMenu, notify }) {
    const [editingId, setEditingId] = useState(null);
    async function saveEdit(event, id) {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.currentTarget).entries());
        try {
            await api(`/admin/menu/${id}`, {
                method: "PATCH",
                body: JSON.stringify({ ...data, price: Number(data.price) }),
            });
            setEditingId(null);
            loadMenu();
            notify("Dish details updated.");
        }
        catch (error) {
            notify(error instanceof Error ? error.message : "Could not update dish.");
        }
    }
    async function changeOrder(item, neighbor) {
        try {
            await api(`/admin/menu/${item.id}`, {
                method: "PATCH",
                body: JSON.stringify({ sort_order: neighbor.sort_order }),
            });
            await api(`/admin/menu/${neighbor.id}`, {
                method: "PATCH",
                body: JSON.stringify({ sort_order: item.sort_order }),
            });
            loadMenu();
        }
        catch (error) {
            notify(error instanceof Error ? error.message : "Could not reorder dishes.");
        }
    }
    return _jsx("div", { className: "admin-menu-list", children: items.map((item, index) => _jsxs("div", { className: "admin-menu-entry", children: [_jsxs("div", { className: `admin-menu-row ${!item.is_active ? "inactive" : ""}`, children: [_jsx("img", { src: item.image_url || photo, alt: "" }), _jsxs("div", { className: "admin-dish-name", children: [_jsx("b", { children: item.name }), _jsxs("small", { children: [item.category, " \u00B7 $", Number(item.price).toFixed(2)] })] }), _jsx("span", { className: `availability ${item.is_active ? "on" : ""}`, children: item.is_active ? "Available" : "Hidden" }), _jsxs("div", { className: "sort-controls", children: [_jsx("button", { title: "Move up", disabled: !index, onClick: () => index > 0 && changeOrder(item, items[index - 1]), children: _jsx(ArrowUp, { size: 15 }) }), _jsx("button", { title: "Move down", disabled: index === items.length - 1, onClick: () => index < items.length - 1 && changeOrder(item, items[index + 1]), children: _jsx(ArrowDown, { size: 15 }) })] }), _jsx("button", { className: "small-action", onClick: async () => { try {
                                await api(`/admin/menu/${item.id}`, { method: "PATCH", body: JSON.stringify({ is_active: !item.is_active }) });
                                loadMenu();
                            }
                            catch (error) {
                                notify(error instanceof Error ? error.message : "Could not update dish.");
                            } }, children: item.is_active ? "Hide" : "Show" }), _jsx("button", { className: "small-action", onClick: () => setEditingId(editingId === item.id ? null : item.id), children: editingId === item.id ? "Close" : "Edit" }), _jsx("button", { className: "small-action danger", onClick: async () => { const result = await Swal.fire({ title: "Remove this dish?", text: `${item.name} will be taken off the menu.`, icon: "warning", showCancelButton: true, confirmButtonColor: "#e4774f", cancelButtonColor: "#777a72", confirmButtonText: "Remove dish", cancelButtonText: "Keep it" }); if (result.isConfirmed) {
                                try {
                                    await api(`/admin/menu/${item.id}`, { method: "DELETE" });
                                    loadMenu();
                                    notify("Dish removed from the menu.");
                                }
                                catch (error) {
                                    notify(error instanceof Error ? error.message : "Could not remove dish.");
                                }
                            } }, children: "Remove" })] }), editingId === item.id && _jsxs("form", { className: "edit-dish-form", onSubmit: (event) => saveEdit(event, item.id), children: [_jsx("input", { name: "name", "aria-label": "Dish name", defaultValue: item.name, required: true }), _jsx("input", { name: "category", "aria-label": "Category", defaultValue: item.category, required: true }), _jsx("input", { name: "price", "aria-label": "Price", type: "number", min: "0", step: "0.01", defaultValue: Number(item.price), required: true }), _jsx("input", { name: "image_url", "aria-label": "Image URL", defaultValue: item.image_url, placeholder: "Image URL" }), _jsx("input", { name: "description", "aria-label": "Description", defaultValue: item.description, placeholder: "Description" }), _jsx("button", { className: "small-action", children: "Save changes" })] })] }, item.id)) });
}
function AdminMenuList({ items, loadMenu, notify }) {
    const [editingId, setEditingId] = useState(null);
    const [page, setPage] = useState(1);
    const pageSize = 6;
    const pageCount = Math.ceil(items.length / pageSize);
    const pageItems = items.slice((page - 1) * pageSize, page * pageSize);

    useEffect(() => {
        setPage((current) => Math.min(current, Math.max(pageCount, 1)));
    }, [pageCount]);

    async function saveEdit(event, id) {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.currentTarget).entries());
        try {
            await api(`/admin/menu/${id}`, {
                method: "PATCH",
                body: JSON.stringify({ ...data, price: Number(data.price) }),
            });
            setEditingId(null);
            loadMenu();
            notify("Dish details updated.");
        } catch (error) {
            notify(error instanceof Error ? error.message : "Could not update dish.");
        }
    }

    async function changeOrder(index, direction) {
        const neighbor = items[index + direction];
        const item = items[index];
        if (!neighbor || !item) return;
        try {
            await api(`/admin/menu/${item.id}`, {
                method: "PATCH",
                body: JSON.stringify({ sort_order: neighbor.sort_order }),
            });
            await api(`/admin/menu/${neighbor.id}`, {
                method: "PATCH",
                body: JSON.stringify({ sort_order: item.sort_order }),
            });
            loadMenu();
        } catch (error) {
            notify(error instanceof Error ? error.message : "Could not reorder dishes.");
        }
    }

    async function toggleAvailability(item) {
        try {
            await api(`/admin/menu/${item.id}`, {
                method: "PATCH",
                body: JSON.stringify({ is_active: !item.is_active }),
            });
            loadMenu();
        } catch (error) {
            notify(error instanceof Error ? error.message : "Could not update dish.");
        }
    }

    async function removeDish(item) {
        const confirmation = await Swal.fire({
            title: "Remove this dish?",
            text: `${item.name} will be taken off the menu.`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#e4774f",
            cancelButtonColor: "#777a72",
            confirmButtonText: "Remove dish",
            cancelButtonText: "Keep it",
        });
        if (!confirmation.isConfirmed) return;
        try {
            await api(`/admin/menu/${item.id}`, { method: "DELETE" });
            loadMenu();
            notify("Dish removed from the menu.");
        } catch (error) {
            notify(error instanceof Error ? error.message : "Could not remove dish.");
        }
    }

    return (
        <>
            <div className="admin-menu-list">
                {pageItems.map((item, index) => {
                    const itemIndex = (page - 1) * pageSize + index;
                    return (
                        <div className="admin-menu-entry" key={item.id}>
                            <div className={`admin-menu-row ${!item.is_active ? "inactive" : ""}`}>
                                <img src={item.image_url || photo} alt="" />
                                <div className="admin-dish-name">
                                    <b>{item.name}</b>
                                    <small>{item.category} · ${Number(item.price).toFixed(2)}</small>
                                </div>
                                <span className={`availability ${item.is_active ? "on" : ""}`}>{item.is_active ? "Available" : "Hidden"}</span>
                                <div className="sort-controls">
                                    <button type="button" title="Move up" aria-label={`Move ${item.name} up`} disabled={itemIndex === 0} onClick={() => changeOrder(itemIndex, -1)}><ArrowUp size={15} /></button>
                                    <button type="button" title="Move down" aria-label={`Move ${item.name} down`} disabled={itemIndex === items.length - 1} onClick={() => changeOrder(itemIndex, 1)}><ArrowDown size={15} /></button>
                                </div>
                                <button type="button" className="small-action" onClick={() => toggleAvailability(item)}>{item.is_active ? "Hide" : "Show"}</button>
                                <button type="button" className="small-action" onClick={() => setEditingId(editingId === item.id ? null : item.id)}>{editingId === item.id ? "Close" : "Edit"}</button>
                                <button type="button" className="small-action danger" onClick={() => removeDish(item)}>Remove</button>
                            </div>
                            {editingId === item.id && (
                                <form className="edit-dish-form" onSubmit={(event) => saveEdit(event, item.id)}>
                                    <input name="name" aria-label="Dish name" defaultValue={item.name} required />
                                    <input name="category" aria-label="Category" defaultValue={item.category} required />
                                    <input name="price" aria-label="Price" type="number" min="0" step="0.01" defaultValue={Number(item.price)} required />
                                    <input name="image_url" aria-label="Image URL" defaultValue={item.image_url} placeholder="Image URL" />
                                    <input name="description" aria-label="Description" defaultValue={item.description} placeholder="Description" />
                                    <textarea name="recipe" aria-label="Recipe" defaultValue={item.recipe} placeholder="Ingredients and method" />
                                    <button className="small-action">Save changes</button>
                                </form>
                            )}
                        </div>
                    );
                })}
            </div>
            <Pagination page={page} pageCount={pageCount} onPageChange={setPage} label="Admin menu" />
        </>
    );
}

function AdminOverview({ items, onTab, notify }) {
    const [orders, setOrders] = useState([]);
    useEffect(() => { api("/orders").then(setOrders).catch((error) => notify(error.message)); }, [notify]);
    const active = orders.filter((order) => !["completed", "cancelled"].includes(order.status)).length;
    return _jsxs(_Fragment, { children: [_jsxs("div", { className: "stats-grid", children: [_jsxs("div", { className: "stat-card", children: [_jsx("span", { children: "Menu favourites" }), _jsx("b", { children: items.length }), _jsxs("small", { children: [_jsx(UtensilsCrossed, { size: 14 }), " ", items.filter((item) => item.is_active).length, " available today"] })] }), _jsxs("div", { className: "stat-card", children: [_jsx("span", { children: "On the order board" }), _jsx("b", { children: active.toString().padStart(2, "0") }), _jsxs("small", { children: [_jsx(ShoppingBag, { size: 14 }), " A little something to prep"] })] }), _jsxs("div", { className: "stat-card", children: [_jsx("span", { children: "Kitchen is" }), _jsxs("b", { className: "stat-status", children: ["Open ", _jsx("span", {})] }), _jsxs("small", { children: [_jsx(Clock3, { size: 14 }), " Taking orders right now"] })] })] }), _jsxs("div", { className: "admin-quick-grid", children: [_jsxs("button", { className: "quick-card", onClick: () => onTab("menu"), children: [_jsx("span", { className: "quick-icon", children: _jsx(UtensilsCrossed, { size: 18 }) }), _jsx("b", { children: "Give the menu a little love" }), _jsx("p", { children: "Add a dish, hide a favourite, or change the order." }), _jsx(ArrowRight, { size: 16 })] }), _jsxs("button", { className: "quick-card", onClick: () => onTab("people"), children: [_jsx("span", { className: "quick-icon", children: _jsx(Plus, { size: 18 }) }), _jsx("b", { children: "Welcome someone new" }), _jsx("p", { children: "Add a teammate to your kitchen crew." }), _jsx(ArrowRight, { size: 16 })] }), _jsxs("button", { className: "quick-card", onClick: () => onTab("site"), children: [_jsx("span", { className: "quick-icon", children: _jsx(Sparkles, { size: 18 }) }), _jsx("b", { children: "Make this place yours" }), _jsx("p", { children: "Set your name, colours, navigation, and more." }), _jsx(ArrowRight, { size: 16 })] })] }), _jsxs("div", { className: "kanban-teaser", children: [_jsxs("div", { children: [_jsx("span", { className: "eyebrow", children: "A QUICK PEEK" }), _jsx("h2", { children: "On the pass." }), _jsx("p", { children: "Keep orders moving from the Orders page." })] }), _jsxs(Link, { className: "button button-light", to: "/orders", children: ["See the order board ", _jsx(ArrowRight, { size: 16 })] })] })] });
}
function SiteSettings({ settings, refreshSettings, notify }) {
    const [pagesByRole, setPagesByRole] = useState({ ...defaultPagesByRole, ...settings.pagesByRole });
    useEffect(() => setPagesByRole({ ...defaultPagesByRole, ...settings.pagesByRole }), [settings.pagesByRole]);

    async function save(event) {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.currentTarget).entries());
        try {
            await api("/admin/settings", { method: "PUT", body: JSON.stringify({ ...data, pagesByRole }) });
            await refreshSettings();
            notify("Your page settings are saved.");
        } catch (error) {
            notify(error instanceof Error ? error.message : "Could not save your settings.");
        }
    }

    return (
        <form className="admin-panel settings-form" onSubmit={save}>
            <div className="admin-panel-heading">
                <div>
                    <h2>Set the mood</h2>
                    <p>Personalize your kitchen and activate or deactivate pages for each account type.</p>
                </div>
                <span className="team-icon"><Sparkles size={22} /></span>
            </div>
            <label>Kitchen name<input name="brandName" maxLength={60} defaultValue={settings.brandName} required /></label>
            <label>Your little tagline<input name="tagline" maxLength={160} defaultValue={settings.tagline} /></label>
            <label>Footer note<input name="footerText" maxLength={160} defaultValue={settings.footerText} /></label>
            <label className="color-control">Your signature colour<input name="accent" type="color" defaultValue={settings.accent} /></label>
            <PageAccessEditor pagesByRole={pagesByRole} onChange={setPagesByRole} />
            <button className="button button-primary">Save your changes <Check size={16} /></button>
        </form>
    );
}
function Account({ user, notify }) {
    if (!user)
        return _jsx(SignInPrompt, {});
    return (
        <section className="account-page">
            <div className="centered-state account-state account-profile">
                <span className="state-icon"><CircleUserRound /></span>
                <div className="eyebrow"><span className="eyebrow-line" /> YOUR LITTLE CORNER</div>
                <h1>Lovely to see you,<br /><em>{user.name.split(" ")[0]}.</em></h1>
                <div className="account-details">
                    <p><span>Name</span>{user.name}</p>
                    <p><span>Email</span>{user.email}</p>
                    <p><span>Account</span>{user.role}</p>
                </div>
                <Link className="button button-primary" to={user.role === "admin" ? "/admin" : user.role === "employee" ? "/kitchen" : "/orders"}>
                    Your dashboard <ArrowRight size={16} />
                </Link>
            </div>
            <ChangePasswordForm notify={notify} />
        </section>
    );
}
function SignInPrompt({ admin = false }) {
    return _jsxs("div", { className: "centered-state", children: [_jsx("span", { className: "state-icon", children: _jsx(CircleUserRound, {}) }), _jsx("h1", { children: admin ? "Kitchen crew only." : "Your table is waiting." }), _jsx("p", { children: admin ? "Sign in with an administrator account to open the dashboard." : "Sign in to see this page and make yourself at home." }), _jsxs(Link, { className: "button button-primary", to: "/login", children: ["Sign in ", _jsx(ArrowRight, { size: 16 })] })] });
}
function Empty({ title, detail, action }) {
    return _jsxs("div", { className: "empty-state", children: [_jsx("span", { children: _jsx(Sparkles, { size: 19 }) }), _jsx("h3", { children: title }), _jsx("p", { children: detail }), action] });
}
function Loading() {
    return _jsxs("div", { className: "loading-state", children: [_jsx("span", { className: "loader" }), " A little something is on its way..."] });
}
function NotFound() {
    return _jsxs("div", { className: "centered-state", children: [_jsx("span", { className: "state-icon", children: _jsx(Search, {}) }), _jsx("h1", { children: "This page wandered off." }), _jsx("p", { children: "Let us help you find your way back to something good." }), _jsxs(Link, { className: "button button-primary", to: "/", children: ["Take me home ", _jsx(ArrowRight, { size: 16 })] })] });
}
export default App;
