"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { WebSocketServer, WebSocket } = require("ws");

const PORT = Number(process.env.PORT || 3000);
const DIST = path.join(__dirname, "dist");
const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8", ".txt": "text/plain; charset=utf-8"
};

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({ ok: true, service: "rift-arena", queued: !!waiting }));
  }
  const pathname = decodeURIComponent((req.url || "/").split("?")[0]);
  const relative = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const file = path.resolve(DIST, relative);
  if (!file.startsWith(DIST + path.sep) && file !== path.join(DIST, "index.html")) {
    res.writeHead(403); return res.end("Forbidden");
  }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, { "content-type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream", "cache-control": /\.(png|jpg|jpeg|webp)$/.test(file) ? "public, max-age=86400" : "no-cache" });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server, path: "/ws", maxPayload: 2048, perMessageDeflate: false });
let waiting = null;
let roomCounter = 0;
const rooms = new Map();
const roster = ["vanguard", "warden", "goblin", "skeleton"];

function send(ws, message) {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(message));
}
function leaveQueue(ws) {
  if (waiting && waiting.ws === ws) waiting = null;
}
function closeRoom(client, reason) {
  if (!client.room) return;
  const room = rooms.get(client.room);
  client.room = null;
  if (!room) return;
  const other = room.clients.find(item => item !== client);
  rooms.delete(room.id);
  if (other) {
    other.room = null;
    send(other.ws, { type: "opponent-left", reason: reason || "Opponent disconnected" });
  }
}
function queuePlayer(ws, data) {
  leaveQueue(ws);
  const player = {
    ws,
    fighter: roster.includes(data.fighter) ? data.fighter : "vanguard",
    stage: ["forest", "glacier", "hills"].includes(data.stage) ? data.stage : "forest",
    bestOf: Number(data.bestOf) === 5 ? 5 : 3
  };
  if (!waiting || waiting.ws.readyState !== WebSocket.OPEN || waiting.ws === ws) {
    waiting = player;
    send(ws, { type: "queued", message: "Searching for an opponent…" });
    return;
  }
  const first = waiting;
  waiting = null;
  const second = player;
  const roomId = "rift-" + (++roomCounter).toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  let fighters = [first.fighter, second.fighter];
  if (fighters[0] === fighters[1]) {
    const index = roster.indexOf(fighters[1]);
    fighters[1] = roster[(index + 1) % roster.length];
  }
  const room = { id: roomId, clients: [{ ws: first.ws, seat: 0 }, { ws: second.ws, seat: 1 }], createdAt: Date.now() };
  rooms.set(roomId, room);
  room.clients.forEach((client, seat) => {
    client.ws.clientRoom = roomId;
    client.ws.clientSeat = seat;
    send(client.ws, {
      type: "match",
      roomId,
      seat,
      fighters,
      stage: first.stage,
      bestOf: first.bestOf,
      tickRate: 60
    });
  });
}
wss.on("connection", ws => {
  ws.isAlive = true;
  ws.on("pong", () => { ws.isAlive = true; });
  ws.on("message", raw => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (!msg || typeof msg.type !== "string") return;
    if (msg.type === "queue") {
      if (ws.clientRoom) closeRoom({ room: ws.clientRoom, ws }, "Player re-queued");
      queuePlayer(ws, msg);
    } else if (msg.type === "cancel") {
      leaveQueue(ws);
      send(ws, { type: "cancelled" });
    } else if (msg.type === "input") {
      const roomId = ws.clientRoom;
      const room = roomId && rooms.get(roomId);
      if (!room) return;
      const seat = ws.clientSeat;
      const peer = room.clients[1 - seat];
      const input = {};
      for (const key of ["left","right","up","down","jump","light","heavy","kick","special","block"]) {
        input[key] = !!(msg.input && msg.input[key]);
      }
      send(peer.ws, { type: "input", seat, seq: Number(msg.seq) || 0, input });
    } else if (msg.type === "leave") {
      leaveQueue(ws);
      closeRoom({ room: ws.clientRoom, ws }, "Player left the match");
    }
  });
  ws.on("close", () => {
    leaveQueue(ws);
    if (ws.clientRoom) closeRoom({ room: ws.clientRoom, ws }, "Opponent disconnected");
  });
  ws.on("error", () => {});
});

const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) { ws.terminate(); continue; }
    ws.isAlive = false;
    ws.ping();
  }
}, 25000);
server.on("close", () => clearInterval(heartbeat));
server.listen(PORT, "0.0.0.0", () => console.log("Rift Arena listening on " + PORT));
