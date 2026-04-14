const mongoose = require("mongoose");

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const connectDB = async (maxRetries = 5, initialDelayMs = 2000) => {
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 10000,
        connectTimeoutMS: 10000,
        socketTimeoutMS: 45000,
        maxPoolSize: 10,
      });

      console.log("MongoDB Connected");
      return;
    } catch (error) {
      attempt += 1;
      const isLastAttempt = attempt >= maxRetries;
      console.error(
        `DB Error (attempt ${attempt}/${maxRetries}):`,
        error.message
      );

      if (isLastAttempt) {
        throw error;
      }

      const delay = initialDelayMs * attempt;
      console.log(`Retrying MongoDB connection in ${delay}ms...`);
      await wait(delay);
    }
  }
};

module.exports = connectDB;
