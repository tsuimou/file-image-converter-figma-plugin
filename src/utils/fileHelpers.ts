import pdfjs from 'pdfjs-dist@3.11.174';
import { readPsd } from 'ag-psd';

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js`;

export interface ProcessedFile {
  id: string;
  name: string;
  type: 'pdf' | 'psd' | 'image' | 'ai';
  src: string;
  width: number;
  height: number;
  originalFile: File;
  pageNumber?: number; // For PDF
  wasResized?: boolean;
}

export const generateId = () => Math.random().toString(36).substring(2, 9);

export const readFileAsDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const getImageDimensions = (src: string): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.width, height: img.height });
    img.onerror = reject;
    img.src = src;
  });
};

export const resizeImage = async (src: string, maxWidth: number, maxHeight: number): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let { width, height } = img;

      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width *= ratio;
        height *= ratio;
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }
      
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = reject;
    img.src = src;
  });
};

export const processPDF = async (file: File, scale: number = 1): Promise<ProcessedFile[]> => {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
  const results: ProcessedFile[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    if (context) {
      await page.render({ canvasContext: context, viewport }).promise;
      const src = canvas.toDataURL('image/png');
      
      results.push({
        id: generateId(),
        name: `${file.name} - Page ${i}`,
        type: 'pdf',
        src,
        width: viewport.width,
        height: viewport.height,
        originalFile: file,
        pageNumber: i
      });
    }
  }
  
  return results;
};

export const processPSD = async (file: File): Promise<ProcessedFile[]> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    // readPsd returns a Psd object. In browser, if canvas isn't skipped, it should be available.
    // However, ag-psd types might be tricky. We cast to any if needed to access canvas for simplicity in this env.
    const psd = readPsd(arrayBuffer);
    
    if (!psd.canvas) {
      // If canvas is missing (e.g. read options or environment issue), throw.
      throw new Error("PSD parsing did not produce a canvas. Ensure you are in a browser environment.");
    }

    const src = psd.canvas.toDataURL('image/png');
    
    return [{
      id: generateId(),
      name: file.name,
      type: 'psd',
      src,
      width: psd.width,
      height: psd.height,
      originalFile: file
    }];
  } catch (e) {
    console.error("PSD processing failed", e);
    throw new Error("Failed to process PSD file. It may be corrupt or not supported.");
  }
};

export const processImage = async (file: File): Promise<ProcessedFile[]> => {
  const src = await readFileAsDataURL(file);
  const { width, height } = await getImageDimensions(src);
  
  return [{
    id: generateId(),
    name: file.name,
    type: 'image',
    src,
    width,
    height,
    originalFile: file
  }];
};
