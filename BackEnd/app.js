import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser";
import ApiResponse from "./utils/ApiResponse.js";
import emailRouter from "./routes/email.routes.js";
import backendLoader from './routes/backendLoader.routes.js'
import { visitorLogger } from "./middleware/visitorLogger.middleware.js";

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:8000",
    credentials: true,
}));

app.use(express.json({limit: "16kb"}))
app.use(express.urlencoded({extended: true, limit: "16kb"}))
app.use(express.static("public"))
app.use(cookieParser())

app.use(visitorLogger);

app.use("/api/v1/email", emailRouter);
app.use("/api/v1/backend", backendLoader);


app.get("/", (req, res) => {
    res.status(200).json(new ApiResponse(200, { status: "online" }, "Backend is working successfully!"));
});



export {app}
