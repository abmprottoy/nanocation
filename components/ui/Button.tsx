import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link' | 'subtle';
}

const Button: React.FC<ButtonProps> = ({ children, className, variant = 'default', ...props }) => {
  const baseClasses = "inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";

  const variantClasses = {
    default: "bg-gradient-to-br from-[#F6F930] to-[#FAC748] text-primary-foreground font-semibold shadow-md hover:shadow-lg hover:opacity-95",
    destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 dark:bg-dark-destructive dark:text-dark-destructive-foreground dark:hover:bg-dark-destructive/90",
    outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground dark:border-dark-input dark:bg-dark-background dark:hover:bg-dark-accent dark:hover:text-dark-accent-foreground",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80 dark:bg-dark-secondary dark:text-dark-secondary-foreground dark:hover:bg-dark-secondary/80",
    ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-dark-accent dark:hover:text-dark-accent-foreground",
    link: "text-primary underline-offset-4 hover:underline",
    subtle: "bg-primary/10 text-primary-foreground dark:text-primary hover:bg-primary/20",
  };

  return (
    <button className={`${baseClasses} ${variantClasses[variant]} px-4 py-2 ${className || ''}`} {...props}>
      {children}
    </button>
  );
};

export default Button;