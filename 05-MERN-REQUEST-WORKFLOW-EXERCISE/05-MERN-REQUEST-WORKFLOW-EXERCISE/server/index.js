require("dotenv").config(); // first

const express = require("express");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");
const authRoute = require("./routes/authRoute");
const requestRoute = require("./routes/requestRoute");
const { notFound, errorMiddleware } = require("./middleware/errorMiddleware");

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Check your environment variables.");
  process.exit(1);
}

const app = express();

app.use(express.json());
app.use(cookieParser());

app.get("/health", (req, res) =>
  res.status(200).json({ success: true, message: "Loan Request Workflow API is running" })
);

app.use("/api/auth", authRoute);
app.use("/api/requests", requestRoute);

app.use(notFound);
app.use(errorMiddleware); // last

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
