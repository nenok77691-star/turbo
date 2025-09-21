const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const cors = require("cors");

const app = express();
const server = http.createServer(app);
const io = socketIo(server, { cors: { origin: "*" } });

let game = {
  prizeIndex: Math.floor(Math.random() * 64),
  cells: Array(64).fill("?"),
  players: [],
  turn: 0
};

app.use(cors());
app.use(express.static("public"));

io.on("connection", socket => {
  console.log("یک بازیکن وصل شد:", socket.id);
  game.players.push(socket.id);

  socket.emit("init", { cells: game.cells, turn: game.turn });

  socket.on("selectCell", index => {
    if (socket.id !== game.players[game.turn]) return;
    if (game.cells[index] !== "?") return;

    game.cells[index] = index === game.prizeIndex ? "🎁" : index + 1;
    io.emit("update", { index, value: game.cells[index] });

    if (index === game.prizeIndex) {
      io.emit("message", "🎉 جایزه پیدا شد!");
    }

    game.turn = (game.turn + 1) % game.players.length;
    io.emit("turn", game.turn);
  });

  socket.on("disconnect", () => {
    console.log("یک بازیکن قطع شد:", socket.id);
    game.players = game.players.filter(p => p !== socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`سرور در پورت ${PORT} در حال اجراست`));
