# Simple Todo

Simple Todo est une application de tâches mobile-first avec Next.js, TypeScript, Tailwind CSS, Supabase Auth, Supabase Database, Realtime et une configuration PWA installable.

## Fonctionnalités

- Connexion par email via Supabase magic link.
- Tâches privées par utilisateur avec Row Level Security.
- Ajouter, modifier, supprimer, terminer, marquer important.
- Vues `Aujourd'hui`, `Plus tard`, `Important`, `Terminé`.
- Ajout rapide avec détection de `demain` et `important`.
- Synchronisation automatique entre appareils via Supabase Realtime.
- Manifest PWA, service worker léger et icônes temporaires.
- Interface responsive avec mode clair/sombre.

## Installation

```bash
npm install
cp .env.example .env.local
npm run dev
```

Ouvre ensuite [http://localhost:3000](http://localhost:3000).

## Configuration Supabase

1. Crée un projet sur [Supabase](https://supabase.com).
2. Dans `Authentication > Providers`, garde le provider Email activé.
3. Dans `SQL Editor`, exécute le fichier [supabase/schema.sql](./supabase/schema.sql).
4. Dans `Project Settings > API`, récupère l'URL du projet et la clé `anon public`.
5. Ajoute ces variables dans `.env.local` :

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Pour que les liens email reviennent vers l'app, ajoute tes URLs dans `Authentication > URL Configuration` :

- Site URL local : `http://localhost:3000`
- Site URL production : `https://ton-domaine.vercel.app`
- Redirect URLs : `http://localhost:3000/**` et `https://ton-domaine.vercel.app/**`

## Structure de la table

La table `tasks` contient :

- `id uuid primary key`
- `user_id uuid` lié à `auth.users`
- `title text`
- `notes text nullable`
- `status text` avec `today`, `later`, `done`
- `important boolean`
- `due_date date nullable`
- `created_at timestamp`
- `updated_at timestamp`

Les policies RLS du fichier SQL garantissent que chaque utilisateur ne peut lire, créer, modifier et supprimer que ses propres tâches.

## Scripts

```bash
npm run dev        # serveur local
npm run build      # build production
npm run start      # lancer le build
npm run typecheck  # vérification TypeScript
npm run lint       # lint Next.js
```

## Déploiement sur Vercel

1. Pousse le projet sur GitHub.
2. Importe le repository dans [Vercel](https://vercel.com).
3. Ajoute `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` dans les variables d'environnement Vercel.
4. Déploie.
5. Ajoute l'URL Vercel dans la configuration d'auth Supabase comme indiqué plus haut.

## Installation mobile

Sur iPhone, ouvre l'app dans Safari, touche le bouton de partage, puis `Sur l'écran d'accueil`.

Sur Android, ouvre l'app dans Chrome, puis utilise `Installer l'application` ou `Ajouter à l'écran d'accueil`.

La PWA utilise `public/manifest.json`, `public/sw.js` et les icônes dans `public/`.
