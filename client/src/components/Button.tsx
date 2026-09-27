import React from 'react';
import { twMerge } from 'tailwind-merge'; // 1. Import twMerge

export default function Button({
  children,
  variant = 'primary', // primary, secondary, outline, danger
  size = 'md',         // sm, md, lg
  isLoading = false,
  onClick,
  className = '',
  ...props
}) {
  // Base styles applied to all buttons
  const baseStyles = "font-medium rounded-xl transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100";

  // Variant styles
  const variants = {
    primary: "bg-white text-blue-600 hover:bg-blue-50 shadow-md",
    secondary: "bg-blue-700/50 hover:bg-blue-700/80 text-white border border-white/20 backdrop-blur-sm",
    outline: "border-2 border-blue-600 text-blue-600 hover:bg-blue-50",
    danger: "bg-rose-600 hover:bg-rose-500 text-white shadow-md"
  };

  // Size styles
  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-5 py-2.5 text-sm",
    lg: "px-7 py-3.5 text-base"
  };

  // 2. Use twMerge to combine and intelligently resolve styling conflicts
  const buttonStyles = twMerge(baseStyles, variants[variant], sizes[size], className);

  return (
    <button
      onClick={onClick}
      disabled={isLoading || props.disabled}
      className={buttonStyles}
      {...props}
    >
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : null}
      {children}
    </button>
  );
}
