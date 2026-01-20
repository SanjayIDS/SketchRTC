import type { ReactNode } from "react";

export function IconButton ({icon, onClick}: {
    icon: ReactNode, onClick: () => void
}) {
    return (
        <div className="cursor-pointer rounded-full border p-2 bg-black hover:bg-gray-800" onClick={onClick}>
            {icon}
        </div>
    )
}