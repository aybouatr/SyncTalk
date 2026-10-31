import type { HTMLAttributes, ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

interface OnlineStatusBadgeProps extends HTMLAttributes<HTMLDivElement> {
    children?: ReactNode;
    childClassName?: string;
}

export default function OnlineStatusBadge({ children, className, childClassName='', ...props }: OnlineStatusBadgeProps) {
    return (
        <div 
            className={twMerge(
                'flex items-center space-x-2 rounded-full px-3 py-1 bg-green-50 border border-green-200 shadow-xs w-fit',
                className
            )}
            {...props}
        >
            <span className="w-2.5 h-2.5 bg-green-600 rounded-full inline-block animate-pulse"></span>
            <span 
            className={twMerge(
                'text-xs font-medium text-green-800 whitespace-nowrap', 
                childClassName)}
        >
                {children || "142 active peers online"}
            </span>
        </div>
    );
}