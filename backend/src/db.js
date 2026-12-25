import pg from "pg";
import bcrypt from "bcryptjs";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
const { Pool } = pg;
const envPath = existsSync(resolve(process.cwd(), "backend", "src"))
    ? resolve(process.cwd(), ".env")
    : resolve(process.cwd(), "../.env");
if (existsSync(envPath)) {
    const { config } = await import("dotenv");
    config({ path: envPath });
}
if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL must be set before the API can start.");
}
const wantsSsl = process.env.DATABASE_SSL !== "false" &&
    (process.env.DATABASE_SSL === "true" || process.env.DATABASE_URL?.includes("sslmode=require") || process.env.NODE_ENV === "production");
export const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ...(wantsSsl ? { ssl: { rejectUnauthorized: false } } : {}),
});
export async function initializeDatabase() {
    await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'employee', 'user')),
      is_verified BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE users ADD COLUMN IF NOT EXISTS is_verified BOOLEAN NOT NULL DEFAULT TRUE;
    UPDATE users SET is_verified = TRUE WHERE is_verified = FALSE;
    CREATE TABLE IF NOT EXISTS menu_items (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
      category TEXT NOT NULL DEFAULT 'Main',
      image_url TEXT NOT NULL DEFAULT '',
      recipe TEXT NOT NULL DEFAULT '',
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE menu_items ADD COLUMN IF NOT EXISTS recipe TEXT NOT NULL DEFAULT '';
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id),
      status TEXT NOT NULL DEFAULT 'received'
        CHECK (status IN ('received', 'preparing', 'ready', 'completed', 'cancelled')),
      total NUMERIC(10, 2) NOT NULL,
      items JSONB NOT NULL,
      delivery_details JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_details JSONB NOT NULL DEFAULT '{}'::jsonb;
    CREATE TABLE IF NOT EXISTS reviews (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id),
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      comment TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      settings JSONB NOT NULL DEFAULT '{}'::jsonb
    );
    INSERT INTO site_settings (id, settings) VALUES (1, '{
      "brandName": "Saffron & Stone",
      "tagline": "Thoughtful food, made fresh.",
      "accent": "#e4774f",
      "pagesByRole": {
        "user": ["Home", "Menu", "About", "Reviews", "Cart", "Orders", "Me", "Checkout", "Order Confirmation"],
        "employee": ["Home", "Orders", "Kitchen", "Recipes"],
        "admin": ["Home", "Menu", "About", "Reviews", "Cart", "Orders", "Me", "Kitchen", "Recipes", "Admin", "Income"]
      },
      "footerText": "Made with care. Delivered with love."
    }'::jsonb) ON CONFLICT (id) DO NOTHING;
    UPDATE site_settings
    SET settings = jsonb_set(
      settings,
      '{pagesByRole,user}',
      COALESCE(settings->'pagesByRole'->'user', '["Home","Menu","About","Reviews","Cart","Orders","Me"]'::jsonb)
        || CASE WHEN COALESCE(settings->'pagesByRole'->'user', '[]'::jsonb) ? 'Checkout' THEN '[]'::jsonb ELSE '["Checkout"]'::jsonb END
        || CASE WHEN COALESCE(settings->'pagesByRole'->'user', '[]'::jsonb) ? 'Order Confirmation' THEN '[]'::jsonb ELSE '["Order Confirmation"]'::jsonb END,
      TRUE
    );
    UPDATE site_settings
    SET settings = jsonb_set(
      settings,
      '{pagesByRole,admin}',
      COALESCE(settings->'pagesByRole'->'admin', '["Home","Menu","About","Reviews","Cart","Orders","Me","Kitchen","Recipes","Admin"]'::jsonb)
        || CASE WHEN COALESCE(settings->'pagesByRole'->'admin', '[]'::jsonb) ? 'Income' THEN '[]'::jsonb ELSE '["Income"]'::jsonb END,
      TRUE
    );
    INSERT INTO menu_items (name, description, price, category, image_url, sort_order)
    SELECT 'Roasted tomato rigatoni', 'Slow-roasted tomatoes, basil, parmesan, a little sunshine.', 16.00, 'Pasta', 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=85', 1
    WHERE NOT EXISTS (SELECT 1 FROM menu_items);
    INSERT INTO menu_items (name, description, price, category, image_url, sort_order)
    SELECT 'Crispy chicken bowl', 'Herb-crusted chicken, brown rice, greens, lemon tahini.', 18.00, 'Bowls', 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85', 2
    WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Crispy chicken bowl');
    INSERT INTO menu_items (name, description, price, category, image_url, sort_order)
    SELECT 'Garden market salad', 'What is lovely and local today, with toasted seeds.', 14.00, 'Salads', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85', 3
    WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Garden market salad');
    INSERT INTO menu_items (name, description, price, category, image_url, sort_order)
    SELECT 'Lemon herb salmon plate', 'Oven-roasted salmon, herbed potatoes, and crisp greens with lemon dressing.', 22.00, 'Seafood', 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=900&q=85', 4
    WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Lemon herb salmon plate');
    INSERT INTO menu_items (name, description, price, category, image_url, sort_order)
    SELECT 'Wild mushroom flatbread', 'Roasted mushrooms, whipped ricotta, thyme, and a little truffle oil.', 17.00, 'Small Plates', 'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85', 5
    WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Wild mushroom flatbread');
    INSERT INTO menu_items (name, description, price, category, image_url, sort_order)
    SELECT 'Miso-glazed eggplant bowl', 'Sweet-savory glazed eggplant, sesame rice, crunchy cucumber, and scallions.', 16.00, 'Plant Based', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85', 6
    WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Miso-glazed eggplant bowl');
    INSERT INTO menu_items (name, description, price, category, image_url, sort_order)
    SELECT 'Coconut lentil curry', 'Slow-simmered red lentils, coconut, warming spices, and fluffy rice.', 15.00, 'Plant Based', 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85', 7
    WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Coconut lentil curry');
    INSERT INTO menu_items (name, description, price, category, image_url, sort_order)
    SELECT 'Weekday lunch pair', 'Choose any two bowls or salads. A lovely lunch for two, together.', 27.00, 'Combo Offers', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85', 8
    WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Weekday lunch pair');
    INSERT INTO menu_items (name, description, price, category, image_url, sort_order)
    SELECT 'Dinner duo', 'Roasted tomato rigatoni and crispy chicken bowl, made for sharing.', 31.00, 'Combo Offers', 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=900&q=85', 9
    WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Dinner duo');
    INSERT INTO menu_items (name, description, price, category, image_url, sort_order)
    SELECT 'Family table feast', 'Four generous mains, seasonal sides, and something sweet to finish.', 58.00, 'Combo Offers', 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85', 10
    WHERE NOT EXISTS (SELECT 1 FROM menu_items WHERE name = 'Family table feast');
    UPDATE menu_items SET recipe = CASE name
      WHEN 'Roasted tomato rigatoni' THEN 'Ingredients: Rigatoni, ripe tomatoes, olive oil, garlic, basil, parmesan, salt, and black pepper.

