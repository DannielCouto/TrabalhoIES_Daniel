"use client";

import React from "react";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({ className = "", ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={`
        w-full 
        bg-blue-600 
        text-white 
        py-2 
        rounded-lg 
        font-medium
        hover:bg-blue-700 
        active:scale-[0.98]
        transition
        ${className}
      `}
    />
  );
}