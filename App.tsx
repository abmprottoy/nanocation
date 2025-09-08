import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import FeatureCard from './components/FeatureCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/Card';
import Label from './components/ui/Label';
import Button from './components/ui/Button';
import type { Settings, ImageMimeType } from './types';

// Locally defined Switch component to avoid creating new files
const Switch: React.FC<{ checked: boolean; onCheckedChange: (checked: boolean) => void; id: string; }> = ({ checked, onCheckedChange, id }) => {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={`${
        checked ? 'bg-primary' : 'bg-input dark:bg-dark-input'
      } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2`}
    >
      <span
        aria-hidden="true"
        className={`${
          checked ? 'translate-x-5' : 'translate-x-0'
        } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
      />
    </button>
  );
};

// Settings Card Component
const SettingsCard: React.FC<{ id: string; settings: Settings; setSettings: React.Dispatch<React.SetStateAction<Settings>> }> = ({ id, settings, setSettings }) => {
    
    const handleFormatChange = (format: ImageMimeType) => {
        setSettings(prev => ({ ...prev, imageFormat: format }));
    };

    const handleAutoDownloadChange = (checked: boolean) => {
        setSettings(prev => ({ ...prev, autoDownload: checked }));
    };

    return (
        <Card id={id}>
            <CardHeader>
                <CardTitle>Settings</CardTitle>
                <CardDescription>Fine-tune your experience. Your settings are saved in your browser.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label>Output Image Format</Label>
                    <div className="flex gap-2">
                        <Button variant={settings.imageFormat === 'image/png' ? 'default' : 'outline'} onClick={() => handleFormatChange('image/png')}>PNG</Button>
                        <Button variant={settings.imageFormat === 'image/jpeg' ? 'default' : 'outline'} onClick={() => handleFormatChange('image/jpeg')}>JPEG</Button>
                    </div>
                     <p className="text-sm text-muted-foreground">PNG is best for quality and diagrams. JPEG is best for smaller photo file sizes.</p>
                </div>
                 <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="auto-download">Automatically download creations</Label>
                        <Switch id="auto-download" checked={settings.autoDownload} onCheckedChange={handleAutoDownloadChange} />
                    </div>
                    <p className="text-sm text-muted-foreground">Your browser may ask for permission to download multiple files.</p>
                </div>
            </CardContent>
        </Card>
    );
};


const App: React.FC = () => {
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const savedSettings = localStorage.getItem('nanocation-settings');
      return savedSettings ? JSON.parse(savedSettings) : { imageFormat: 'image/png', autoDownload: true };
    } catch (error) {
      console.error("Could not parse settings from localStorage", error);
      return { imageFormat: 'image/png', autoDownload: true };
    }
  });

  React.useEffect(() => {
    localStorage.setItem('nanocation-settings', JSON.stringify(settings));
  }, [settings]);

  const handleNavItemClick = (id: string) => {
    const element = document.getElementById(id);
    element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="flex h-screen bg-transparent text-foreground dark:text-dark-foreground font-sans">
      <Sidebar onNavItemClick={handleNavItemClick} />
      <div className="flex-1 flex flex-col h-screen">
        <div className="flex-1 overflow-y-auto">
          <div className="container mx-auto px-6 py-8">
            <Header />
            <main className="mt-8 grid gap-8">
               <FeatureCard 
                  id="scientific-figure"
                  title="Science Sketchpad"
                  description="Got a science concept? Let's draw it! Describe what you want to see, and I'll create a clear, textbook-quality diagram. You can even pick a style you like or upload your own!"
                  promptPlaceholder="e.g., A colorful diagram of a plant cell, labeling the nucleus and mitochondria."
                  context="scientific figure"
                  hasStyleImageUpload={true}
                  hasSourceImageUpload={false}
                  settings={settings}
              />
              <FeatureCard 
                  id="explainer-comic"
                  title="Comic Creator"
                  description="Let's turn any lesson into a fun comic strip! Got a photo? You can be the hero of your own story!"
                  promptPlaceholder="e.g., A funny 4-panel comic that explains how volcanoes erupt, starring me!"
                  context="explainer comic"
                  hasStyleImageUpload={false}
                  hasSourceImageUpload={true}
                  settings={settings}
              />
               <FeatureCard 
                  id="historical-time-travel"
                  title="History Time Machine"
                  description="Ready to travel through time? Tell me when and where, add your photo, and see yourself in a different era. You can even pick a spot on the map!"
                  promptPlaceholder="e.g., What I'd look like as a pyramid builder in Ancient Egypt."
                  context="historical time travel"
                  hasStyleImageUpload={false}
                  hasSourceImageUpload={true}
                  settings={settings}
              />
              <FeatureCard 
                  id="career-portrait"
                  title="Future You!"
                  description="Ever wonder what you'd look like as a marine biologist or a space explorer? Upload your photo, pick a job, and let's find out!"
                  promptPlaceholder="e.g., Me, as a brave firefighter saving a cat."
                  context="career portrait"
                  hasStyleImageUpload={false}
                  hasSourceImageUpload={true}
                  settings={settings}
              />
               <FeatureCard 
                  id="invention-studio"
                  title="Invention Studio"
                  description="Curious how things work? Upload a photo of any object, and we'll peek inside or transform it into something new. What will you invent or discover today?"
                  promptPlaceholder="e.g., Show me the gears inside this clock, or turn my backpack into a rocket-powered jetpack!"
                  context="invention"
                  hasStyleImageUpload={false}
                  hasSourceImageUpload={true}
                  settings={settings}
              />
              <SettingsCard id="settings" settings={settings} setSettings={setSettings} />
              <Card id="about">
                <CardHeader>
                    <CardTitle>About Nanocation & How It Works</CardTitle>
                    <CardDescription>A little peek behind the curtain and some tips to get you started.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 text-sm text-muted-foreground dark:text-dark-muted-foreground">
                    <div className="space-y-2">
                        <h4 className="font-semibold text-foreground dark:text-dark-foreground">Built with Magic & Google AI</h4>
                        <p>
                            Nanocation is brought to life using the power of <a href="https://aistudio.google.com/app" target="_blank" rel="noopener noreferrer" className="text-primary underline hover:opacity-80 transition-opacity">Google AI Studio Apps</a>, 
                            the incredible <span className="font-semibold">Gemini 2.5 Flash with image generation (also known as Nano Banana)</span> for image editing and creation, 
                            and is hosted on <span className="font-semibold">Google Cloud</span>. It's a showcase of how cutting-edge AI can make learning visual, interactive, and fun!
                        </p>
                    </div>
                    <div className="space-y-2">
                        <h4 className="font-semibold text-foreground dark:text-dark-foreground">Quick Guide to Creating</h4>
                        <ul className="list-disc list-inside space-y-1">
                            <li>
                                <strong>Your Big Idea:</strong> Start by writing a description of what you want to create in the text box. Be as simple or as detailed as you like!
                            </li>
                            <li>
                                <strong>"Let it cook!":</strong> Feeling stuck? This magic button uses AI to analyze your idea and rewrite it into a much more detailed and creative prompt. It helps the AI understand exactly what to draw, often leading to more amazing results.
                            </li>
                            <li>
                                <strong>Adding Photos:</strong> For many tools, you can upload your own photo to be the star of the creation. In the Science Sketchpad, you can upload an image as a style reference.
                            </li>
                            <li>
                                <strong>Create!:</strong> Once you're ready, hit the "Create!" button and watch your idea turn into an image. If "Automatically download" is on in Settings, your creation will be saved to your device right away.
                            </li>
                        </ul>
                    </div>
                    <div className="pt-4 text-center text-xs text-muted-foreground/80 dark:text-dark-muted-foreground/80">
                        <p>Built with ❤️ for Nano Banana Hackathon</p>
                    </div>
                </CardContent>
            </Card>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;