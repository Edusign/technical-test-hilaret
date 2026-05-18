# EduTrack API — Test Technique

## Contexte

EduTrack est une API de gestion de présences pour des établissements d'enseignement.
Elle permet de suivre l'assiduité des étudiants aux différentes séances de cours.

**Stack :** Node.js · Express · Knex · SQLite · TypeScript

---

## Setup

```bash
npm install
npm run setup    # exécute les migrations et le seed
npm run dev      # démarre le serveur sur le port 3000
```

Vérifier que l'API répond : `GET http://localhost:3000/health`

---

## Modèle de données

| Table | Description |
|---|---|
| `students` | Étudiants |
| `courses` | Cours (status : 1 = actif, 2 = archivé) |
| `sessions` | Séances d'un cours (une date par séance) |
| `enrollments` | Inscriptions des étudiants à un cours |
| `attendance` | Présence d'un étudiant à une séance (`present` ou `absent`) |

---

## Exercice 1 — Corriger un bug

L'endpoint suivant retourne le taux de présence d'un étudiant pour un cours donné :

```
GET /attendance/student/:studentId/course/:courseId/rate
```

**Problème :** les résultats sont incorrects.

Valeurs attendues avec les données de seed :
- Étudiant 1 (`Alice`) dans le cours 1 (`Maths`) → **80%**
- Étudiant 5 (`Emma`) dans le cours 1 (`Maths`) → **20%**

Trouvez et corrigez le bug dans la fonction `getStudentAttendanceRate` dans `src/routes/attendance.ts`.

---

## Exercice 2 — Implémenter une fonction

Implémentez la fonction `getCourseAbsenteesReport(courseId, minAbsenceRate)` dans `src/routes/attendance.ts`.

**Objectif :** retourner la liste des étudiants inscrits à un cours dont le **taux d'absence** dépasse un seuil donné.

**Paramètres :**
- `courseId` — identifiant du cours
- `minAbsenceRate` — seuil d'absence en pourcentage (0–100)

**Retour attendu :** tableau trié par taux d'absence décroissant.

```json
[
  {
    "studentId": 5,
    "name": "Emma Leroy",
    "email": "emma@example.com",
    "absenceCount": 8,
    "totalSessions": 10,
    "absenceRate": 80
  }
]
```

L'endpoint est accessible via :
```
GET /attendance/course/:courseId/absentees?minAbsenceRate=30
```

---

## Exercice 3 — Critique de code

La fonction `getCourseStats` dans `src/routes/courses.ts` calcule des statistiques agrégées pour un cours. Elle est fonctionnelle et peut être testée via :

```
GET /courses/1/stats
```

**Question :** ce code a été produit par un outil d'IA. Qu'est-ce qui vous pose problème — et pourquoi ? Tout le découpage n'est pas forcément mauvais, c'est à vous de trancher.

Corrigez ce qui vous semble injustifiable.

---

Bon courage !
