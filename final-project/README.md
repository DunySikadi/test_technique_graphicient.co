# Team Knowledge Base — MVP

## Lancement

```bash
# Backend — port 8000
cd backend
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver

# Frontend — port 5173 (autre terminal)
cd frontend-starter
cp .env.example .env
npm install
npm run dev
```

Ouvrir http://localhost:5173

## Stack

- **Back** : Django 4.2 + DRF + SQLite
  - Unicité titre/workspace : `UniqueConstraint(workspace, title)` au niveau DB → `IntegrityError` capturé → 409 (safe sous concurrence)
  - Scoping : middleware extrait `X-User-Id`, chaque vue vérifie `workspace.has_member()` — 403 strict avant tout accès aux données
  - Logging structuré : logger `workspaces` sur stdout, événements clés uniquement, pas de payload ni de secrets
- **Front** : starter fourni + Axios + Zustand
  - Zustand : userId courant + workspace sélectionné (state global minimal)
  - Axios interceptor injecte `X-User-Id` sur toutes les requêtes automatiquement
  - Recherche débouncée 300 ms, feedback loading/erreur partout

## Ce qui n'a pas été fait

- Tests unitaires et d'intégration
- Pagination côté front (le back pagine correctement, le front affiche les 20 premiers résultats)
- Styling poussé (CSS inline fonctionnel)

## Usage IA

Utilisé Claude pour générer la structure et le boilerplate. La logique métier (scoping 403 vs 404, concurrence, logging) a été écrite et vérifiée manuellement.
