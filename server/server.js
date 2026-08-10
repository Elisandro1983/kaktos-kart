const { WebSocketServer } = require("ws");

const PORT = process.env.PORT || 8090;
const MAX_PLAYERS = 4;
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const rooms = new Map();
let nextPlayerId = 1;

function generateCode() {
  let code;
  do {
    code = Array.from({ length: 5 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join("");
  } while (rooms.has(code));
  return code;
}

function roomStateMessage(room) {
  return {
    type: "roomState",
    code: room.code,
    hostId: room.hostId,
    mapId: room.mapId,
    players: [...room.players.values()].map((player) => ({
      id: player.id,
      name: player.name,
      characterId: player.characterId,
    })),
  };
}

function send(ws, message) {
  if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(message));
}

function broadcast(room, message, exceptId) {
  const data = JSON.stringify(message);
  room.players.forEach((player) => {
    if (player.id !== exceptId && player.ws.readyState === player.ws.OPEN) player.ws.send(data);
  });
}

const wss = new WebSocketServer({ port: PORT });

wss.on("connection", (ws) => {
  const playerId = String(nextPlayerId);
  nextPlayerId += 1;
  let currentRoom = null;

  ws.on("message", (raw) => {
    let message;
    try {
      message = JSON.parse(raw);
    } catch (error) {
      return;
    }

    if (message.type === "create") {
      const code = generateCode();
      const room = { code, players: new Map(), hostId: playerId, mapId: "duna" };
      room.players.set(playerId, { id: playerId, ws, name: message.name || "Piloto", characterId: message.characterId });
      rooms.set(code, room);
      currentRoom = room;
      send(ws, { type: "joined", code, playerId, isHost: true });
      broadcast(room, roomStateMessage(room));
      return;
    }

    if (message.type === "join") {
      const room = rooms.get(String(message.code || "").toUpperCase());
      if (!room) {
        send(ws, { type: "error", message: "Sala não encontrada." });
        return;
      }
      if (room.players.size >= MAX_PLAYERS) {
        send(ws, { type: "error", message: "Sala cheia." });
        return;
      }
      room.players.set(playerId, { id: playerId, ws, name: message.name || "Piloto", characterId: message.characterId });
      currentRoom = room;
      send(ws, { type: "joined", code: room.code, playerId, isHost: false });
      broadcast(room, roomStateMessage(room));
      return;
    }

    if (!currentRoom) return;

    if (message.type === "selectMap" && currentRoom.hostId === playerId) {
      currentRoom.mapId = message.mapId;
      broadcast(currentRoom, roomStateMessage(currentRoom));
      return;
    }

    if (message.type === "start" && currentRoom.hostId === playerId) {
      const startAt = Date.now() + 3200;
      broadcast(currentRoom, { type: "raceStart", mapId: currentRoom.mapId, startAt });
      return;
    }

    if (message.type === "state") {
      const data = message.data || {};
      const numbersOk = [data.x, data.z, data.angle, data.totalProgress].every(
        (value) => typeof value === "number" && Number.isFinite(value)
      );
      const lapOk = Number.isInteger(data.lap);
      // Guard: a malformed/hostile client sending NaN or non-numeric fields
      // used to be relayed as-is to everyone else in the room. On the
      // receiving end that NaN flows straight into position math (lerp,
      // closestPointInfo, etc.), which can freeze or visually break the
      // race for the *other* players. Drop bad packets instead of relaying them.
      if (!numbersOk || !lapOk) return;
      broadcast(
        currentRoom,
        {
          type: "state",
          playerId,
          x: data.x,
          z: data.z,
          angle: data.angle,
          lap: data.lap,
          totalProgress: data.totalProgress,
          finished: Boolean(data.finished),
        },
        playerId
      );
    }

    if (message.type === "emote") {
      const emoji = typeof message.emoji === "string" ? message.emoji.slice(0, 8) : null;
      if (!emoji) return;
      broadcast(currentRoom, { type: "emote", playerId, emoji }, playerId);
    }

    if (message.type === "item") {
      const itemKind = typeof message.itemKind === "string" ? message.itemKind.slice(0, 32) : null;
      if (!itemKind) return;
      broadcast(currentRoom, { type: "item", playerId, itemKind }, playerId);
    }
  });

  ws.on("close", () => {
    if (!currentRoom) return;
    currentRoom.players.delete(playerId);
    if (currentRoom.players.size === 0) {
      rooms.delete(currentRoom.code);
      return;
    }
    if (currentRoom.hostId === playerId) {
      currentRoom.hostId = currentRoom.players.keys().next().value;
    }
    broadcast(currentRoom, roomStateMessage(currentRoom));
  });
});

console.log(`Servidor multiplayer do Kaktos Kart rodando em ws://localhost:${PORT}`);
