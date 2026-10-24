import { http, HttpResponse } from 'msw';


const PARTNERS = [
      {
        id: 1,
        userName: 'Sofia Larsson',
        is_online : true,
        nationality: 'France',
        pathToProfileImage: '',
        nativeLanguage: 'French',
        targetLanguage: 'German',
        languageLevel: 'B2',
        mutualRating: 4.5,
        preferredTopicsToDiscuss:
          'philosophical ideas, traveling, the future of AI, and so on...',
        interest: 42,
      },
      {
        id: 2,
        userName: 'Hiroshi Tanaka',
        is_online : false,
        nationality: 'Japan',
        pathToProfileImage: '',
        nativeLanguage: 'Japanese',
        targetLanguage: 'English',
        languageLevel: 'C1',
        mutualRating: 4.9,
        preferredTopicsToDiscuss:
          'culinary traditions, anime history, photography techniques, and gaming.',
        interest: ['cooking', 'photography', 'anime', 'video games'],
      },
      {
        id: 3,
        userName: 'Elena Rostova',
        nationality: 'Russia',
        pathToProfileImage: '',
        is_online: true,
        nativeLanguage: 'Russian',
        targetLanguage: 'Spanish',
        languageLevel: 'A2',
        mutualRating: 4.2,
        preferredTopicsToDiscuss:
          'classical literature, local folklore, architecture, and art history.',
        interest: 32,
      },
      {
        id: 4,
        userName: 'Mateo Silva',
        nationality: 'Brazil',
        pathToProfileImage: '',
        is_online : true,
        nativeLanguage: 'Portuguese',
        targetLanguage: 'English',
        languageLevel: 'B1',
        mutualRating: 4.7,
        preferredTopicsToDiscuss:
          'climate change solutions, indie music scenes, surfing spots, and psychology.',
        interest: 16,
      },
      {
        id: 5,
        userName: 'Oualid Khiar',
        nationality: 'Morocco',
        pathToProfileImage: '',
        is_online: true,
        nativeLanguage: 'Arabic',
        targetLanguage: 'French',
        languageLevel: 'C2',
        mutualRating: 5.0,
        preferredTopicsToDiscuss:
          'global economics, cryptocurrency trends, startup culture, and mentoring.',
        interest: 16,
      },
      {
        id: 6,
        userName: 'Lukas Weber',
        nationality: 'Germany',
        pathToProfileImage: '',
        nativeLanguage: 'German',
        is_online : true,
        targetLanguage: 'Italian',
        languageLevel: 'B2',
        mutualRating: 4.6,
        preferredTopicsToDiscuss:
          'Mediterranean cooking, espresso history, cycling routes, and European politics.',
        interest: 42,
      },
      {
        id: 7,
        userName: 'Chloe Dubois',
        nationality: 'France',
        pathToProfileImage: '',
        is_online: true,
        nativeLanguage: 'French',
        targetLanguage: 'Japanese',
        languageLevel: 'A1',
        mutualRating: 4.4,
        preferredTopicsToDiscuss:
          'fashion trends, cinema history, graphic novel design, and cafe culture.',
        interest: 8,
      },
      {
        id: 8,
        userName: 'Ji-Woo Kim',
        nationality: 'South Korea',
        pathToProfileImage: '',
        is_online : true,
        nativeLanguage: 'Korean',
        targetLanguage: 'English',
        languageLevel: 'B2',
        mutualRating: 4.8,
        preferredTopicsToDiscuss:
          'K-pop industry evolution, skin care routines, artificial intelligence ethics, and urban planning.',
        interest: 32,
      },
    ];

