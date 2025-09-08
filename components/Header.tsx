import React from 'react';
import ThemeToggle from './ThemeToggle';

const Header: React.FC = () => {
  return (
    <header className="flex justify-between items-center">
      <h1 className="text-4xl font-bold tracking-tight text-foreground dark:text-dark-foreground">
        What amazing things will you <span className="inline-block bg-gradient-to-br from-[#F6F930] to-[#FAC748] text-primary-foreground px-3 py-1 rounded-md -rotate-1 shadow-sm">create</span> today?
      </h1>
      <ThemeToggle />
    </header>
  );
};

export default Header;