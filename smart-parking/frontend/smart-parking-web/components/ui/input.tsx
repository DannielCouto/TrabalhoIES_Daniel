"use client";

import React from "react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export function Input({ className = "", ...props }: InputProps) {
  return (
    <input
      {...props}
      className={`
        w-full px-4 py-2 
        border border-slate-300 
        rounded-lg 
        text-slate-900
        placeholder:text-slate-400
        focus:outline-none 
        focus:ring-2 
        focus:ring-blue-500 
        focus:border-blue-500
        transition
        ${className}
      `}
    />
  );
}