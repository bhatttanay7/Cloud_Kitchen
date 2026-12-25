import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";
import Fastify from "fastify";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import bcrypt from "bcryptjs";
import fastifyStatic from "@fastify/static";
import { initializeDatabase, pool } from "./db.js";
const app = Fastify({ logger: true });
const port = Number(process.env.API_PORT ?? process.env.PORT ?? 3001);
const jwtSecret = process.env.JWT_SECRET;
const defaultPagesByRole = {
    user: ["Home", "Menu", "About", "Reviews", "Cart", "Orders", "Me", "Checkout", "Order Confirmation"],
    employee: ["Home", "Orders", "Kitchen", "Recipes"],
    admin: ["Home", "Menu", "About", "Reviews", "Cart", "Orders", "Me", "Kitchen", "Recipes", "Admin", "Income"],
};
const allPages = ["Home", "Menu", "About", "Reviews", "Cart", "Orders", "Me", "Kitchen", "Recipes", "Admin", "Checkout", "Order Confirmation", "Income"];
const allowedPagesByRole = Object.fromEntries(Object.keys(defaultPagesByRole).map((role) => [role, allPages]));
if (!jwtSecret || jwtSecret.length < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 characters.");
}
const corsOrigin = process.env.FRONTEND_URL?.split(",").map((value) => value.trim()).filter(Boolean);
await app.register(cors, { origin: corsOrigin?.length ? corsOrigin : true });
await app.register(jwt, {
    secret: jwtSecret,
});
function auth(roles) {
    return async (request, reply) => {
        try {
            await request.jwtVerify();
            const user = request.user;
            if (roles && !roles.includes(user.role)) {
                return reply.code(403).send({ error: "You do not have permission to do that." });
            }
        }
        catch {
            return reply.code(401).send({ error: "Please sign in to continue." });
        }
    };
}
function publicUser(user) {
    return { id: user.id, name: user.name, email: user.email, role: user.role };
}
app.get("/api/health", async () => ({ status: "ok" }));
app.get("/api/settings", async () => {
    const result = await pool.query("SELECT settings FROM site_settings WHERE id = 1");
    const stored = result.rows[0]?.settings ?? {};
    return {
        ...stored,
        pagesByRole: Object.fromEntries(Object.entries(allowedPagesByRole).map(([role, allowedPages]) => {
            const configured = stored.pagesByRole?.[role];
            const pages = Array.isArray(configured) ? configured.filter((page) => allowedPages.includes(page)) : defaultPagesByRole[role];
            return [role, pages];
        })),
    };
});
app.get("/api/menu", async (request) => {
    const user = request.user;
    const result = user?.role === "admin"
        ? await pool.query("SELECT * FROM menu_items ORDER BY sort_order, id")
        : await pool.query("SELECT * FROM menu_items WHERE is_active = TRUE ORDER BY sort_order, id");
    return result.rows;
});
app.post("/api/auth/register", async (request, reply) => {
    const { name, email, password } = request.body;
    if (!name?.trim() || !email?.trim() || !password || password.length < 8) {
        return reply.code(400).send({ error: "Enter your name, a valid email, and a password of at least 8 characters." });
    }
    const normalizedEmail = email.trim().toLowerCase();
    try {
        const passwordHash = await bcrypt.hash(password, 12);
        await pool.query("INSERT INTO users (name, email, password_hash, role, is_verified) VALUES ($1, $2, $3, 'user', TRUE)", [name.trim(), normalizedEmail, passwordHash]);
        return reply.code(201).send({ message: "Account created. You can sign in now." });
    }
    catch (error) {
        if (error.code === "23505") {
            return reply.code(409).send({ error: "An account with that email already exists." });
        }
        throw error;
    }
});
app.post("/api/auth/login", async (request, reply) => {
    const { email, password } = request.body;
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [email?.trim().toLowerCase()]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password ?? "", user.password_hash))) {
        return reply.code(401).send({ error: "Email or password is incorrect." });
    }
    const safeUser = publicUser(user);
    const expiresIn = request.body?.rememberMe === true ? "30d" : "8h";
    return { token: app.jwt.sign(safeUser, { expiresIn }), user: safeUser };
});
app.get("/api/auth/me", { preHandler: auth() }, async (request) => {
    return publicUser(request.user);
});
app.post("/api/auth/change-password", { preHandler: auth() }, async (request, reply) => {
    const { currentPassword, newPassword, confirmPassword } = request.body ?? {};
    if (typeof currentPassword !== "string" || currentPassword.length < 1 || currentPassword.length > 128 ||
        typeof newPassword !== "string" || newPassword.length < 8 || newPassword.length > 128 ||
        typeof confirmPassword !== "string" || confirmPassword.length < 8 || confirmPassword.length > 128) {
        return reply.code(400).send({ error: "Enter your current password and a new password between 8 and 128 characters." });
    }
    if (newPassword !== confirmPassword)
        return reply.code(400).send({ error: "Your new passwords do not match." });
    if (currentPassword === newPassword)
        return reply.code(400).send({ error: "Choose a new password that differs from your current password." });
    const result = await pool.query("SELECT password_hash FROM users WHERE id = $1", [request.user.id]);
    const account = result.rows[0];
    if (!account)
        return reply.code(401).send({ error: "Please sign in again to change your password." });
    if (!(await bcrypt.compare(currentPassword, account.password_hash)))
        return reply.code(400).send({ error: "Your current password is incorrect." });
    const passwordHash = await bcrypt.hash(newPassword, 12);
    await pool.query(
        "UPDATE users SET password_hash = $1 WHERE id = $2",
        [passwordHash, request.user.id],
    );
    return { message: "Your password has been changed." };
});
app.post("/api/admin/employees", { preHandler: auth(["admin"]) }, async (request, reply) => {
    const actor = request.user;
    if (actor.role !== "admin")
        return reply.code(403).send({ error: "Only administrators can add employees." });
    const { name, email, password } = request.body;
    if (!name?.trim() || !email?.trim() || !password || password.length < 8) {
        return reply.code(400).send({ error: "Enter employee name, email, and a password of at least 8 characters." });
    }
    try {
        const passwordHash = await bcrypt.hash(password, 12);
        const result = await pool.query("INSERT INTO users (name, email, password_hash, role, is_verified) VALUES ($1, $2, $3, 'employee', TRUE) RETURNING id, name, email, role", [name.trim(), email.trim().toLowerCase(), passwordHash]);
        return reply.code(201).send(publicUser(result.rows[0]));
    }
    catch (error) {
        if (error.code === "23505")
            return reply.code(409).send({ error: "An account with that email already exists." });
        throw error;
    }
});
app.post("/api/admin/menu", { preHandler: auth(["admin"]) }, async (request, reply) => {
    if (request.user.role !== "admin")
        return reply.code(403).send({ error: "Administrator access required." });
    const item = request.body;
    if (!item.name || !item.category || !Number.isFinite(Number(item.price)) || Number(item.price) < 0) {
        return reply.code(400).send({ error: "Menu items need a name, category, and non-negative price." });
    }
    const recipe = String(item.recipe ?? `Ingredients: ${item.description || item.name}\n\nMethod: Prepare the ingredients fresh, cook until done, season to taste, and serve immediately.`);
    const result = await pool.query("INSERT INTO menu_items (name, description, price, category, image_url, recipe, is_active, sort_order) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *", [item.name, item.description ?? "", item.price, item.category, item.image_url ?? "", recipe, item.is_active ?? true, item.sort_order ?? 0]);
    return reply.code(201).send(result.rows[0]);
});
app.get("/api/admin/menu", { preHandler: auth(["admin"]) }, async () => {
    const result = await pool.query("SELECT * FROM menu_items ORDER BY sort_order, id");
    return result.rows;
});
app.patch("/api/admin/menu/:id", { preHandler: auth(["admin"]) }, async (request, reply) => {
    if (request.user.role !== "admin")
        return reply.code(403).send({ error: "Administrator access required." });
    const { id } = request.params;
    const item = request.body;
    const allowed = ["name", "description", "price", "category", "image_url", "recipe", "is_active", "sort_order"];
    const entries = Object.entries(item).filter(([key]) => allowed.includes(key));
    if (!entries.length)
        return reply.code(400).send({ error: "Provide at least one menu field to update." });
    const values = entries.map(([, value]) => value);
    const assignments = entries.map(([key], i) => `${key} = $${i + 1}`).join(", ");
    const result = await pool.query(`UPDATE menu_items SET ${assignments} WHERE id = $${values.length + 1} RETURNING *`, [...values, id]);
    if (!result.rowCount)
        return reply.code(404).send({ error: "Menu item not found." });
    return result.rows[0];
});
app.delete("/api/admin/menu/:id", { preHandler: auth(["admin"]) }, async (request, reply) => {
    if (request.user.role !== "admin")
        return reply.code(403).send({ error: "Administrator access required." });
    const { id } = request.params;
    const result = await pool.query("DELETE FROM menu_items WHERE id = $1 RETURNING id", [id]);
    if (!result.rowCount)
        return reply.code(404).send({ error: "Menu item not found." });
    return reply.code(204).send();
});
app.put("/api/admin/settings", { preHandler: auth(["admin"]) }, async (request, reply) => {
    if (request.user.role !== "admin")
        return reply.code(403).send({ error: "Administrator access required." });
    const settings = request.body;
    const requestedPages = settings.pagesByRole && typeof settings.pagesByRole === "object"
        ? settings.pagesByRole
        : {};
    const pagesByRole = Object.fromEntries(Object.entries(allowedPagesByRole).map(([role, allowedPages]) => {
        const requested = requestedPages[role];
        const pages = Array.isArray(requested) ? requested.filter((page) => allowedPages.includes(page)) : defaultPagesByRole[role];
        return [role, [...new Set(pages)]];
    }));
    const clean = {
        brandName: String(settings.brandName ?? "Saffron & Stone").slice(0, 60),
        tagline: String(settings.tagline ?? "").slice(0, 160),
        accent: /^#[0-9a-f]{6}$/i.test(String(settings.accent)) ? settings.accent : "#e4774f",
        pagesByRole,
        footerText: String(settings.footerText ?? "").slice(0, 160),
    };
    const result = await pool.query("UPDATE site_settings SET settings = $1 WHERE id = 1 RETURNING settings", [JSON.stringify(clean)]);
    return result.rows[0].settings;
});
app.get("/api/orders", { preHandler: auth() }, async (request) => {
    const user = request.user;
    const result = user.role === "admin" || user.role === "employee"
        ? await pool.query("SELECT o.*, u.name AS customer_name FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.created_at DESC")
        : await pool.query("SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC", [user.id]);
    return result.rows;
});
app.get("/api/orders/:id", { preHandler: auth() }, async (request, reply) => {
    const user = request.user;
    const conditions = user.role === "user" ? "AND o.user_id = $2" : "";
    const values = user.role === "user" ? [request.params.id, user.id] : [request.params.id];
    const result = await pool.query(
        `SELECT o.*, u.name AS customer_name FROM orders o JOIN users u ON u.id = o.user_id WHERE o.id = $1 ${conditions}`,
        values,
    );
    if (!result.rowCount)
        return reply.code(404).send({ error: "Order not found." });
    return result.rows[0];
});
app.get("/api/admin/income", { preHandler: auth(["admin"]) }, async () => {
    const [summary, orderRows] = await Promise.all([
        pool.query("SELECT COUNT(*) AS order_count, COALESCE(SUM(total), 0) AS total_income FROM orders WHERE status <> 'cancelled'"),
        pool.query(
            "SELECT o.id, o.status, o.total, o.created_at, o.delivery_details, u.name AS customer_name FROM orders o JOIN users u ON u.id = o.user_id WHERE o.status <> 'cancelled' ORDER BY o.created_at DESC",
        ),
    ]);
    return {
        orderCount: Number(summary.rows[0].order_count),
        totalIncome: Number(summary.rows[0].total_income),
        orders: orderRows.rows,
    };
});
app.post("/api/orders", { preHandler: auth() }, async (request, reply) => {
    const user = request.user;
    if (user.role !== "user")
        return reply.code(403).send({ error: "Only customer accounts can place orders." });
    const { items, deliveryDetails } = request.body;
    if (!Array.isArray(items) || !items.length || items.some((item) => !item || !Number.isSafeInteger(Number(item.id)) || Number(item.id) < 1 || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20)) {
        return reply.code(400).send({ error: "Add at least one menu item, with a quantity from 1 to 20." });
    }
    const orderForSomeoneElse = deliveryDetails?.orderForSomeoneElse === true;
    const recipientName = orderForSomeoneElse ? String(deliveryDetails?.recipientName ?? "").trim() : user.name;
    const phone = String(deliveryDetails?.phone ?? "").trim();
    const address = String(deliveryDetails?.address ?? "").trim();
    const city = String(deliveryDetails?.city ?? "").trim();
    const state = String(deliveryDetails?.state ?? "").trim();
    const postalCode = String(deliveryDetails?.postalCode ?? "").trim();
    const country = String(deliveryDetails?.country ?? "").trim();
    const phoneDigits = phone.replace(/\D/g, "").length;
    if (!recipientName || recipientName.length > 100 || phoneDigits < 7 || phoneDigits > 15 ||
        address.length < 5 || address.length > 240 || !city || city.length > 80 ||
        !state || state.length > 80 || !/^[a-z0-9 -]{3,12}$/i.test(postalCode) ||
        !country || country.length > 80) {
        return reply.code(400).send({ error: "Enter the recipient name, a valid mobile number, street address, city, state, postal code, and country." });
    }
    const normalizedItems = items.map((item) => ({ ...item, id: Number(item.id) }));
    const ids = [...new Set(normalizedItems.map((item) => item.id))];
    const menuResult = await pool.query("SELECT id, name, price FROM menu_items WHERE is_active = TRUE AND id = ANY($1::int[])", [ids]);
    if (menuResult.rows.length !== ids.length)
        return reply.code(400).send({ error: "One or more selected items are no longer available." });
    const orderItems = normalizedItems.map((item) => {
        const menuItem = menuResult.rows.find((row) => row.id === item.id);
        return { id: item.id, name: menuItem.name, price: Number(menuItem.price), quantity: item.quantity };
    });
    const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const savedDeliveryDetails = { orderForSomeoneElse, recipientName, phone, address, city, state, postalCode, country };
    const result = await pool.query(
        "INSERT INTO orders (user_id, total, items, delivery_details) VALUES ($1, $2, $3, $4) RETURNING *",
        [user.id, total, JSON.stringify(orderItems), JSON.stringify(savedDeliveryDetails)],
    );
    const order = result.rows[0];
    return reply.code(201).send({ ...order, invoiceEmailSent: false });
});
app.patch("/api/orders/:id/status", { preHandler: auth(["admin", "employee"]) }, async (request, reply) => {
    const user = request.user;
    if (!["admin", "employee"].includes(user.role))
        return reply.code(403).send({ error: "Kitchen staff access required." });
    const { id } = request.params;
    const { status } = request.body;
    const validStatuses = ["received", "preparing", "ready", "completed", "cancelled"];
    if (!status || !validStatuses.includes(status))
        return reply.code(400).send({ error: "Choose a valid order status." });
    const result = await pool.query("UPDATE orders SET status = $1 WHERE id = $2 RETURNING *", [status, id]);
    if (!result.rowCount)
        return reply.code(404).send({ error: "Order not found." });
    return result.rows[0];
});
app.get("/api/reviews", async () => {
    const result = await pool.query("SELECT r.id, r.rating, r.comment, r.created_at, u.name AS customer_name FROM reviews r JOIN users u ON u.id = r.user_id ORDER BY r.created_at DESC LIMIT 50");
    return result.rows;
});
app.post("/api/reviews", { preHandler: auth() }, async (request, reply) => {
    const user = request.user;
    if (user.role !== "user")
        return reply.code(403).send({ error: "Customer accounts are required to leave a review." });
    const { rating, comment } = request.body;
    if (!Number.isInteger(rating) || (rating ?? 0) < 1 || (rating ?? 6) > 5 || !comment?.trim()) {
        return reply.code(400).send({ error: "Choose a rating from 1 to 5 and write a short comment." });
    }
    const result = await pool.query("INSERT INTO reviews (user_id, rating, comment) VALUES ($1, $2, $3) RETURNING id, rating, comment, created_at", [user.id, rating, comment.trim().slice(0, 1000)]);
    return reply.code(201).send(result.rows[0]);
});

app.addHook("onClose", async () => pool.end());

try {
    await initializeDatabase();
    const frontendDist = fileURLToPath(new URL("../../frontend/dist", import.meta.url));
    if (existsSync(frontendDist)) {
        await app.register(fastifyStatic, {
            root: frontendDist,
            index: "index.html",
            wildcard: true,
        });
        app.get("/", async (_request, reply) => reply.sendFile("index.html"));
        app.setNotFoundHandler((request, reply) => {
            if (request.raw.url?.startsWith("/api/"))
                return reply.code(404).send({ error: "API route not found." });
            return reply.sendFile("index.html");
        });
    }
    await app.listen({ port, host: "0.0.0.0" });
}
catch (error) {
    app.log.error(error);
    process.exitCode = 1;
}
