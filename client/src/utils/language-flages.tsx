const LanguageFlags = {
    English: '🇬🇧',
    Spanish: '🇪🇸',
    French: '🇫🇷',
    German: '🇩🇪',
    Arabic: '🇸🇦',
    Chinese: '🇨🇳',
    Japanese: '🇯🇵',
    Korean: '🇰🇷',
    Portuguese: '🇵🇹',
    Italian: '🇮🇹',
    Russian: '🇷🇺',
    Dutch: '🇳🇱',
    Turkish: '🇹🇷',
    Hindi: '🇮🇳',
    Bengali: '🇧🇩',
    Urdu: '🇵🇰',
    Indonesian: '🇮🇩',
    Vietnamese: '🇻🇳',
    Polish: '🇵🇱',
    Greek: '🇬🇷',
};

type Language = keyof typeof LanguageFlags

export const getLanguageFlags = (language : string | null) => LanguageFlags[language as Language] ?? '🌐';