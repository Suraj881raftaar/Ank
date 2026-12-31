export interface FilmChapter {
  id: string;
  title: string;
  label: string;
  start: number;
  end: number;
  caption: string;
  detail: string;
}

export type ScriptGroup = 'all' | 'indic' | 'latin' | 'other';

export interface LoveLanguage {
  name: string;
  phrase: string;
  script: string;
  group: Exclude<ScriptGroup, 'all'>;
}

export const FILM_DURATION = 22.0;
export const TOTAL_WORDS = 5220;
export const TOTAL_LANGUAGES = 56;

export const FILM_SRC = '/media/love_letter_ankita.mp4?v=2';
export const FILM_POSTER = '/media/ankita-mosaic-poster.jpg?v=2';
export const ORIGINAL_PHOTO_SRC = '/assets/aistudio/ankita_4d5a5fe2.jpg';
export const LIVING_PORTRAIT_SRC = '/assets/aistudio/ankita-video__c4a0b2dc.mp4';

/**
 * Exact timeline milestones matching love_letter_ascii.py (REF_DURATION = 22.0s).
 */
export const FILM_CHAPTERS: FilmChapter[] = [
  {
    id: 'opening',
    title: '01. Opening Text',
    label: 'Opening',
    start: 0.0,
    end: 4.8,
    caption: 'Every word, a different language…',
    detail: 'Pulls back from giant Gujarati, English, and Telugu lettering into the pastel word cloud.',
  },
  {
    id: 'portrait',
    title: '02. The Portrait',
    label: 'Portrait',
    start: 4.8,
    end: 6.0,
    caption: '…till the letter became you.',
    detail: 'All 5,220 words settle into the true colour and tone of Ankita’s photograph.',
  },
  {
    id: 'eyes',
    title: '03. Closer to Her Eyes',
    label: 'Eyes',
    start: 6.0,
    end: 10.8,
    caption: 'Cursor lens · rose glow',
    detail: 'Zooms ~3× onto her eye as the sub-pixel lens magnifies each word and names its language.',
  },
  {
    id: 'lips',
    title: '04. Lips & Warmth',
    label: 'Lips',
    start: 10.8,
    end: 12.8,
    caption: 'Cursor lens · crimson shift',
    detail: 'Glides smoothly downward while the spotlight hue warms from rose into deep coral.',
  },
  {
    id: 'detail',
    title: '05. Nose Pin & Bridge',
    label: 'Detail',
    start: 12.8,
    end: 14.6,
    caption: 'Cursor lens · amber hue',
    detail: 'Hovers across the bridge of her nose and delicate diamond stud with floating glyphs.',
  },
  {
    id: 'hair',
    title: '06. Hair & Bokeh',
    label: 'Hair & Bokeh',
    start: 14.6,
    end: 17.0,
    caption: 'Soft circular defocus',
    detail: 'Drifts across her right eye and hair strands before blooming into a warm bokeh glow.',
  },
  {
    id: 'closing',
    title: '07. Seamless Return',
    label: 'Loop',
    start: 17.0,
    end: 22.0,
    caption: 'Send this to the one you’d write it for',
    detail: 'Pulls back out to reveal the full portrait and dives home into “I love you” to loop.',
  },
];

/**
 * The exact 56 languages rendered into Ankita's MP4 by love_letter_ascii.py.
 * (Japanese, Chinese, and Korean were skipped automatically due to no CJK font file in the container.)
 */
