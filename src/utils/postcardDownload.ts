import type { PostcardDTO } from './stretchApi';

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function downloadPostcardPng(postcard: PostcardDTO): Promise<void> {
  const width = 1200;
  const height = 960;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to initialize canvas for postcard download.');
  }

  // Cream postcard cardstock background
  ctx.fillStyle = '#fbf4e4';
  ctx.fillRect(0, 0, width, height);

  // Outer ink border
  ctx.strokeStyle = '#1d2433';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, width - 36, height - 36);

  // Subtle airmail trim along top edge
  const stripeColors = ['#e2552d', '#0f7c8c', '#e8a317', '#2f8f4e'];
  for (let x = 28, idx = 0; x < width - 56; x += 48, idx++) {
    ctx.fillStyle = stripeColors[idx % stripeColors.length];
    ctx.fillRect(x, 28, 30, 10);
  }

  // Load AI-generated scene image (data URL)
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Failed to load postcard illustration.'));
    image.src = postcard.imageDataUrl;
  });

  const frameX = 56;
  const frameY = 58;
  const frameW = width - 112;
  const frameH = 660;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(frameX, frameY, frameW, frameH, 24);
  ctx.clip();

  // Cover-fit image into 4:3 frame
  const scale = Math.max(frameW / img.width, frameH / img.height);
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const drawX = frameX + (frameW - drawW) / 2;
  const drawY = frameY + (frameH - drawH) / 2;
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();

  // Artwork frame outline
  ctx.strokeStyle = '#1d2433';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(frameX, frameY, frameW, frameH, 24);
  ctx.stroke();

  // Top-right postage stamp mark
  ctx.save();
  ctx.translate(width - 140, 128);
  ctx.rotate(-0.08);
  ctx.fillStyle = 'rgba(251, 244, 228, 0.92)';
  ctx.strokeStyle = '#2f8f4e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2f8f4e';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WANDERQUEST MY', 0, -8);
  ctx.fillStyle = '#e2552d';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('STAMPED', 0, 14);
  ctx.restore();

  // Caption area below image
  ctx.fillStyle = '#0f7c8c';
  ctx.font = '800 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(
    `${postcard.destinationName} · ${postcard.destinationState}, Malaysia`,
    60,
    766
  );

  ctx.fillStyle = '#1d2433';
  ctx.font = '700 28px sans-serif';
  const captionLines = wrapLines(ctx, postcard.caption, width - 120).slice(0, 2);
  captionLines.forEach((line, i) => {
    ctx.fillText(line, 60, 814 + i * 38);
  });

  ctx.fillStyle = 'rgba(29, 36, 51, 0.6)';
  ctx.font = '700 18px sans-serif';
  ctx.fillText(
    `Generated on ${new Date(postcard.createdAt).toLocaleDateString()} · WanderQuest MY`,
    60,
    908
  );

  const dataUrl = canvas.toDataURL('image/png');
  const slug = postcard.destinationName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const anchor = document.createElement('a');
  anchor.href = dataUrl;
  anchor.download = `wanderquest-postcard-${slug || 'malaysia'}.png`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}
