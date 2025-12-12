export interface ProcessedImage {
  original: string;
  result: string | null;
  mimeType: string;
}

export enum AppMode {
  UPLOAD = 'UPLOAD',
  PREVIEW = 'PREVIEW',
  PROCESSING = 'PROCESSING',
  RESULT = 'RESULT',
  ERROR = 'ERROR'
}

export enum EditMode {
  REMOVE_BG = 'REMOVE_BG',
  REPLACE_BG = 'REPLACE_BG'
}