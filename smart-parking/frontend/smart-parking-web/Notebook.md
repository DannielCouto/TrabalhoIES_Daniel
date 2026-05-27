# Frontend

frontend/
└── smart-parking-web/
    ├── app/
    │   ├── dashboard/
    │   │   ├── park/
    │   │   │   └── page.tsx
    │   │   └── layout.tsx
    │   ├── login/
    │   │   └── page.tsx
    │   ├── favicon.ico
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx
    ├── components/
    │   ├── layout/
    │   │   └── Sidebar.tsx
    │   ├── park/
    │   └── ui/
    │       ├── button.tsx
    │       └── input.tsx
    ├── contexts/
    │   └── AuthContext.tsx
    ├── hooks/
    │   └── useParking.ts
    ├── services/
    │   ├── api.ts 
    │   └── websocket.ts 
    └── types/
        └── index.ts 
    ├── node_modules/
    ├── public/
    ├── services/
    │   └── websocket.ts
    ├── types/
    ├── .gitignore
    ├── AGENTS.md
    ├── CLAUDE.md
    ├── eslint.config.mjs
    ├── next-env.d.ts
    ├── next.config.ts
    ├── package.json
    ├── postcss.config.mjs
    ├── README.md
    ├── tsconfig.json
    └── .gitignore (root)

bash: npm run dev
Browser: http://localhost:3000

Available URLs:
- Login: http://localhost:3000/login
- Dashboard: http://localhost:3000/dashboard
- Park (real time): http://localhost:3000/dashboard/park