Method: Roast halved tomatoes with olive oil, garlic, salt, and pepper at 220°C until soft and caramelized. Cook rigatoni until al dente. Toss pasta with the roasted tomatoes and a splash of pasta water, then finish with torn basil and parmesan.'
      WHEN 'Crispy chicken bowl' THEN 'Ingredients: Chicken breast, panko crumbs, cooked brown rice, mixed greens, lemon, tahini, plain yogurt, and olive oil.

Method: Season and crumb the chicken, then pan-fry in a little oil until golden and cooked through. Whisk tahini, yogurt, lemon juice, and water into a pourable dressing. Serve sliced chicken over brown rice and greens with the dressing.'
      WHEN 'Garden market salad' THEN 'Ingredients: Mixed seasonal leaves, cucumber, cherry tomatoes, radishes, toasted seeds, olive oil, lemon juice, Dijon mustard, salt, and pepper.

Method: Wash and dry the leaves. Slice the cucumber and radishes and halve the tomatoes. Whisk olive oil, lemon juice, Dijon, salt, and pepper. Toss the vegetables lightly with dressing and finish with toasted seeds.'
      WHEN 'Lemon herb salmon plate' THEN 'Ingredients: Salmon fillet, baby potatoes, green beans, lemon, parsley, dill, olive oil, salt, and black pepper.

