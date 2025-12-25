import express from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from "@repo/backend-common/config";
import { CreateUserSchema } from "@repo/common/types";
import { prisma } from "@repo/db/client"

const app = express();
app.use(express.json());

app.post("/signup", async (req, res) => {
    const parsedData = CreateUserSchema.safeParse(req.body);
    if (!parsedData.success) {
        res.json({
            "message": "Incorrect Credentials"
        })
        return;
    }
    try {
        //console.log("Trying to create user:", parsedData.data);
        await prisma.user.create({
            data: {
                email: parsedData.data.email,
                password: parsedData.data.password,
                name: parsedData.data.username
            }
        })
        res.json({
            userId: "123"
        })

    }
    catch(e){
        res.status(411).json({
            message: "User already exists with this username",
            err: e
        })
    }
})

app.listen(3001, () => {
    console.log("Running on Port 3001");
})