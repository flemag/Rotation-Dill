# Rotation 2-2-3 — Calendrier Interactif

Application web mobile-first pour gérer la rotation 2-2-3 décalée avec 4 équipes (A, B, C, D).

## Fonctionnalités

- **Calendrier interactif** avec code couleur par poste (Matin, Après-midi, Nuit, Repos)
- **4 équipes** avec sélection rapide et rotation automatique
- **Gestion des congés** : CP1, CP2, CCT, CHS
- **Case jaune** avec 3 options de payement :
  - Tout payé (double poste)
  - Moitié-moitié (8h CHS + 8h payé)
  - Tout compteur (16h en CHS)
- **Compteurs** : CP1, CP2, CHS, CCT avec suivi acquis/utilisés/solde
- **Réglages ajustables** : cycles, décalages, heures, taux, paramètres case jaune
- **Mode sombre** automatique
- **Stockage local IndexedDB** — fonctionne hors-ligne
- **Optimisé mobile** avec swipe et zones tactiles larges

## Rotation 2-2-3 décalée

Le cycle complet de 36 jours se compose de 4 sous-cycles de 9 jours :

| Cycle | Matin | Après-midi | Nuit | Repos |
|-------|-------|------------|------|-------|
| 1     | 2     | 2          | **3** | 2    |
| 2     | 2     | **3**      | 2    | 2     |
| 3     | **3** | 2          | 2    | 2     |
| 4     | 2     | 2          | 2    | **3** |

Le « 3 » se décale : Nuit → Après-midi → Matin → Repos

## Installation

```bash
# Installer les dépendances
npm install
# ou
bun install

# Lancer en développement
npm run dev
# ou
bun run dev
```

L'application est accessible sur `http://localhost:3000`

## Technologies

- **Next.js 16** avec App Router
- **TypeScript**
- **Tailwind CSS 4** + **shadcn/ui**
- **Zustand** pour le state management
- **IndexedDB** (via `idb`) pour la persistance locale
- **next-themes** pour le mode sombre

## Structure du projet

```
src/
├── app/
│   ├── layout.tsx          # Layout racine avec thème
│   ├── page.tsx            # Page principale avec navigation
│   └── globals.css         # Styles globaux
├── components/
│   ├── calendar/
│   │   ├── calendar-grid.tsx   # Grille du calendrier
│   │   └── legend.tsx          # Légende des couleurs
│   ├── counters/
│   │   └── counters-panel.tsx  # Panneau des compteurs
│   ├── day-edit/
│   │   └── day-edit-sheet.tsx  # Édition d'un jour
│   ├── settings/
│   │   └── settings-panel.tsx  # Panneau des réglages
│   └── ui/                     # Composants shadcn/ui
├── lib/
│   ├── types.ts            # Types TypeScript
│   ├── rotation.ts         # Moteur de rotation
│   ├── indexeddb.ts        # Couche IndexedDB
│   ├── defaults.ts         # Valeurs par défaut
│   └── utils.ts            # Utilitaires
├── store/
│   └── use-store.ts        # Store Zustand
└── hooks/
    ├── use-mobile.ts
    ├── use-mounted.ts
    └── use-toast.ts
```

## Licence

MIT
