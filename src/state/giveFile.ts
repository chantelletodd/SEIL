/**
 * Hands over a text file: the share sheet on phones and tablets, a download elsewhere.
 * Call it straight from a tap, with the text already prepared, or iPhone Safari refuses.
 */
export async function giveFile(name: string, text: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  // The first character tells older apps this is UTF-8, so é and ’ show properly.
  const file = new File(['\uFEFF', text], name, { type: 'text/plain' });

  const touch = window.matchMedia('(pointer: coarse)').matches;
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'shared';
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return 'cancelled';
      console.warn('Sharing did not work, so downloading instead', error);
    }
  }

  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return 'downloaded';
}
