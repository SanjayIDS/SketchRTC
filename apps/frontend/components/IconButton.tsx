import type { ReactNode } from "react";

export function IconButton({ icon, onClick, activated }: {
    icon: ReactNode, onClick: () => void, activated: boolean
}) {
    return (
        <div className={`cursor-pointer rounded-full border-2 border-blue-300 p-2 bg-black hover:bg-gray-500 
        ${activated ? "text-red-400" : "text-white"}`}
            onClick={onClick}>
            <div>{icon}</div>
        </div>
    )
}