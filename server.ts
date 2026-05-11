import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import os from "os";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import pkg from "pg";

const { Pool } = pkg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "stayspace_secret_key_123";

// PostgreSQL Pool
const connectionString = process.env.DATABASE_URL || "postgresql://neondb_owner:npg_59pxBHSAtyuc@ep-small-grass-aoymxbuo-pooler.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";
const pool = new Pool({ connectionString });

const initDB = async () => {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(255) PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS kosts (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        location VARCHAR(255) NOT NULL,
        price INTEGER NOT NULL,
        type VARCHAR(100) NOT NULL,
        gender VARCHAR(50) NOT NULL,
        description TEXT,
        contact VARCHAR(255),
        facilities JSONB,
        near_campus BOOLEAN,
        images JSONB,
        rating NUMERIC,
        owner_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS favorites (
        user_id VARCHAR(255) REFERENCES users(id) ON DELETE CASCADE,
        kost_id VARCHAR(255) REFERENCES kosts(id) ON DELETE CASCADE,
        PRIMARY KEY (user_id, kost_id)
      );
    `);
    
    // Check if we need to migrate data from data.json to db
    const DATA_FILE = path.join(__dirname, "data.json");
    if (fs.existsSync(DATA_FILE)) {
      const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
      
      const { rows: existingUsers } = await client.query("SELECT COUNT(*) FROM users");
      if (parseInt(existingUsers[0].count) === 0 && data.users && data.users.length > 0) {
        console.log("Migrating users to DB...");
        for (const u of data.users) {
          await client.query(
            "INSERT INTO users (id, email, password, name, role) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING",
            [u.id, u.email, u.password, u.name, u.role]
          );
        }
      }
      
      const { rows: existingKosts } = await client.query("SELECT COUNT(*) FROM kosts");
      if (parseInt(existingKosts[0].count) === 0 && data.kosts && data.kosts.length > 0) {
         console.log("Migrating kosts to DB...");
         for (const k of data.kosts) {
           await client.query(
             `INSERT INTO kosts (id, name, location, price, type, gender, description, contact, facilities, near_campus, images, rating, owner_id) 
              VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) ON CONFLICT DO NOTHING`,
             [
               k.id, k.name, k.location, k.price, k.type, k.gender || k.type || "Campur", k.description, k.contact, 
               JSON.stringify(k.facilities || []), 
               !!k.nearCampus, 
               JSON.stringify(k.images || [k.image].filter(Boolean)), 
               k.rating || 5.0, 
               k.ownerId
             ]
           );
         }
      }

      const { rows: existingFavs } = await client.query("SELECT COUNT(*) FROM favorites");
      if (parseInt(existingFavs[0].count) === 0 && data.favorites && data.favorites.length > 0) {
         console.log("Migrating favorites to DB...");
         for (const f of data.favorites) {
           await client.query(
             "INSERT INTO favorites (user_id, kost_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
             [f.userId, f.kostId]
           );
         }
      }
    }
  } catch (err) {
    console.error("Error initializing DB:", err);
  } finally {
    client.release();
  }
};

async function startServer() {
  await initDB();
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Serve uploads directory
  const uploadDir = path.join(os.tmpdir(), "uploads");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  app.use("/uploads", express.static(uploadDir));

  // Auth Middleware
  const requireAuth = (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "No token provided" });
    const token = authHeader.split(" ")[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      (req as any).user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ message: "Invalid token" });
    }
  };

  // File Upload Route
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      const uploadDir = path.join(os.tmpdir(), "uploads");
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    },
  });
  
  const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // Limit file size to 10MB
    fileFilter: (req, file, cb) => {
      if (file.mimetype.startsWith('image/')) {
        cb(null, true);
      } else {
        cb(new Error('Invalid file type. Only images are allowed.'));
      }
    }
  });

  app.post("/api/upload", requireAuth, (req, res) => {
    upload.single("image")(req, res, function (err) {
      if (err instanceof multer.MulterError) {
        return res.status(400).json({ message: "File upload error: " + err.message });
      } else if (err) {
        return res.status(400).json({ message: err.message });
      }
      if (!(req as any).file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      const imageUrl = `/uploads/${(req as any).file.filename}`;
      res.json({ url: imageUrl });
    });
  });

  // --- API Routes ---

  // Auth
  app.post("/api/auth/register", async (req, res) => {
    const { email, password, name, role } = req.body;
    try {
      const { rows } = await pool.query("SELECT * FROM users WHERE LOWER(email) = LOWER($1)", [email]);
      if (rows.length > 0) {
        return res.status(400).json({ message: "User already exists" });
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      const id = Date.now().toString();
      await pool.query(
        "INSERT INTO users (id, email, password, name, role) VALUES ($1, LOWER($2), $3, $4, $5)",
        [id, email, hashedPassword, name, role || "user"]
      );
      res.status(201).json({ message: "User registered" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Database error" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    try {
      const { rows } = await pool.query("SELECT * FROM users WHERE LOWER(email) = LOWER($1)", [email]);
      if (rows.length === 0) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      const user = rows[0];
      if (!(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET);
      res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Database error" });
    }
  });

  // Kosts
  app.get("/api/kosts", async (req, res) => {
    try {
      const { rows } = await pool.query("SELECT * FROM kosts");
      // Map back to camelCase
      const kosts = rows.map(k => ({
        ...k,
        ownerId: k.owner_id,
        nearCampus: k.near_campus,
        rating: Number(k.rating)
      }));
      res.json(kosts);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Database error" });
    }
  });

  app.get("/api/kosts/:id", async (req, res) => {
    try {
      const { rows } = await pool.query("SELECT * FROM kosts WHERE id = $1", [req.params.id]);
      if (rows.length === 0) return res.status(404).json({ message: "Not found" });
      const k = rows[0];
      res.json({
        ...k,
        ownerId: k.owner_id,
        nearCampus: k.near_campus,
        rating: Number(k.rating)
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Database error" });
    }
  });

  app.post("/api/kosts", requireAuth, async (req, res) => {
    try {
      const newKost = { ...req.body, id: Date.now().toString() };
      await pool.query(
        `INSERT INTO kosts (id, name, location, price, type, gender, description, contact, facilities, near_campus, images, rating, owner_id) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
        [
          newKost.id, newKost.name, newKost.location, newKost.price, newKost.type, newKost.gender || newKost.type || "Campur", 
          newKost.description, newKost.contact, JSON.stringify(newKost.facilities || []), 
          !!newKost.nearCampus, JSON.stringify(newKost.images || []), newKost.rating || 5.0, 
          (req as any).user.id
        ]
      );
      res.status(201).json({
        ...newKost,
        ownerId: (req as any).user.id,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Database error" });
    }
  });

  app.put("/api/kosts/:id", requireAuth, async (req, res) => {
    try {
      const { rows } = await pool.query("SELECT * FROM kosts WHERE id = $1", [req.params.id]);
      if (rows.length === 0) return res.status(404).json({ message: "Not found" });
      
      const kost = rows[0];
      if (kost.owner_id !== (req as any).user.id) {
        return res.status(403).json({ message: "Forbidden: Not the owner" });
      }

      const updateData = { ...req.body };
      
      await pool.query(
        `UPDATE kosts SET 
          name = COALESCE($2, name),
          location = COALESCE($3, location),
          price = COALESCE($4, price),
          type = COALESCE($5, type),
          gender = COALESCE($6, gender),
          description = COALESCE($7, description),
          contact = COALESCE($8, contact),
          facilities = COALESCE($9, facilities),
          near_campus = COALESCE($10, near_campus),
          images = COALESCE($11, images)
        WHERE id = $1`,
        [
          req.params.id, updateData.name, updateData.location, updateData.price, updateData.type, updateData.gender || updateData.type || null,
          updateData.description, updateData.contact, updateData.facilities ? JSON.stringify(updateData.facilities) : null,
          updateData.nearCampus !== undefined ? !!updateData.nearCampus : null,
          updateData.images ? JSON.stringify(updateData.images) : null
        ]
      );

      const updated = await pool.query("SELECT * FROM kosts WHERE id = $1", [req.params.id]);
      const k = updated.rows[0];
      res.json({
        ...k,
        ownerId: k.owner_id,
        nearCampus: k.near_campus,
        rating: Number(k.rating)
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Database error" });
    }
  });

  app.delete("/api/kosts/:id", requireAuth, async (req, res) => {
    try {
      const { rows } = await pool.query("SELECT * FROM kosts WHERE id = $1", [req.params.id]);
      if (rows.length === 0) return res.status(404).json({ message: "Not found" });

      const kost = rows[0];
      if (kost.owner_id !== (req as any).user.id) {
        return res.status(403).json({ message: "Forbidden: Not the owner" });
      }

      await pool.query("DELETE FROM kosts WHERE id = $1", [req.params.id]);
      res.json({ message: "Deleted" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Database error" });
    }
  });

  // Favorites
  app.get("/api/favorites/:userId", async (req, res) => {
    try {
      const { rows } = await pool.query(
        `SELECT k.* FROM kosts k 
         INNER JOIN favorites f ON k.id = f.kost_id 
         WHERE f.user_id = $1`, 
        [req.params.userId]
      );
      
      const favKosts = rows.map(k => ({
        ...k,
        ownerId: k.owner_id,
        nearCampus: k.near_campus,
        rating: Number(k.rating)
      }));
      res.json(favKosts);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Database error" });
    }
  });

  app.post("/api/favorites", requireAuth, async (req, res) => {
    const { userId, kostId } = req.body;
    if (userId !== (req as any).user.id) return res.status(403).json({ message: "Forbidden" });

    try {
      await pool.query(
        "INSERT INTO favorites (user_id, kost_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        [userId, kostId]
      );
      res.status(201).json({ message: "Added to favorites" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Database error" });
    }
  });

  app.delete("/api/favorites/:kostId", requireAuth, async (req, res) => {
    const { kostId } = req.params;
    const userId = (req as any).user.id;

    try {
      await pool.query("DELETE FROM favorites WHERE user_id = $1 AND kost_id = $2", [userId, kostId]);
      res.json({ message: "Removed from favorites" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Database error" });
    }
  });

  // Users
  app.put("/api/users/:id", requireAuth, async (req, res) => {
    if (req.params.id !== (req as any).user.id) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const { name } = req.body;
    try {
      const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [req.params.id]);
      if (rows.length === 0) return res.status(404).json({ message: "User not found" });

      await pool.query("UPDATE users SET name = COALESCE($2, name) WHERE id = $1", [req.params.id, name]);
      
      const updatedUserRows = await pool.query("SELECT id, email, name, role FROM users WHERE id = $1", [req.params.id]);
      const updatedUser = updatedUserRows.rows[0];
      
      res.json({ user: updatedUser });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Database error" });
    }
  });

  // --- Vite Middleware ---

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
