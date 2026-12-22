import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import advanceRoutes from "./routes/advance.routes.js";
import salaryRoutes from "./routes/salary.routes.js";

const app = express();

// Allowed frontend URLs
const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "https://sahanisandeep11413-hue.github.io"
];

// CORS Configuration
app.use(cors({
    origin: function (origin, callback) {
        // Allow requests without origin (Postman, server-to-server)
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health Check
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to Laxmi Dying API"
    });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/advance", advanceRoutes);
app.use("/api/salary", salaryRoutes);

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

export default app;