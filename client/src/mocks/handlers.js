import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get('/api/dashboard', () => {
    return HttpResponse.json({
      username: 'Oualid',
      memberStatus: 'Active member',
      languages: {
        learning: 'Spanish (B2)',
        native: 'French (Native)'
      },
      matchTime: '~5 sec',
      availableLanguages: 'Spanish, French, English, German',
      deviceInfo: {
        camera: { status: 'Connected', value: 'FaceTime HD Camera (Built-in)' },
        microphone: { status: 'Working', value: 'Default Microphone (MacBook Pro)' },
        sensitivityDb: '-10 dB',
        activeBars: 6
      },
      highlights: {
        speakingPractice: {
          sessionsDone: 41,
          spokenTime: '16.4h',
          badgeText: '+6 this week'
        },
        recentPartner: {
          name: 'Mostaph Azmir',
          languages: '🇪🇸 Spanish Native • Fluent French',
          time: 'Today 14:20',
          duration: '15 min',
          avatarInitials: 'AM'
        },
        telemetry: {
          latency: '<40ms audio roundtrip latency',
          protocol: 'Direct Secure WebRTC Mesh'
        }
      }
    });
  }),

  http.get('/api/notification/online-users', () => {
    return HttpResponse.json({
        onlineUsers: 1024
    });
  }),
];