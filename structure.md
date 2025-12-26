frontend/
 ├── app/
 │    ├── (public)/
 │    │     ├── explore/
 │    │     │     └── page.tsx
 │    │     ├── match/
 │    │     │     └── page.tsx
 │    │     ├── chat/
 │    │     │     └── page.tsx
 │    │     ├── deen/
 │    │     │     └── page.tsx
 │    │     └── profile/
 │    │           └── page.tsx
 │    │
 │    ├── (auth)/
 │    │     ├── login/
 │    │     │     └── page.tsx
 │    │     └── register/
 │    │           └── page.tsx
 │    │
 │    ├── admin/
 │    │     ├── users/
 │    │     │     └── page.tsx
 │    │     ├── reports/
 │    │     │     └── page.tsx
 │    │     └── dashboard/
 │    │           └── page.tsx
 │    │
 │    ├── layout.tsx
 │    └── page.tsx  (landing)
 │
 ├── components/
 │    ├── ui/                (buttons, inputs, modals… shadcn)
 │    ├── layout/            (navbar, bottom nav, headers)
 │    ├── profile/           (profile card, image uploader)
 │    ├── explore/           (swipe card, filters)
 │    ├── chat/              (chat list, chat bubble)
 │    └── common/            (avatar, icons, loaders)
 │
 ├── hooks/
 │    ├── useAuth.ts
 │    ├── useUserProfile.ts
 │    └── usePaginatedFetch.ts
 │
 ├── lib/
 │    ├── api.ts             (axios instance)
 │    ├── endpoints.ts       (all backend URLs)
 │    ├── validators.ts
 │    └── helpers.ts
 │
 ├── services/
 │    ├── auth.service.ts
 │    ├── profile.service.ts
 │    ├── gallery.service.ts
 │    ├── match.service.ts
 │    └── chat.service.ts
 │
 ├── store/                  (Zustand or Redux)
 │    ├── user.store.ts
 │    ├── match.store.ts
 │    └── chat.store.ts
 │
 ├── styles/
 │    └── globals.css
 │
 ├── types/
 │    ├── user.ts
 │    ├── profile.ts
 │    ├── gallery.ts
 │    ├── chat.ts
 │    ├── match.ts
 │    └── index.ts
 │
 └── assets/
      ├── images/
      ├── icons/
      └── svg/
