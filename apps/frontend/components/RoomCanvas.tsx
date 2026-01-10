"use client";

import { useEffect, useRef, useState } from "react"
import { Canvas } from "./Canvas";
import { WS_BACKEND } from "@/config";

export function RoomCanvas ({roomId}: {roomId: string}) {
    const [socket, setSocket] = useState<WebSocket | null>(null)

    useEffect(() => {
        const ws = new WebSocket(`${WS_BACKEND}?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIxZjhiYzViYy0yMWIyLTQ3ZjYtODBjNS00NWNiNjc5Yjk3ZDIiLCJpYXQiOjE3NjgwNDYxMDR9.1sl4tDmrJmZbVdayNXjXQkowoYRx6-C4NNsgRen6LiY`)

        ws.onopen = (() => {
            setSocket(ws);
            ws.send(JSON.stringify({
                type: "join_room",
                roomId
            }))
        })
    },[])

    if(!socket)
        return <div>Connecting to socket ...</div>

    return (
        <div>
            <Canvas roomId = {roomId} socket={socket} />
        </div>
    )
}