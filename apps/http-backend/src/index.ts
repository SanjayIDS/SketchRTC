import express from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from "@repo/backend-common/config";
import { CreateUserSchema } from "@repo/common/types";
import { prismaClient } from "@repo/db/client"

const app = express();

// app.post("/signup", (req, res) => {
//     const parsedData = CreateUserSchema.safeParse(req.body);
//     if (!parsedData.success) {
//         res.json({
//             "message": "Incorrect Credentials"
//         })
//         return;
//     }
//     try {
//         prismaClient.user.create({
//             data: {
//                 email: parsedData.data.email,
//                 password: parsedData.data.password,
//                 name: parsedData.data.username
//             }
//         })
//         res.json({
//             userId: "123"
//         })

//     }
//     catch(e){
//         res.status(411).json({
//             message: "User already exists with this username"
//         })
//     }
// })

app.listen(3001, () => {
    console.log("Running on Port 3001");
})