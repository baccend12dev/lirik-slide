export const maxImageBytes = 10 * 1024 * 1024;
export const maxImagePixels = 20_000_000;

export async function validateImageBlob(blob: Blob): Promise<void> {
  if (!blob.size || blob.size > maxImageBytes) throw new Error('Ukuran gambar maksimal 10 MB.');
  const header = new Uint8Array(await blob.slice(0, 8).arrayBuffer());
  const png = blob.type === 'image/png' && [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => header[index] === byte);
  const jpeg = blob.type === 'image/jpeg' && header[0] === 255 && header[1] === 216 && header[2] === 255;
  if (!png && !jpeg) throw new Error('Pilih gambar PNG atau JPEG yang valid.');

  // Read dimensions before decoding to reject decompression bombs.
  const data = new DataView(await (png ? blob.slice(0, 24) : blob).arrayBuffer());
  const dimensions = png
    ? data.byteLength >= 24 && data.getUint32(12) === 0x49484452
      ? [data.getUint32(16), data.getUint32(20)] : null
    : jpegDimensions(data);
  if (!dimensions?.[0] || !dimensions[1]) throw new Error('Dimensi gambar tidak valid.');
  if (dimensions[0] * dimensions[1] > maxImagePixels) throw new Error('Resolusi gambar maksimal 20 megapiksel.');
}

function jpegDimensions(data: DataView): [number, number] | null {
  let offset = 2;
  while (offset + 3 < data.byteLength && data.getUint8(offset) === 0xff) {
    const marker = data.getUint8(offset + 1);
    if (marker === 0xff) { offset++; continue; }
    if (marker === 0xd9 || marker === 0xda) break;
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { offset += 2; continue; }
    const length = data.getUint16(offset + 2);
    if (length < 2 || offset + 2 + length > data.byteLength) break;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker) && length >= 8) {
      return [data.getUint16(offset + 7), data.getUint16(offset + 5)];
    }
    offset += 2 + length;
  }
  return null;
}
