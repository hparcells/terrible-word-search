export interface WordSearch {
  wordsearch: string[][];
  word: string;
}

/** The word search shown before the user has generated one. */
export const defaultWordSearch: WordSearch = {
  wordsearch: [
    'YAKAYKYYKKKAYAA',
    'YAYKKKAKYAKYYYK',
    'AAYAAKAAKYAYAYY',
    'YKKAYYKAYAAAAKA',
    'AKYKYAAAAAYKYKA',
    'AAYKKYKKAKKAKKK',
    'YAAAYAAYKKKYYAA',
    'KKYKKYYKKKYAYAK',
    'YKAAKKYKKYAYYAK',
    'AKAYYAAKKYYKAYK',
    'AKAAAAAYKKYKKAY',
    'YKYAKAKKYKKKYKK',
    'YAKAAYKAAKAKAKK',
    'KYAAAKAAAYYKKKK',
    'YYYKKAYAAKKYYAK'
  ].map((row) => row.split('')),
  word: 'KAYAK'
};
