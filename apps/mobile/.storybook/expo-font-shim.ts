export function isLoaded(_fontFamily: string): boolean {
  return true;
}

export function isLoading(_fontFamily: string): boolean {
  return false;
}

export function getLoadedFonts(): string[] {
  return [];
}

export async function loadAsync(
  fontFamilyOrMap: string | Record<string, string | { uri?: string }>
): Promise<void> {
  if (typeof document === 'undefined' || typeof FontFace === 'undefined') return;
  if (typeof fontFamilyOrMap === 'object' && fontFamilyOrMap !== null) {
    await Promise.all(
      Object.entries(fontFamilyOrMap).map(async ([family, source]) => {
        const uri = typeof source === 'string' ? source : source?.uri;
        if (!uri) return;
        try {
          const face = new FontFace(family, `url(${uri})`);
          const loaded = await face.load();
          document.fonts.add(loaded);
        } catch {
          // Ignore font load errors in Storybook preview
        }
      })
    );
  }
}

export function useFonts(): [boolean, Error | null] {
  return [true, null];
}

export default {
  isLoaded,
  isLoading,
  getLoadedFonts,
  loadAsync,
  useFonts,
};
