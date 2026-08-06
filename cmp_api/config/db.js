import mongoose from "mongoose";

// By default, if Mongoose can't connect, it silently queues ("buffers")
// every query forever instead of erroring — so any route that touches the
// DB (colleges, products, auth, chat...) just hangs with no response and
// no error, which looks like the whole app "getting stuck". These options
// make a bad connection fail fast and loud instead.
mongoose.set("bufferCommands", false);

export const db = async () => {
  try {
    if (!process.env.MONGO_URL) {
      console.log(
        "DB ERROR: MONGO_URL is not set. Add it to your .env file (see .env.example)."
      );
      return;
    }

    console.log("Connecting...");

    await mongoose.connect(process.env.MONGO_URL, {
      serverSelectionTimeoutMS: 8000, // fail within 8s instead of hanging forever
    });

    console.log("database connected");
  } catch (err) {
    console.log("DB ERROR:", err.message);
  }
};