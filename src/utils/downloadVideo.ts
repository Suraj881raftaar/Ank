export const MP4_FILENAME = 'love_letter_ankita.mp4';

/**
 * Downloads the MP4 as a Blob so browsers save the file with a proper .mp4 extension
 * even inside embedded preview frames.
 */
export async function downloadMp4Video(
  url: string,
  filename: string = MP4_FILENAME,
  onProgress?: (percent: number) => void
): Promise<void> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch video (${response.status})`);
  }

  const totalHeader = response.headers.get('content-length');
  const totalBytes = totalHeader ? Number(totalHeader) : 0;

  let blob: Blob;
  if (response.body && totalBytes > 0 && onProgress) {
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let received = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        received += value.byteLength;
        onProgress(Math.min(100, Math.round((received / totalBytes) * 100)));
      }
    }

    blob = new Blob(chunks as BlobPart[], { type: 'video/mp4' });
  } else {
    blob = await response.blob();
    if (onProgress) onProgress(100);
  }

  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 5000);
}
