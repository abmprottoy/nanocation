
export interface EditedImageResult {
  image: string | null;
  text: string | null;
}

export interface ImageFileState {
    file: File;
    previewUrl: string;
    base64: string;
    mimeType: string;
}

export type PromptContext = 'scientific figure' | 'explainer comic' | 'career portrait' | 'historical time travel' | 'invention';

export interface HistoricalPromptAnalysis {
  isCoherent: boolean;
  suggestion: string | null;
  enhancedPrompt: string;
}

export type ImageMimeType = 'image/png' | 'image/jpeg';

export interface Settings {
  imageFormat: ImageMimeType;
  autoDownload: boolean;
}
