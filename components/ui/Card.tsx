import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ children, className, ...props }) => (
    <div className={`rounded-lg border border-border bg-card text-card-foreground shadow-sm transition-shadow hover:shadow-md dark:bg-dark-card dark:text-dark-card-foreground dark:border-dark-border ${className || ''}`} {...props}>
        {children}
    </div>
);

const CardHeader: React.FC<CardProps> = ({ children, className, ...props }) => (
    <div className={`flex flex-col space-y-1.5 p-6 ${className || ''}`} {...props}>
        {children}
    </div>
);

const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ children, className, ...props }) => (
    <h3 className={`text-lg font-semibold leading-none tracking-tight dark:text-dark-foreground ${className || ''}`} {...props}>
        {children}
    </h3>
);

const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({ children, className, ...props }) => (
    <p className={`text-sm text-muted-foreground dark:text-dark-muted-foreground ${className || ''}`} {...props}>
        {children}
    </p>
);

const CardContent: React.FC<CardProps> = ({ children, className, ...props }) => (
    <div className={`p-6 pt-0 ${className || ''}`} {...props}>
        {children}
    </div>
);

const CardFooter: React.FC<CardProps> = ({ children, className, ...props }) => (
    <div className={`flex items-center p-6 pt-0 ${className || ''}`} {...props}>
        {children}
    </div>
);

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };