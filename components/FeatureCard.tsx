import React, { useState, useCallback, useRef } from 'react';
import { EditedImageResult, ImageFileState, PromptContext, Settings, ImageMimeType } from '../types';
import { enhancePrompt, factCheckAndEnhanceHistoricalPrompt, processImageWithGemini, preprocessInventionPrompt } from '../services/geminiService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import Button from './ui/Button';
import Label from './ui/Label';
import Textarea from './ui/Textarea';
import { SparklesIcon, Spinner, UploadIcon, Wand2, DownloadIcon } from './Icons';

interface FeatureCardProps {
  id: string;
  title: string;
  description: string;
  promptPlaceholder: string;
  context: PromptContext;
  hasStyleImageUpload: boolean;
  hasSourceImageUpload: boolean;
  settings: Settings;
}

interface PresetStyle {
    name: string;
    url: string;
}

const presetStyles: PresetStyle[] = [
    { name: 'Line Art', url: 'https://i.ibb.co.com/bMXb1kk0/Lineart.jpg' },
    { name: 'Infographic', url: 'https://i.ibb.co.com/sJdgqQ13/Infographic.jpg' },
    { name: 'Photorealistic', url: 'https://i.ibb.co.com/JWgZRkRY/Photorealistic.jpg' },
    { name: 'Textbook 2D', url: 'https://i.ibb.co.com/TDj5jjq4/Textbook-2-D.jpg' },
    { name: 'Textbook 3D', url: 'https://i.ibb.co.com/XkDy4hVs/Textbook-3-D.jpg' }
];


