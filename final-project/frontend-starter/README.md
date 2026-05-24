# Frontend starter

Vite + React (min.18) + TypeScript minimal. Le reste est à toi, c'est volontaire.

## Ce qui est fourni

* Vite 5 + React (min.18) + TypeScript (mode strict)
* Un Hello World `App.tsx` que tu remplaceras
* `.env.example` avec `VITE_API_URL`
* Rien d'autre.

## Ce que tu décides

| Sujet | Indication |
|---|---|
| State manager | - |
| Data fetching | - |
| Routing | - |
| Styling | - |
| JS vs TS | TS par défaut. |

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Puis ouvre http://localhost:5173/.

## Ce qu'il faut construire

Voir le README candidat racine pour la spec complète. En résumé :

* Layout 2 colonnes : sidebar workspaces, panneau notes
* Panneau notes : liste paginée avec recherche, create / edit / delete
* Pas d'auth dans le test. Envoie `X-User-Id: <id>` en header à chaque requête. Prends n'importe quel id et switche-le dans ton code pour tester le scoping multi-tenant.

Contrat d'API dans `../API_CONTRACT.md`.
