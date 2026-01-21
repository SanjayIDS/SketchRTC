import { HTTP_BACKEND } from '@/config';
import axios from 'axios'

type Point = {
    x: number;
    y: number;
};

type Shape = {
    type: "rect",
    x: number;
    y: number;
    width: number;
    height: number;
} | {
    type: "circle";
    centerX: number;
    centerY: number;
    radius: number;
} | {
    type: "pencil";
    points: Point[];
}

export async function initDraw(canvas: HTMLCanvasElement, roomId: string, socket: WebSocket) {

    const ctx = canvas.getContext("2d");

    let existingShapes: Shape[] = await getExistingShapes(roomId)

    if (!ctx) {
        return;
    }

    socket.onmessage = (event) => {
        const message = JSON.parse(event.data);

        if (message.type == "chat") {
            const parsedShape = JSON.parse(message.message)
            existingShapes.push(parsedShape.shape)
            clearCanvas(existingShapes, canvas, ctx)
        }
    }

    clearCanvas(existingShapes, canvas, ctx)
    let clicked = false;
    let startX = 0;
    let startY = 0;

    let currentPencilShape: Shape | null = null;

    canvas.addEventListener("mousedown", (e) => {
        clicked = true;
        startX = e.clientX;
        startY = e.clientY;
        
        //@ts-ignore
        const selectedTool = window.selectedTool;
        
        if (selectedTool === "pencil") {
            currentPencilShape = {
                type: "pencil",
                points: [{ x: e.clientX, y: e.clientY }]
            };
            existingShapes.push(currentPencilShape);
        }
    })

    canvas.addEventListener("mouseup", (e) => {
        if (!clicked) return;
        
        clicked = false;
        //@ts-ignore
        const selectedTool = window.selectedTool;
        
        if (selectedTool === "pencil") {
            // Finalize the pencil stroke
            if (currentPencilShape && currentPencilShape.type === "pencil") {
                // Only send if we have more than one point
                if (currentPencilShape.points.length > 1) {
                    socket.send(JSON.stringify({
                        type: "chat",
                        message: JSON.stringify({
                            shape: currentPencilShape
                        }),
                        roomId
                    }));
                } else {
                    // Remove the shape if it's just a single point
                    existingShapes.pop();
                }
            }
            currentPencilShape = null;
            return;
        }
        
        // Handle rectangle and circle shapes
        const width = e.clientX - startX;
        const height = e.clientY - startY;
        let shape: Shape | null = null;

        if (selectedTool === "rect") {
            shape = {
                type: "rect",
                x: startX,
                y: startY,
                width,
                height
            };
        }
        else if (selectedTool === "circle") {
            const radius = Math.max(width, height) / 2;
            shape = {
                type: "circle",
                radius: radius,
                centerX: startX + radius,
                centerY: startY + radius,
            };
        }

        if (shape) {
            existingShapes.push(shape);
            socket.send(JSON.stringify({
                type: "chat",
                message: JSON.stringify({
                    shape
                }),
                roomId
            }));
        }
    })

    canvas.addEventListener("mousemove", (e) => {
        if (clicked) {
            //@ts-ignore
            const selectedTool = window.selectedTool;
            
            if (selectedTool === "pencil" && currentPencilShape && currentPencilShape.type === "pencil") {
                // Add point to current pencil stroke
                currentPencilShape.points.push({ x: e.clientX, y: e.clientY });
                // Redraw everything
                clearCanvas(existingShapes, canvas, ctx);
                return;
            }
            
            // Handle rectangle and circle previews
            const width = e.clientX - startX;
            const height = e.clientY - startY;
            clearCanvas(existingShapes, canvas, ctx);
            ctx.strokeStyle = "white";
            
            if (selectedTool === "rect") {
                ctx.strokeRect(startX, startY, width, height);
            }
            else if (selectedTool === "circle") {
                const radius = Math.max(width, height) / 2;
                const centerX = startX + radius;
                const centerY = startY + radius;
                ctx.beginPath();
                ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
                ctx.stroke();
                ctx.closePath();
            }
        }
    })
}

function clearCanvas(existingShapes: Shape[], canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "white";
    
    existingShapes.forEach((shape) => {
        if (shape.type === "rect") {
            ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
        }
        else if (shape.type === "circle") {
            ctx.beginPath();
            ctx.arc(shape.centerX, shape.centerY, shape.radius, 0, Math.PI * 2);
            ctx.stroke();
            ctx.closePath();
        }
        else if (shape.type === "pencil" && shape.points.length > 1) {
            ctx.beginPath();
            ctx.moveTo(shape.points[0].x, shape.points[0].y);
            
            for (let i = 1; i < shape.points.length; i++) {
                ctx.lineTo(shape.points[i].x, shape.points[i].y);
            }
            
            ctx.stroke();
            ctx.closePath();
        }
    });
}

async function getExistingShapes(roomId: string) {
    const res = await axios.get(`${HTTP_BACKEND}/chats/${roomId}`)
    const messages = res.data.messages;

    const shapes = messages.map((x: { message: string }) => { // This tells TypeScript that each item in `messages` is an OBJECT
        const messageData = JSON.parse(x.message)
        return messageData.shape;
    })
    return shapes;
}