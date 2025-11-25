import { Surah, SurahDetails } from '../types';

const BASE_URL = 'https://api.alquran.cloud/v1';

// Mapping of where each Juz starts: [Surah Number, Ayah Number]
// Note: Arrays are 0-indexed, but Surah/Ayah numbers are 1-indexed in API generally.
// Here we store exact Surah Number and Ayah Number for the start of the Juz.
export const JUZ_STARTS: { [key: number]: { surah: number, ayah: number } } = {
  1: { surah: 1, ayah: 1 },
  2: { surah: 2, ayah: 142 },
  3: { surah: 2, ayah: 253 },
  4: { surah: 3, ayah: 93 },
  5: { surah: 4, ayah: 24 },
  6: { surah: 4, ayah: 148 },
  7: { surah: 5, ayah: 82 },
  8: { surah: 6, ayah: 111 },
  9: { surah: 7, ayah: 88 },
  10: { surah: 8, ayah: 41 },
  11: { surah: 9, ayah: 93 },
  12: { surah: 11, ayah: 6 },
  13: { surah: 12, ayah: 53 },
  14: { surah: 15, ayah: 1 },
  15: { surah: 17, ayah: 1 },
  16: { surah: 18, ayah: 75 },
  17: { surah: 21, ayah: 1 },
  18: { surah: 23, ayah: 1 },
  19: { surah: 25, ayah: 21 },
  20: { surah: 27, ayah: 56 },
  21: { surah: 29, ayah: 46 },
  22: { surah: 33, ayah: 31 },
  23: { surah: 36, ayah: 28 },
  24: { surah: 39, ayah: 32 },
  25: { surah: 41, ayah: 47 },
  26: { surah: 46, ayah: 1 },
  27: { surah: 51, ayah: 31 },
  28: { surah: 58, ayah: 1 },
  29: { surah: 67, ayah: 1 },
  30: { surah: 78, ayah: 1 },
};

export const fetchSurahList = async (): Promise<Surah[]> => {
  try {
    const response = await fetch(`${BASE_URL}/surah`);
    const data = await response.json();
    if (data.code === 200) {
      return data.data;
    }
    throw new Error('Failed to fetch surah list');
  } catch (error) {
    console.error('Error fetching surahs:', error);
    return [];
  }
};

export const fetchSurahDetails = async (number: number): Promise<SurahDetails | null> => {
  try {
    // Fetching the Arabic text (Edition: quran-uthmani)
    const response = await fetch(`${BASE_URL}/surah/${number}/quran-uthmani`);
    const data = await response.json();
    if (data.code === 200) {
      return data.data;
    }
    throw new Error('Failed to fetch surah details');
  } catch (error) {
    console.error(`Error fetching surah ${number}:`, error);
    return null;
  }
};

export const getAyahLocationFromPage = async (pageNumber: number): Promise<{ surah: number, ayah: number } | null> => {
  try {
    // Fetch the page data to see which Surah/Ayah is first
    const response = await fetch(`${BASE_URL}/page/${pageNumber}/quran-uthmani`);
    const data = await response.json();
    
    if (data.code === 200 && data.data.ayahs && data.data.ayahs.length > 0) {
      const firstAyah = data.data.ayahs[0];
      return {
        surah: firstAyah.surah.number,
        ayah: firstAyah.numberInSurah
      };
    }
    return null;
  } catch (error) {
    console.error(`Error fetching page ${pageNumber}:`, error);
    return null;
  }
};