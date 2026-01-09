"use client";

import { WS_BACKEND } from "@/config";
import { initDraw } from "@/draw";
import { useEffect, useRef, useState } from "react"
import { Canvas } from "./Canvas";

export function RoomCanvas ({roomId}: {roomId: string}) {
    const [socket, setSocket] = useState<WebSocket | null>(null)

    useEffect(() => {
        const ws = new WebSocket (WS_BACKEND)

        ws.onopen = (() => {
            setSocket(ws)
        })
    })

    if(socket) {
        return <div>Connected to socket ...</div>
    }

    if(!socket)
        return <div>Connecting to socket ...</div>

    return (
        <div>
            <Canvas roomId = {roomId} />
        </div>
    )
}