import { WebSocket, WebSocketServer } from 'ws';
import jwt, { type JwtPayload } from "jsonwebtoken";
import { JWT_SECRET } from '@repo/backend-common/config';
import { prisma } from "@repo/db/client";

const wss = new WebSocketServer({ port: 8080 });

interface User {
  ws: WebSocket,
  rooms: string[],
  userId: string
}
const users: User[] = [];

function checkUser(token: string): string | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload & { userId: string };

    if (!decoded || typeof decoded.userId !== 'string') {
      return null;
    }

    return decoded.userId;
  } catch (e) {
    return null;
  }
}

wss.on('connection', function connection(ws, request) {
  const url = request.url;
  if (!url) {
    return;
  }
  const queryParams = new URLSearchParams(url.split('?')[1]);
  const token = queryParams.get('token') || "";
  const userId = checkUser(token);

  if (userId == null) {
    ws.close()
    return null;
  }

  users.push({
    userId,
    rooms: [],
    ws
  })

  ws.on('message', async function message(data) {
    
    let parsedData;
    try {
      if (typeof data === 'string') {
        parsedData = JSON.parse(data);
      } else if (Buffer.isBuffer(data)) {
        parsedData = JSON.parse(data.toString());
      } else {
        // Fallback for ArrayBuffer or other types
        parsedData = JSON.parse(Buffer.from(data as any).toString());
      }
    } catch (err) {
      console.warn('Invalid message received from client:', err);
      ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }));
      return;
    }

    console.log('received', parsedData);

    const user = users.find(x => x.ws === ws);
    if (!user) return;

    if (parsedData.type === 'join_room') {
      const roomId = String(parsedData.roomId);
      if (!user.rooms.includes(roomId)) 
        user.rooms.push(roomId);
      return;
    }

    if (parsedData.type === 'leave_room') {
      const roomId = String(parsedData.roomId);
      user.rooms = user.rooms.filter(r => r !== roomId);
      return;
    }

    if (parsedData.type === 'chat') {
      const roomIdStr = String(parsedData.roomId);
      const message = parsedData.message;
      const roomIdNum = Number(parsedData.roomId);

      if (!Number.isInteger(roomIdNum)) {
        ws.send(JSON.stringify({ type: 'error', message: 'Invalid room id' }));
        return;
      }

      const room = await prisma.room.findUnique({ where: { id: roomIdNum } });
      if (!room) {
        console.warn('Room not found:', roomIdNum);
        ws.send(JSON.stringify({ type: 'error', message: 'Room not found' }));
        return;
      }

      try {
        //console.log('Saving chat to DB', { roomId: roomIdNum, message, userId });
        const created = await prisma.chat.create({
          data: {
            roomId: roomIdNum,
            message,
            userId
          }
        });
        //console.log('Chat saved successfully:', { id: created.id, roomId: created.roomId, userId: created.userId });
      } catch (err) {
        console.error('Failed to create chat', err);
        ws.send(JSON.stringify({ type: 'error', message: 'Could not save message' }));
        return;
      }

      users.forEach(user => { //Broadcast to all users in the room
        if (user.rooms.includes(roomIdStr)) {
          user.ws.send(JSON.stringify({
            type: "chat",
            message,
            roomId: parsedData.roomId
          }));
        }
      });
      return;
    }
  });

});
