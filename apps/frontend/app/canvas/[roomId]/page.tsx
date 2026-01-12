
import { RoomCanvas } from "@/components/RoomCanvas"

export default async function CanvasPage({params}: { //The extra {} exists because Next.js passes an object, not a single value.
    params: {
        roomId: string
    }
}) {
    const roomId = (await params).roomId;
    console.log(roomId)

    return <RoomCanvas roomId={roomId} />
}

//This function receives one argument. That argument is an object. That object has a property called params. params itself is an object that contains a string called roomId.