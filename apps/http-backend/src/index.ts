import express from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from "@repo/backend-common/config";
import { CreateUserSchema, RoomSchema, SignInSchema } from "@repo/common/types";
import { prisma } from "@repo/db/client"
import { middleware } from './middleware';
import cors from "cors";

const app = express();
app.use(express.json());
app.use(cors())

app.post("/signup", async (req, res) => {
    const parsedData = CreateUserSchema.safeParse(req.body);
    //console.log("Parsed Data:", parsedData);
    if (!parsedData.success) {
        res.json({
            "message": "Incorrect Credentials"
        })
        return;
    }
    try {
        //console.log("Trying to create user:", parsedData.data);
        const user = await prisma.user.create({
            data: {
                email: parsedData.data.email,
                //Hash the password 
                password: parsedData.data.password,
                name: parsedData.data.name
            }
        })
        //console.log(user)
        res.json({
            userId: user.id
        })

    }
    catch (e) {
        res.status(411).json({
            message: "User already exists with this username",
            err: e
        })
    }
})

app.post("/signin", async (req, res) => {
    const parsedData = SignInSchema.safeParse(req.body);
    if (!parsedData.success) {
        res.json({
            message: "Incorrect Credentials"
        })
        return;
    }
    //console.log("Parsed Data", parsedData)
    const user = await prisma.user.findFirst({
        where: {
            name: parsedData.data.name,
            password: parsedData.data.password
        }
    })
    //console.log(user)

    if (!user) {
        res.status(403).json({
            message: "Not authorized"
        })
        return;
    }

    const token = jwt.sign({
        userId: user?.id
    }, JWT_SECRET)

    res.json({
        token: token
    })
})

app.post("/room", middleware, async (req, res) => {
    const parsedData = RoomSchema.safeParse(req.body);
    if (!parsedData.success) {
        res.json({
            message: "Incorrect Credentials"
        })
        return;
    }
    //@ts-ignore
    const userId = req.userId;

    try {
        const room = await prisma.room.create({
            data: {
                slug: parsedData.data.room,
                adminId: userId
            }
        })
        res.json({
            roomId: room.id
        })
        console.log(room)
    }
    catch(e) {
        res.status(411).json({
            message: "Room already exists with this name",
            err: e
        })
    }
})

app.get("/chats/:roomId", async (req, res) => {
    const roomId = Number(req.params.roomId);
    const messages = await prisma.chat.findMany({
        where: {
            roomId: roomId
        },
        orderBy: {
            id: "desc"
        },
        take: 50
    });

    res.json({
        messages
    })
})

app.listen(3001, () => {
    console.log("Running on Port 3001");
})