import type { ReactNode } from "react";

import { twMerge } from "tailwind-merge";

type ButtonProps = {
    children: ReactNode;
    className?: string;
};

function Button({ children, className = "" }: ButtonProps) {
    return (
        <button
            className={twMerge(
                "h-10 px-6 rounded-full bg-blue-500 text-white",
                className
            )}
        >
            {children}
        </button>
    );
}
export default Button;