import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '',
  ...props 
}) => {
  const baseStyles = "font-bold py-3 px-6 rounded-2xl uppercase tracking-wider btn-3d active:border-b-0 border-b-4 flex items-center justify-center gap-2 transition-colors";
  
  const variants = {
    // Changed primary to Gold
    primary: "bg-brand-gold border-brand-goldDark text-brand-text hover:bg-yellow-400", 
    secondary: "bg-brand-blue border-brand-blueDark text-white hover:bg-blue-400",
    danger: "bg-brand-red border-brand-redDark text-white hover:bg-red-400",
    outline: "bg-white border-2 border-gray-300 text-gray-500 hover:bg-gray-50 border-b-4 active:border-b-2",
    ghost: "bg-transparent border-transparent text-brand-blue hover:bg-blue-50 border-0 active:transform-none active:margin-0",
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};