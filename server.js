const dotenv = require("dotenv");
dotenv.config();

const port = process.env.PORT || 3000;
const connectDB = require("./src/db");
const startServer = async () => {
  try {
    await connectDB();
    const app = require("./src/index");
    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  } catch (error) {
    console.error("Unable to start server:", error.message);
    process.exit(1);
  }
};

startServer();
