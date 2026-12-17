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
  ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".ogg": "audio/ogg", ".glb": "model/gltf-binary",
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
const roster = ["vanguard", "warden", "goblin", "skeleton", "azure"];

function send(ws, message) {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(message));
}
function leaveQueue(ws) {
  if (waiting && waiting.ws === ws) waiting = null;
}
function closeRoom(ws, reason) {
  const roomId = ws.clientRoom;
  if (!roomId) return;
  const room = rooms.get(roomId);
  ws.clientRoom = null;
  if (!room) return;
  rooms.delete(room.id);
  const other = room.clients.find(item => item.ws !== ws);
  if (other) {
    other.ws.clientRoom = null;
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
  const startAt = Date.now() + 3500;
  room.clients.forEach((client, seat) => {
    client.ws.clientRoom = roomId;
    client.ws.lastInputAt = 0;
    client.ws.lastInputSeq = 0;
    client.ws.clientSeat = seat;
    send(client.ws, {
      type: "match",
      roomId,
      seat,
      fighters,
      stage: first.stage,
      bestOf: first.bestOf,
      tickRate: 60,
      startAt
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
      if (ws.clientRoom) closeRoom(ws, "Player re-queued");
      queuePlayer(ws, msg);
    } else if (msg.type === "cancel") {
      leaveQueue(ws);
      send(ws, { type: "cancelled" });
    } else if (msg.type === "input") {
      const roomId = ws.clientRoom;
      const room = roomId && rooms.get(roomId);
      if (!room) return;
      const now = Date.now();
      if (now - (ws.lastInputAt || 0) < 8) return;
      const seq = Number(msg.seq) || 0;
      if (seq <= (ws.lastInputSeq || 0)) return;
      ws.lastInputAt = now;
      ws.lastInputSeq = seq;
      const seat = ws.clientSeat;
      const peer = room.clients[1 - seat];
      const input = {};
      for (const key of ["left","right","up","down","jump","light","heavy","kick","special","block","dodge"]) {
        input[key] = !!(msg.input && msg.input[key]);
      }
      send(peer.ws, { type: "input", seat, seq: Number(msg.seq) || 0, input });
    } else if (msg.type === "leave") {
      leaveQueue(ws);
      closeRoom(ws, "Player left the match");
    }
  });
  ws.on("close", () => {
    leaveQueue(ws);
    if (ws.clientRoom) closeRoom(ws, "Opponent disconnected");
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