const FeatureCard: React.FC<FeatureCardProps> = ({
  id,
  title,
  description,
  promptPlaceholder,
  context,
  hasStyleImageUpload,
  hasSourceImageUpload,
  settings,
}) => {
  const [prompt, setPrompt] = useState('');
  const [location, setLocation] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<PresetStyle | null>(null);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [sourceImage, setSourceImage] = useState<ImageFileState | null>(null);
  const [styleImage, setStyleImage] = useState<ImageFileState | null>(null);
  const [editedResult, setEditedResult] = useState<EditedImageResult | null>(null);

  const sourceFileInputRef = useRef<HTMLInputElement>(null);
  const styleFileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback(
    (
      event: React.ChangeEvent<HTMLInputElement>,
      setImageState: React.Dispatch<React.SetStateAction<ImageFileState | null>>,
      isStyleUpload: boolean = false
    ) => {
      if (isStyleUpload) {
        setSelectedPreset(null);
      }
      const file = event.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result as string;
          const base64Data = base64String.split(',')[1];
          setImageState({
            file: file,
            previewUrl: URL.createObjectURL(file),
            base64: base64Data,
            mimeType: file.type,
          });
        };
        reader.readAsDataURL(file);
        event.target.value = '';
      }
    },
    []
  );

  const triggerFileSelect = (ref: React.RefObject<HTMLInputElement>) => {
    ref.current?.click();
  };

  const handlePresetSelect = (preset: PresetStyle) => {
    if (selectedPreset?.name === preset.name) {
        setSelectedPreset(null);
    } else {
        setSelectedPreset(preset);
        setStyleImage(null);
        if (styleFileInputRef.current) {
            styleFileInputRef.current.value = '';
        }
    }
  };

  const downloadImage = useCallback((base64DataUrl: string, targetFormat: ImageMimeType) => {
    const link = document.createElement('a');
    const fileName = `nanocation-creation-${Date.now()}.${targetFormat.split('/')[1]}`;
    link.download = fileName;

    const img = new Image();
    img.onload = () => {
        const currentMimeType = base64DataUrl.substring(5, base64DataUrl.indexOf(';'));
        
        if (currentMimeType === targetFormat) {
            link.href = base64DataUrl;
            link.click();
            return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            if (targetFormat === 'image/jpeg') {
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
            ctx.drawImage(img, 0, 0);
            const convertedDataUrl = canvas.toDataURL(targetFormat, 0.95);
            link.href = convertedDataUrl;
            link.click();
        } else {
            console.error("Could not get canvas context for image conversion. Downloading original format.");
            link.href = base64DataUrl;
            link.click();
        }
    };
    img.onerror = () => {
        setError("Could not load image for download.");
    };
    img.src = base64DataUrl;
  }, []);

  const handleEnhancePrompt = async () => {
    if (!prompt.trim()) return;
    setIsEnhancing(true);
    setError(null);
    setSuggestion(null);
    try {
        if (context === 'historical time travel') {
            const promptWithLocation = location ? `${prompt.trim()} at this location: ${location.trim()}` : prompt.trim();
            const analysis = await factCheckAndEnhanceHistoricalPrompt(promptWithLocation);
            if (!analysis.isCoherent && analysis.suggestion) {
                setSuggestion(analysis.suggestion);
            }
            setPrompt(analysis.enhancedPrompt);
        } else {
            let promptForEnhancement = prompt.trim();
            if (context === 'explainer comic' && sourceImage) {
                promptForEnhancement += " Use the person/people in the provided image as the main characters for this comic.";
            }
            const styleName = selectedPreset?.name || null;
            const finalPrompt = styleName ? `${promptForEnhancement} in the style of ${styleName}` : promptForEnhancement;
            const enhanced = await enhancePrompt(finalPrompt, context);
            setPrompt(enhanced);
        }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setEditedResult(null);

    try {
      let basePrompt = prompt.trim();

      if (context === 'invention' && sourceImage) {
        basePrompt = await preprocessInventionPrompt(basePrompt);
      }
      
      if (context === 'explainer comic' && sourceImage && !/character|person|people from the image/i.test(basePrompt)) {
           basePrompt += " Use the person/people in the provided image as the main characters for this comic.";
      }
      
      let styleImageForApi = styleImage;

      if (!styleImageForApi && selectedPreset) {
        try {
          const response = await fetch(selectedPreset.url);
          if (!response.ok) throw new Error(`Failed to fetch style image: ${response.statusText}`);
          const blob = await response.blob();
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
          
          styleImageForApi = {
            file: new File([blob], `${selectedPreset.name.toLowerCase().replace(/\s/g, '-')}.jpg`, { type: blob.type }),
            previewUrl: selectedPreset.url,
            base64: base64,
            mimeType: blob.type,
          };
        } catch (fetchError) {
          setError(fetchError instanceof Error ? `Error: ${fetchError.message}` : 'Could not load the selected style image.');
          setIsLoading(false);
          return;
        }
      }

      let finalPrompt = basePrompt;

      if (styleImageForApi) {
        finalPrompt += " Use the second image provided as a style reference to influence the artistic style of the output."
      }

      const result = await processImageWithGemini(finalPrompt, sourceImage, styleImageForApi);

      setEditedResult(result);

      if (settings.autoDownload && result.image) {
        downloadImage(result.image, settings.imageFormat);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred during generation.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderImageUpload = (
    isSource: boolean,
    imageState: ImageFileState | null,
    fileInputRef: React.RefObject<HTMLInputElement>
  ) => (
    <div className="grid w-full items-center gap-1.5">
      <Label>{isSource ? 'Add Your Photo' : '...or Upload Your Own Style'}</Label>
      <div
        className="w-full h-32 border-2 border-dashed border-border dark:border-dark-border rounded-lg flex items-center justify-center text-muted-foreground dark:text-dark-muted-foreground cursor-pointer hover:bg-accent dark:hover:bg-dark-accent transition-colors"
        onClick={() => triggerFileSelect(fileInputRef)}
      >
        {imageState ? (
          <img src={imageState.previewUrl} alt="Preview" className="h-full w-full object-contain p-1" />
        ) : (
          <div className="text-center">
            <UploadIcon className="mx-auto h-8 w-8" />
            <p className="text-sm mt-1">{isSource ? "Add your photo here!" : "Upload a style image"}</p>
          </div>
        )}
      </div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => handleFileChange(e, isSource ? setSourceImage : setStyleImage, !isSource)}
        className="hidden"
        accept="image/*"
      />
    </div>
  );
  
  const isGenerationDisabled = () => {
    if (isLoading || isEnhancing) return true;
    if (!prompt.trim()) return true;

    // 'scientific figure' is a text-to-image task and doesn't need a source image.
    if (context === 'scientific figure') {
      return false;
    }

    // All other contexts are image editing tasks and require a source image.
    if (!sourceImage) return true;

    return false;
  };

  const isEnhanceDisabled = () => {
    return isLoading || isEnhancing || !prompt.trim();
  }

  return (
    <Card id={id}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column: Inputs */}
          <div className="flex flex-col gap-4">
            <div className="grid w-full gap-1.5">
              <Label htmlFor={`prompt-${context}`}>Your Big Idea</Label>
              <Textarea
                id={`prompt-${context}`}
                placeholder={promptPlaceholder}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={context === 'historical time travel' ? 3 : 4}
              />
            </div>

            {context === 'historical time travel' && (
                 <div className="grid w-full gap-1.5">
                    <Label htmlFor={`location-${context}`}>Where are we going? (Optional)</Label>
                     <input
                        id={`location-${context}`}
                        type="text"
                        placeholder="e.g., Giza, Egypt"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-dark-input dark:border-dark-border dark:text-dark-foreground dark:placeholder:text-dark-muted-foreground"
                    />
                </div>
            )}

            {suggestion && (
                <div className="p-3 bg-accent dark:bg-dark-accent/50 rounded-md text-sm text-accent-foreground dark:text-dark-accent-foreground">
                    <p><span className="font-semibold">Friendly Suggestion:</span> {suggestion}</p>
                </div>
            )}

            {id === 'scientific-figure' && (
              <div className="grid w-full gap-1.5">
                <Label>Pick a Style (Optional)</Label>
                <div className="flex flex-wrap gap-3">
                  {presetStyles.map((style) => (
                     <button
                        key={style.name}
                        onClick={() => handlePresetSelect(style)}
                        className={`flex flex-col items-center justify-start text-center gap-2 p-2 rounded-lg border-2 w-28 h-32 transition-all duration-200 ${selectedPreset?.name === style.name ? 'border-primary ring-2 ring-primary/50 bg-accent dark:bg-dark-accent' : 'border-border dark:border-dark-border hover:border-primary/50'}`}
                        title={style.name}
                    >
                        <img
                            src={style.url}
                            alt={style.name}
                            className="h-20 w-full object-cover rounded-md flex-shrink-0"
                            crossOrigin="anonymous"
                        />
                        <span className="text-sm font-medium leading-tight">{style.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {hasSourceImageUpload && renderImageUpload(true, sourceImage, sourceFileInputRef)}
            {hasStyleImageUpload && renderImageUpload(false, styleImage, styleFileInputRef)}
            
            <div className="flex gap-2">
              <Button onClick={handleEnhancePrompt} disabled={isEnhanceDisabled()} variant="subtle" className="w-full">
                {isEnhancing ? <Spinner className="mr-2 h-4 w-4" /> : <Wand2 className="mr-2 h-4 w-4" />}
                {isEnhancing ? 'Cooking...' : 'Let it cook!'}
              </Button>
              <Button onClick={handleGenerate} disabled={isGenerationDisabled()} className="w-full">
                {isLoading ? <Spinner className="mr-2 h-4 w-4" /> : <SparklesIcon className="mr-2 h-4 w-4" />}
                {isLoading ? 'Creating...' : 'Create!'}
              </Button>
            </div>
            {error && <p className="text-sm text-destructive dark:text-red-500">{error}</p>}
          </div>

          {/* Right Column: Output */}
          <div className="relative flex items-center justify-center bg-muted/50 dark:bg-dark-muted/20 rounded-lg p-4 min-h-[200px]">
            {isLoading && (
              <div className="text-center text-muted-foreground dark:text-dark-muted-foreground">
                <Spinner className="h-10 w-10 mx-auto" />
                <p className="mt-2 text-sm">Abracadabra! Your creation is appearing...</p>
              </div>
            )}
            {!isLoading && editedResult?.image && (
              <>
                <img src={editedResult.image} alt="Generated result" className="rounded-md max-w-full max-h-full object-contain" />
                <Button
                    onClick={() => downloadImage(editedResult.image!, settings.imageFormat)}
                    className="absolute bottom-4 right-4 shadow-lg"
                    aria-label="Download image"
                >
                    <DownloadIcon className="mr-2 h-4 w-4" />
                    Download
                </Button>
              </>
            )}
            {!isLoading && !editedResult && (
              <p className="text-center text-muted-foreground dark:text-dark-muted-foreground">Your masterpiece will appear here. What will you create first?</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FeatureCard;