import type { HTMLAttributes, ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  hoverEffect?: boolean;
}

export default function Container({children, className, hoverEffect = false, ...props}: ContainerProps) {
  return (
    <div
      className={twMerge(
        'bg-white rounded-3xl p-6 shadow-sm border border-gray-100 transition-all duration-200',
        hoverEffect && 'hover:shadow-md hover:-translate-y-0.5',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}