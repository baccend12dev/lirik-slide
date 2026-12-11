import type { ImageAsset } from '../../domain/types';
import { maxImagePixels, validateImageBlob } from '../../domain/validation';
import { backgroundId } from '../../storage/db';

export type PreviewAsset = ImageAsset & { url: string };

export async function loadBackground(blob: Blob, id = backgroundId): Promise<PreviewAsset> {
  await validateImageBlob(blob);
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(blob);
  } catch {
    throw new Error('Gambar tidak dapat dibuka. Pilih PNG atau JPEG lain.');
  }
  const { width, height } = bitmap;
  bitmap.close();
  if (width * height > maxImagePixels) throw new Error('Resolusi gambar maksimal 20 megapiksel.');
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gambar tidak dapat dibaca.'));
    reader.readAsDataURL(blob);
  });
  return { id, data, width, height, url: URL.createObjectURL(blob) };
}
