import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    methods: ["PUT", "GET", "DELETE", "POST", "PATCH"],
    credentials: true,
  })
);

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

//routes import
import userRouter from "./routes/user.routes.js";
import subscriptionRouter from "./routes/subscription.route.js"
import videoRouter from "./routes/video.routes.js"

//routes declaration
app.use("/api/v1/users", userRouter);
app.use("/api/v1/subscriptions",subscriptionRouter);
app.use("/api/v1/videos",videoRouter);

//error middleware to handle error
app.use((err, req, res, next) => {
  console.log(err.stack);
  const { statusCode = 500, message = "Some went wrong" } = err;
  res.status(statusCode).json({
    statusCode: statusCode,
    success: false,
    message: message,
  });
});
export default app;
