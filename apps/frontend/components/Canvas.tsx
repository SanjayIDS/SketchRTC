"use Client";

import { initDraw } from "@/draw"
import { useEffect, useRef } from "react"
import { IconButton } from "./IconButton";
import { Circle, PencilIcon, RectangleHorizontal } from "lucide-react";

export function Canvas({ roomId, socket }:
    {
        socket: WebSocket,
        roomId: string
    }) {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {

        if (canvasRef.current) {
            initDraw(canvasRef.current, roomId, socket)
        }
    }, [canvasRef])

    return (
        <div style={{
            height: "100vh",
            overflow: "hidden"
        }}>
            <canvas ref={canvasRef} width={window.innerWidth} height={window.innerHeight}></canvas>
            <TopBar />
        </div>
    )

    function TopBar () {
        return (
            <div style={{
                position: "fixed",
                top: 10,
                left: 10
            }}>
                <div className="flex gap-2">
                    <IconButton icon= {<PencilIcon />} onClick={() => {}}></IconButton>
                    <IconButton icon= {<RectangleHorizontal />} onClick={() => {}}></IconButton>
                    <IconButton icon= {<Circle />} onClick={() => {}}></IconButton>
                </div>
            </div>
        )
    }
}