export const handlers = [

  http.get('/api/user/profile', () => {
      return HttpResponse.json({
        id: 1,
        joinDate: '2026-01-15T00:00:00Z',
        interest: 42,
        firstName: 'Oualid',
        lastName: 'Khiar',
        dateOfBirth: '2000-05-12T00:00:00Z',
        nativeLanguage: 'French',
        levelTargetLanguage: 'B2',
        targetLanguage: 'Spanish',
        nationality: 'Moroccan',
        phoneNumber: '+212600000000',
        email: 'oualid.khiar@example.com',
        pathToProfileImage: '/logo.png',
        preferredTopicsToDiscuss: 'Technology, Travel, Culture',
        numberofcallsIntiracte: 4,
        numberofhours: 16.4,
      });
  }),

  http.get('/api/notification/online-users', () => {
    return HttpResponse.json({
      onlineUsers : 1024,
    });
  }),

  http.get('/api/partners/count', () => {
    return HttpResponse.json({
      count : 8
    });
  }),

    http.get('/api/recent-partners/partners', ({ request }) => {
      const url = new URL(request.url);
      const countParam = url.searchParams.get('count');
      const pageParam = url.searchParams.get('page');
      const limitParam = url.searchParams.get('limit');
    
      // Preview mode: return a limited number of partners
      if (countParam !== null) {
        const count = Number(countParam);
      
        if (!Number.isInteger(count) || count < 1) {
          return HttpResponse.json(
            { message: 'count must be a positive integer' },
            { status: 400 }
          );
        }
      
        return HttpResponse.json(PARTNERS.slice(0, count));
      }
    
      // Pagination mode: return a specific page
      const page = Number(pageParam ?? 1);
      const limit = Number(limitParam ?? 4);
    
      if (
        !Number.isInteger(page) ||
        page < 1 ||
        !Number.isInteger(limit) ||
        limit < 1
      ) {
        return HttpResponse.json(
          { message: 'page and limit must be positive integers' },
          { status: 400 }
        );
      }

      const start = (page - 1) * limit;
    
      return HttpResponse.json({
        partners: PARTNERS.slice(start, start + limit)
      });
    }),


  http.get('/api/last-ai-feedback', () => {
    return HttpResponse.json({
      transcript: 'Yesterday I goed to the market and buyed some vegetables.hkdjhjhdkjhkj',
      pronunciation: {
        score: 83,
        summary: 'Mostly clear and easy to follow. A few words have stress or vowel issues that could slow down a listener.',
        issues: [
          {
            word: 'vegetables',
            issue: 'Pronounced with four syllables instead of the usual three.',
            feedback: "Try saying it as 'VEJ-tuh-bulz'. Listening to a native speaker and repeating slowly can help.",
            confidence: 0.72,
          },
          {
            word: 'market',
            issue: 'Stress seemed to fall on the second syllable.',
            feedback: "Stress the first syllable: 'MAR-ket'.",
            confidence: 0.6,
          },
        ],
      },
      grammar: {
        score: 55,
        corrected_text: 'Yesterday I went to the market and bought some vegetables.',
        issues: [
          {
            original: 'goed',
            corrected: 'went',
            explanation: "'Go' is irregular. Its past tense is 'went', not 'goed'.",
          },
          {
            original: 'buyed',
            corrected: 'bought',
            explanation: "'Buy' is irregular. Its past tense is 'bought'.",
          },
        ],
      },
      emotion: {
        primary: 'calm',
        confidence: 0.8,
        explanation: 'Steady pace and even tone, with no signs of hesitation or stress.',
      },
      request_id: 'req_8f3a21c7',
      processing: {
        duration_ms: 1840,
        model: 'gemini-2.5-flash',
      },
    });
  }),

    http.get('/api/languages', async () => {
      const languages = [
        {id: 0, language: 'French', flag: '🇫🇷'},
        {id: 1, language: 'Spanish', flag: '🇪🇸'},
        {id: 2, language: 'English', flag: '🇬🇧'},
        {id: 3, language: 'German', flag: '🇩🇪'},
        {id: 4, language: 'Mandarin', flag: '🇨🇳'},
        {id: 5, language: 'Arabic', flag: '🇸🇦'},
        {id: 6, language: 'Japanese', flag: '🇯🇵'},
        {id: 7, language: 'Russian', flag: '🇷🇺'},
        {id: 8, language: 'Portuguese', flag: '🇵🇹'},
        {id: 9, language: 'Italian', flag: '🇮🇹'},
        {id: 10, language: 'Korean', flag: '🇰🇷'},
        {id: 11, language: 'Hindi', flag: '🇮🇳'},
        {id: 12, language: 'Turkish', flag: '🇹🇷'},
        {id: 13, language: 'Thai', flag: '🇹🇭'},
        {id: 14, language: 'Dutch', flag: '🇳🇱'},
        {id: 15, language: 'Swedish', flag: '🇸🇪'},
        {id: 16, language: 'Finnish', flag: '🇫🇮'},
        {id: 17, language: 'Norwegian', flag: '🇳🇴'},
        {id: 18, language: 'Danish', flag: '🇩🇰'},
        {id: 19, language: 'Polish', flag: '🇵🇱'},
        {id: 20, language: 'Greek', flag: '🇬🇷'},
        {id: 21, language: 'Czech', flag: '🇨🇿'},
        {id: 22, language: 'Hungarian', flag: '🇭🇺'},
        {id: 23, language: 'Romanian', flag: '🇷🇴'},
        {id: 24, language: 'Bulgarian', flag: '🇧🇬'},
        {id: 25, language: 'Ukrainian', flag: '🇺🇦'},
        {id: 26, language: 'Hebrew', flag: '🇮🇱'},
        {id: 27, language: 'Vietnamese', flag: '🇻🇳'},
        {id: 28, language: 'Indonesian', flag: '🇮🇩'},
        {id: 29, language: 'Malay', flag: '🇲🇾'},
      ];
      return HttpResponse.json(languages); // Wrapped in an object
    }),
];