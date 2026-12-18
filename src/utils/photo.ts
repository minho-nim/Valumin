export type Crop = {zoom:number; x:number; y:number};
export const center = {zoom:1, x:50, y:50};

export async function openPhoto(file: File) {
  if (file.size > 16 * 1024 * 1024 || !/^image\/(jpeg|png|webp)$/i.test(file.type)) {
    throw new Error('16MB 이하의 JPG, PNG, WebP 사진을 선택해 주세요.');
  }
  return createImageBitmap(file);
}

export function drawCrop(source: ImageBitmap, canvas: HTMLCanvasElement, crop: Crop) {
  const edge = Math.min(source.width, source.height) / crop.zoom;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fffefa';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, (source.width-edge)*crop.x/100, (source.height-edge)*crop.y/100,
    edge, edge, 0, 0, canvas.width, canvas.height);
}

export function productPhoto(source: ImageBitmap, crop = center) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = Math.min(256, source.width, source.height);
  drawCrop(source, canvas, crop);
  for (const quality of [0.84, 0.68, 0.48]) {
    const photo = canvas.toDataURL('image/jpeg', quality);
    if (photo.length <= 48000) return photo;
  }
  throw new Error('사진을 더 작게 잘라 다시 선택해 주세요.');
}
