import React from 'react';

export const Input = React.forwardRef(({ className = '', icon: Icon, ...props }, ref) => {
  if (Icon) {
    return (
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#a3a3a3] transition-colors peer-focus:text-blue-500" />
        <input
          className={`flex h-10 w-100 rounded-md border border-[#262626] bg-[#0a0a0a] px-3 py-2 text-sm text-white ring-offset-[#000000] file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[#a3a3a3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 glass-input-with-icon ${className}`}
          ref={ref}
          {...props}
        />
      </div>
    );
  }

  return (
    <input
      className={`flex h-10 w-full rounded-md border border-[#262626] bg-[#0a0a0a] px-3 py-2 text-sm text-white ring-offset-[#000000] file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[#a3a3a3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      ref={ref}
      {...props}
    />
  );
});

Input.displayName = "Input";