Method: Roast halved potatoes with olive oil, salt, and pepper at 200°C until tender. Season salmon and roast until just opaque. Steam or blanch the green beans. Mix chopped parsley and dill with lemon zest and juice, then spoon over the salmon and serve with potatoes and beans.'
      WHEN 'Wild mushroom flatbread' THEN 'Ingredients: Flatbread, mixed mushrooms, ricotta, garlic, thyme, olive oil, mozzarella, and black pepper.

Method: Saute sliced mushrooms with olive oil, garlic, thyme, and pepper until browned. Spread ricotta over the flatbread, add mushrooms and mozzarella, then bake at 220°C until crisp and bubbling.'
      WHEN 'Miso-glazed eggplant bowl' THEN 'Ingredients: Eggplant, white miso, soy sauce, honey, sesame oil, cooked rice, cucumber, sesame seeds, and scallions.

Method: Cut eggplant into bite-size pieces and roast with sesame oil at 210°C until tender. Mix miso, soy, and honey; toss with the hot eggplant and roast for a few more minutes until glazed. Serve over rice with cucumber, sesame seeds, and scallions.'
      WHEN 'Coconut lentil curry' THEN 'Ingredients: Red lentils, coconut milk, onion, garlic, ginger, curry powder, vegetable stock, cooked rice, lime, and cilantro.

Method: Soften diced onion in a pot, then stir in garlic, ginger, and curry powder. Add rinsed lentils, coconut milk, and stock. Simmer, stirring occasionally, until the lentils are soft. Season with lime and serve with rice and cilantro.'
      WHEN 'Weekday lunch pair' THEN 'Ingredients: Choose two prepared bowls or salads from the current menu.

Method: Prepare each selected dish using its recipe. Pack the two portions separately, keep dressings on the side where practical, and include cutlery and napkins.'
      WHEN 'Dinner duo' THEN 'Ingredients: Rigatoni, roasted tomato sauce, basil, parmesan, chicken breast, panko crumbs, brown rice, mixed greens, lemon, and tahini dressing.

Method: Prepare the roasted tomato rigatoni and crispy chicken bowl using their individual recipes. Portion both dishes into separate serving bowls and finish with fresh basil and lemon.'
      WHEN 'Family table feast' THEN 'Ingredients: Four mains selected from the current menu, seasonal sides, and a dessert.

Method: Prepare each selected main using its recipe. Roast or steam the seasonal sides until just tender, portion everything into shareable serving dishes, and add dessert before packing.'
      ELSE recipe
    END
    WHERE recipe = '' AND name IN (
      'Roasted tomato rigatoni', 'Crispy chicken bowl', 'Garden market salad',
      'Lemon herb salmon plate', 'Wild mushroom flatbread', 'Miso-glazed eggplant bowl',
      'Coconut lentil curry', 'Weekday lunch pair', 'Dinner duo', 'Family table feast'
    );
    UPDATE menu_items
    SET recipe = CONCAT(
      'Ingredients: ', COALESCE(NULLIF(BTRIM(description), ''), name),
      E'\n\nMethod: Prepare the ingredients fresh, cook until done, season to taste, and serve immediately.'
    )
    WHERE recipe = '';
  `);
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    if (email && password) {
        const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
        if (existing.rowCount === 0) {
            const passwordHash = await bcrypt.hash(password, 12);
            await pool.query("INSERT INTO users (name, email, password_hash, role, is_verified) VALUES ($1, $2, $3, 'admin', TRUE)", ["Kitchen Admin", email, passwordHash]);
            console.info(`Created initial administrator account for ${email}.`);
        }
    }
}