export const LOVE_LANGUAGES: LoveLanguage[] = [
  { name: 'English', phrase: 'I love you', script: 'Latin', group: 'latin' },
  { name: 'Hindi', phrase: 'मुझे तुमसे प्यार है', script: 'Devanagari', group: 'indic' },
  { name: 'Bengali', phrase: 'আমি তোমাকে ভালোবাসি', script: 'Bengali', group: 'indic' },
  { name: 'Gujarati', phrase: 'હું તને પ્રેમ કરું છું', script: 'Gujarati', group: 'indic' },
  { name: 'Telugu', phrase: 'నేను నిన్ను ప్రేమిస్తున్నాను', script: 'Telugu', group: 'indic' },
  { name: 'Tamil', phrase: 'நான் உன்னை காதலிக்கிறேன்', script: 'Tamil', group: 'indic' },
  { name: 'Kannada', phrase: 'ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ', script: 'Kannada', group: 'indic' },
  { name: 'Malayalam', phrase: 'ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു', script: 'Malayalam', group: 'indic' },
  { name: 'Marathi', phrase: 'मी तुझ्यावर प्रेम करतो', script: 'Devanagari', group: 'indic' },
  { name: 'Punjabi', phrase: 'ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ', script: 'Gurmukhi', group: 'indic' },
  { name: 'Odia', phrase: 'ମୁଁ ତୁମକୁ ଭଲ ପାଏ', script: 'Odia', group: 'indic' },
  { name: 'Urdu', phrase: 'میں تم سے پیار کرتا ہوں', script: 'Arabic', group: 'other' },
  { name: 'Nepali', phrase: 'म तिमीलाई माया गर्छु', script: 'Devanagari', group: 'indic' },
  { name: 'Sinhala', phrase: 'මම ඔබට ආදරෙයි', script: 'Sinhala', group: 'indic' },
  { name: 'Arabic', phrase: 'أحبك', script: 'Arabic', group: 'other' },
  { name: 'Persian', phrase: 'دوستت دارم', script: 'Arabic', group: 'other' },
  { name: 'Hebrew', phrase: 'אני אוהב אותך', script: 'Hebrew', group: 'other' },
  { name: 'Thai', phrase: 'ฉันรักเธอ', script: 'Thai', group: 'other' },
  { name: 'Vietnamese', phrase: 'Anh yêu em', script: 'Latin', group: 'latin' },
  { name: 'Indonesian', phrase: 'Aku cinta kamu', script: 'Latin', group: 'latin' },
  { name: 'Filipino', phrase: 'Mahal kita', script: 'Latin', group: 'latin' },
  { name: 'Malay', phrase: 'Saya cintakan awak', script: 'Latin', group: 'latin' },
  { name: 'Swahili', phrase: 'Nakupenda', script: 'Latin', group: 'latin' },
  { name: 'French', phrase: "Je t'aime", script: 'Latin', group: 'latin' },
  { name: 'Spanish', phrase: 'Te quiero', script: 'Latin', group: 'latin' },
  { name: 'Portuguese', phrase: 'Eu te amo', script: 'Latin', group: 'latin' },
  { name: 'Italian', phrase: 'Ti amo', script: 'Latin', group: 'latin' },
  { name: 'German', phrase: 'Ich liebe dich', script: 'Latin', group: 'latin' },
  { name: 'Dutch', phrase: 'Ik hou van jou', script: 'Latin', group: 'latin' },
  { name: 'Swedish', phrase: 'Jag älskar dig', script: 'Latin', group: 'latin' },
  { name: 'Norwegian', phrase: 'Jeg elsker deg', script: 'Latin', group: 'latin' },
  { name: 'Danish', phrase: 'Jeg elsker dig', script: 'Latin', group: 'latin' },
  { name: 'Finnish', phrase: 'Rakastan sinua', script: 'Latin', group: 'latin' },
  { name: 'Polish', phrase: 'Kocham cię', script: 'Latin', group: 'latin' },
  { name: 'Czech', phrase: 'Miluji tě', script: 'Latin', group: 'latin' },
  { name: 'Hungarian', phrase: 'Szeretlek', script: 'Latin', group: 'latin' },
  { name: 'Romanian', phrase: 'Te iubesc', script: 'Latin', group: 'latin' },
  { name: 'Turkish', phrase: 'Seni seviyorum', script: 'Latin', group: 'latin' },
  { name: 'Greek', phrase: "Σ' αγαπώ", script: 'Greek', group: 'other' },
  { name: 'Russian', phrase: 'Я тебя люблю', script: 'Cyrillic', group: 'other' },
  { name: 'Ukrainian', phrase: 'Я тебе кохаю', script: 'Cyrillic', group: 'other' },
  { name: 'Croatian', phrase: 'Volim te', script: 'Latin', group: 'latin' },
  { name: 'Albanian', phrase: 'Të dua', script: 'Latin', group: 'latin' },
  { name: 'Welsh', phrase: "Dwi'n dy garu", script: 'Latin', group: 'latin' },
  { name: 'Irish', phrase: 'Tá grá agam duit', script: 'Latin', group: 'latin' },
  { name: 'Icelandic', phrase: 'Ég elska þig', script: 'Latin', group: 'latin' },
  { name: 'Hawaiian', phrase: 'Aloha au iā ʻoe', script: 'Latin', group: 'latin' },
  { name: 'Armenian', phrase: 'Ես քեզ սիրում եմ', script: 'Armenian', group: 'other' },
  { name: 'Georgian', phrase: 'მიყვარხარ', script: 'Georgian', group: 'other' },
  { name: 'Amharic', phrase: 'እወድሃለሁ', script: 'Ethiopic', group: 'other' },
  { name: 'Basque', phrase: 'Maite zaitut', script: 'Latin', group: 'latin' },
  { name: 'Catalan', phrase: "T'estimo", script: 'Latin', group: 'latin' },
  { name: 'Esperanto', phrase: 'Mi amas vin', script: 'Latin', group: 'latin' },
  { name: 'Latvian', phrase: 'Es tevi mīlu', script: 'Latin', group: 'latin' },
  { name: 'Estonian', phrase: 'Ma armastan sind', script: 'Latin', group: 'latin' },
  { name: 'Maltese', phrase: 'Inħobbok', script: 'Latin', group: 'latin' },
];

export function formatTimecode(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.min(seconds, 5999) : 0;
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getActiveChapter(time: number, chapters: FilmChapter[] = FILM_CHAPTERS): FilmChapter {
  const safe = Number.isFinite(time) && time >= 0 ? time : 0;
  for (const ch of chapters) {
    if (safe >= ch.start && safe < ch.end) {
      return ch;
    }
  }
  return chapters[chapters.length - 1];
}

export function filterLanguages(
  languages: LoveLanguage[],
  group: ScriptGroup,
  query: string
): LoveLanguage[] {
  const normalized = query.trim().toLowerCase();
  return languages.filter((item) => {
    const groupMatch = group === 'all' || item.group === group;
    if (!groupMatch) return false;
    if (!normalized) return true;
    return (
      item.name.toLowerCase().includes(normalized) ||
      item.phrase.toLowerCase().includes(normalized) ||
      item.script.toLowerCase().includes(normalized)
    );
  });
}

export type ProposalAnswer = 'yes' | 'in_person';

export interface SavedProposalState {
  answer: ProposalAnswer;
  note: string;
  respondedAt: string;
}

export const PROPOSAL_STORAGE_KEY = 'for-ankita-proposal-response-v1';
export const FAVORITES_STORAGE_KEY = 'for-ankita-favorite-languages-v1';
