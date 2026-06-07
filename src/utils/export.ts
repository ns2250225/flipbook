import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import JSZip from 'jszip';
import { Config } from '../store';

// Helper for A4 size in points (72 dpi)
const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;

// Helper to convert mm to points
const mmToPt = (mm: number) => mm * 2.83465;

export async function generatePDF(frames: string[], config: Config, onProgress?: (p: number) => void): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  
  // Parse dimensions
  let frameWidth = 105;
  let frameHeight = 148;
  
  if (config.pageSize === 'mini') {
    frameWidth = 50;
    frameHeight = 80;
  } else if (config.pageSize === 'pocket') {
    frameWidth = 70;
    frameHeight = 100;
  } else if (config.pageSize === 'custom') {
    frameWidth = config.customSize.width;
    frameHeight = config.customSize.height;
  }
  
  const wPt = mmToPt(frameWidth);
  const hPt = mmToPt(frameHeight);
  
  // Calculate margin to center the single image on the A4 page
  const marginX = (A4_WIDTH - wPt) / 2;
  const marginY = (A4_HEIGHT - hPt) / 2;

  for (let i = 0; i < frames.length; i++) {
    const currentPage = pdfDoc.addPage([A4_WIDTH, A4_HEIGHT]);
    
    const x = marginX;
    const y = marginY;
    
    // Embed image
    // webp is not supported directly by pdf-lib, we need png or jpg.
    // wait, we saved as webp! pdf-lib supports PNG and JPEG.
    // Let's convert webp dataurl to jpeg dataurl using canvas.
    const jpegDataUrl = await convertToJpeg(frames[i]);
    const imageBytes = Uint8Array.from(atob(jpegDataUrl.split(',')[1]), c => c.charCodeAt(0));
    const image = await pdfDoc.embedJpg(imageBytes);
    
    // Calculate aspect ratio preserving dimensions
    const imgAspect = image.width / image.height;
    const boxAspect = wPt / hPt;
    
    let drawW = wPt;
    let drawH = hPt;
    let drawX = x;
    let drawY = y;
    
    // Original proportional scaling (fit inside the box)
    if (imgAspect > boxAspect) {
      // Image is wider than box
      drawH = wPt / imgAspect;
      drawY = y + (hPt - drawH) / 2; // Center vertically
    } else {
      // Image is taller than box
      drawW = hPt * imgAspect;
      drawX = x + (wPt - drawW) / 2; // Center horizontally
    }
    
    currentPage.drawImage(image, {
      x: drawX,
      y: drawY,
      width: drawW,
      height: drawH,
    });
    
    // Draw crop marks and page number based on the actual image bounds
    currentPage.drawRectangle({
      x: drawX, 
      y: drawY, 
      width: drawW, 
      height: drawH,
      borderColor: rgb(0.8, 0.8, 0.8),
      borderWidth: 1,
    });
    
    currentPage.drawText((i + 1).toString(), {
      x: drawX + drawW - 20,
      y: drawY + 10,
      size: 10,
      font,
      color: rgb(0, 0, 0),
    });
    
    if (onProgress) onProgress((i + 1) / frames.length);
  }
  
  return await pdfDoc.save();
}

function convertToJpeg(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/jpeg', 0.9));
    };
    img.src = dataUrl;
  });
}

export async function generateZip(frames: string[]): Promise<Blob> {
  const zip = new JSZip();
  for (let i = 0; i < frames.length; i++) {
    const data = frames[i].split(',')[1];
    zip.file(`frame_${String(i + 1).padStart(3, '0')}.webp`, data, { base64: true });
  }
  return await zip.generateAsync({ type: 'blob' });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
