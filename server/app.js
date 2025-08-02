import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";
import runCode from "./controllers/codeRunner.js";

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// WebSocket logic (inline or from socket.js)
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("code-change", (data) => {
    socket.broadcast.emit("code-update", data);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// REST endpoint
app.post("/run", async (req, res) => {
  const { code, language } = req.body;
  const result = await runCode(code, language);
  res.json({ output: result });
});

app.get("/", (req, res) => {
  res.send("Backend is running ✅");
});


app.post("/run", async (req, res) => {
  const { code, language } = req.body;

  console.log("🔥 Incoming run request:");
  console.log("Code:", code.substring(0, 50) + "...");
  console.log("Language:", language); // ← this should match exactly

  const output = await runCode(code, language);
  res.json({ output });
});


// Start server
const PORT = 5000;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
