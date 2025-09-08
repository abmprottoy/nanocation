import React from 'react';
import { HomeIcon, FlaskConical, BookOpenText, Briefcase, SettingsIcon, SparklesIcon, ClockIcon, LightbulbIcon, InfoIcon } from './Icons';

const NavItem = ({ icon, label, active = false, onClick }: { icon: React.ReactNode; label: string; active?: boolean; onClick?: () => void; }) => (
  <button
    onClick={onClick}
    className={`flex items-center w-full px-4 py-2.5 text-sm font-medium rounded-md transition-colors text-left ${
      active
        ? 'bg-primary/10 text-primary-foreground dark:text-primary font-semibold'
        : 'text-muted-foreground/80 hover:bg-accent hover:text-accent-foreground dark:text-dark-muted-foreground/80 dark:hover:bg-dark-accent dark:hover:text-dark-accent-foreground'
    }`}
  >
    {icon}
    <span className="ml-3">{label}</span>
  </button>
);

interface SidebarProps {
  onNavItemClick: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onNavItemClick }) => {
  return (
    <aside className="w-64 bg-card border-r border-border flex-col hidden sm:flex dark:bg-dark-background dark:border-dark-border">
      <div className="p-4 border-b border-border flex items-center gap-3 dark:border-dark-border">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><g fill="#fee187"><path d="M400 362c-65 18-134 9-193-25-51-29-96-73-111-129-16-56 7-83 8-85a283 283 0 0 0 383 180l4 13c-27 21-57 37-91 46zM14 62l68-19 20 73-68 18z"/></g><path fill="#ffc61b" d="m511 338-10-39a14 14 0 0 0-8-9 14 14 0 0 0-12-1 270 270 0 0 1-43 15h-2l-6 2h-2l-7 1-1 1-8 1h-2a275 275 0 0 1-16 2h-20a232 232 0 0 1-7 0h-8l-6-1h-5l-5-1h-1a271 271 0 0 1-221-179v-1l-1-4-1-2-1-4-2-6v-1L96 40a14 14 0 0 0-18-10L11 48A14 14 0 0 0 1 66l19 72a14 14 0 0 0 18 10l43-12c-5 16-9 41 1 76 15 54 56 103 118 138a269 269 0 0 0 281-9 238 238 0 0 1-323 81A241 241 0 0 1 39 241a14 14 0 0 0-29 4 270 270 0 0 0 500 104c2-4 3-8 1-11zM32 72l40-11 12 44-40 11-12-44zm364 276a242 242 0 0 1-182-23c-55-31-92-74-104-121-4-15-6-27-5-37l1 3 1 1a293 293 0 0 0 83 104l2 1 7 6 3 2 4 3 3 2 4 2 1 1 4 3h1c42 27 92 42 143 45h5a295 295 0 0 0 7 0h3a312 312 0 0 0 41-3h3l4-1 4-1h4l1-1c-12 6-25 10-38 14z"/></svg>
        <h1 className="text-xl font-bold text-foreground dark:text-dark-foreground">Nanocation</h1>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-2">
        <NavItem 
          icon={<HomeIcon className="h-5 w-5" />} 
          label="Home" 
          active 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        />
        <p className="px-4 pt-4 pb-2 text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider">Tools</p>
        <NavItem icon={<FlaskConical className="h-5 w-5" />} label="Science Sketchpad" onClick={() => onNavItemClick('scientific-figure')} />
        <NavItem icon={<BookOpenText className="h-5 w-5" />} label="Comic Creator" onClick={() => onNavItemClick('explainer-comic')} />
        <NavItem icon={<ClockIcon className="h-5 w-5" />} label="Time Machine" onClick={() => onNavItemClick('historical-time-travel')} />
        <NavItem icon={<Briefcase className="h-5 w-5" />} label="Future You!" onClick={() => onNavItemClick('career-portrait')} />
        <NavItem icon={<LightbulbIcon className="h-5 w-5" />} label="Invention Studio" onClick={() => onNavItemClick('invention-studio')} />
      </nav>

      <div className="mt-auto p-4 border-t border-border dark:border-dark-border">
          <div className="p-4 rounded-lg bg-gradient-to-br from-[#FDF4D9] to-[#F9E9EC] text-center dark:from-yellow-900/50 dark:to-pink-900/50">
              <SparklesIcon className="mx-auto h-6 w-6 text-primary mb-2" />
              <p className="text-sm font-semibold text-foreground mb-2 dark:text-dark-foreground">Your Ultimate Educator Toolkit</p>
              <div className="text-xs text-muted-foreground dark:text-dark-muted-foreground space-y-1">
                <p>Visualize any concept.</p>
                <p>Ignite student curiosity.</p>
                <p>Create unforgettable lessons.</p>
              </div>
          </div>
        <div className="mt-4 space-y-1">
          <NavItem icon={<SettingsIcon className="h-5 w-5" />} label="Settings" onClick={() => onNavItemClick('settings')} />
          <NavItem icon={<InfoIcon className="h-5 w-5" />} label="About & Help" onClick={() => onNavItemClick('about')} />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;