import { http, HttpResponse } from 'msw';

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

  http.get('/api/recent-partners/stat', () => {
      return HttpResponse.json({
        totalPartners: 28,
        monthlyPartnersGained: 4,
        onlineNowCount: 6,
        favoritePartnersCount: 8,
        mutualRating: 4.9,
        totalCompletedCalls: 48,
      });
    }),

http.get('/api/recent-partners/partners', ({ request }) => {
    // 1. Parse the request URL to get query parameters
    const url = new URL(request.url);
    const countParam = url.searchParams.get('count');

    const PARTNERS = [
      {
        userName: 'Sofia Larsson',
        is_online: false,
        nativeLanguage: 'French',
        targetLanguage: 'German',
        languageLevel: 'B2',
        mutualRating: 4.5,
        preferredTopicsToDiscuss: 'philosophical ideas, traveling, the future of AI, and so on...',
        interest: ['football', 'AI', 'languages learning', 'hiking'],
      },
      {
        userName: 'Hiroshi Tanaka',
        is_online: true,
        nativeLanguage: 'Japanese',
        targetLanguage: 'English',
        languageLevel: 'C1',
        mutualRating: 4.9,
        preferredTopicsToDiscuss: 'culinary traditions, anime history, photography techniques, and gaming.',
        interest: ['cooking', 'photography', 'anime', 'video games'],
      },
      {
        userName: 'Elena Rostova',
        is_online: true,
        nativeLanguage: 'Russian',
        targetLanguage: 'Spanish',
        languageLevel: 'A2',
        mutualRating: 4.2,
        preferredTopicsToDiscuss: 'classical literature, local folklore, architecture, and art history.',
        interest: ['reading', 'museums', 'painting', 'traveling'],
      },
      {
        userName: 'Mateo Silva',
        is_online: false,
        nativeLanguage: 'Portuguese',
        targetLanguage: 'English',
        languageLevel: 'B1',
        mutualRating: 4.7,
        preferredTopicsToDiscuss: 'climate change solutions, indie music scenes, surfing spots, and psychology.',
        interest: ['surfing', 'guitar', 'environment', 'podcasts'],
      },
      {
        userName: 'Oualid Khiar',
        is_online: true,
        nativeLanguage: 'Arabic',
        targetLanguage: 'French',
        languageLevel: 'C2',
        mutualRating: 5.0,
        preferredTopicsToDiscuss: 'global economics, cryptocurrency trends, startup culture, and mentoring.',
        interest: ['business', 'investing', 'networking', 'chess'],
      },
      {
        userName: 'Lukas Weber',
        is_online: false,
        nativeLanguage: 'German',
        targetLanguage: 'Italian',
        languageLevel: 'B2',
        mutualRating: 4.6,
        preferredTopicsToDiscuss: 'Mediterranean cooking, espresso history, cycling routes, and European politics.',
        interest: ['cycling', 'coffee', 'politics', 'baking'],
      },
      {
        userName: 'Chloe Dubois',
        is_online: true,
        nativeLanguage: 'French',
        targetLanguage: 'Japanese',
        languageLevel: 'A1',
        mutualRating: 4.4,
        preferredTopicsToDiscuss: 'fashion trends, cinema history, graphic novel design, and cafe culture.',
        interest: ['fashion', 'movies', 'drawing', 'cafes'],
      },
      {
        userName: 'Ji-Woo Kim',
        is_online: false,
        nativeLanguage: 'Korean',
        targetLanguage: 'English',
        languageLevel: 'B2',
        mutualRating: 4.8,
        preferredTopicsToDiscuss: 'K-pop industry evolution, skin care routines, artificial intelligence ethics, and urban planning.',
        interest: ['skincare', 'music production', 'tech', 'dancing'],
      }
    ];

    // 2. Determine how many items to return (fallback to all if count is missing)
    const count = countParam ? parseInt(countParam, 10) : PARTNERS.length;
    
    // 3. Slice the array based on the requested count
    const slicedPartners = PARTNERS.slice(0, count);

    return HttpResponse.json(slicedPartners);
  }),
];