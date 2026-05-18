# EduTrack API

API REST de gestion de présences pour établissements d'enseignement.

## Domaine métier

### Les entités

**Student** — un apprenant inscrit sur la plateforme. Il peut être inscrit à plusieurs cours simultanément.

**Course** — un cours dispensé par un professeur (ex: "Mathématiques", "Anglais"). Un cours a un statut : `1` = actif, `2` = archivé. On ne peut plus ajouter de séances à un cours archivé.

**Session** — une séance physique d'un cours, à une date donnée. Un cours est composé de plusieurs séances (ex: le cours "Maths" a eu lieu le 2 septembre, le 9 septembre, etc.).

**Enrollment** — l'inscription d'un étudiant à un cours. C'est la table de liaison entre `students` et `courses`. Un étudiant ne peut être inscrit qu'une seule fois au même cours.

**Attendance** — la présence (ou l'absence) d'un étudiant à une séance précise. Valeurs possibles : `present` ou `absent`. Un enregistrement de présence est lié à une `session` et à un `student`.

### Relations

```
Course ──< Session ──< Attendance >── Student
  │                                      │
  └──────────── Enrollment ──────────────┘
```

- Un **Course** contient plusieurs **Sessions**
- Un **Student** peut être inscrit à plusieurs **Courses** via **Enrollment**
- Pour chaque **Session**, on enregistre un **Attendance** par étudiant inscrit au cours

### Exemple concret

> Le cours "Mathématiques" s'est tenu 10 fois en septembre.
> Alice est inscrite à ce cours via une `enrollment`.
> Pour chacune des 10 séances, un enregistrement `attendance` indique si Alice était présente ou absente.
> Son taux de présence est : nombre de `present` / nombre total de séances du cours.

## Stack

- **Runtime** : Node.js 20
- **Framework** : Express 4
- **ORM** : Knex 3 (query builder)
- **Base de données** : SQLite (via `better-sqlite3`)
- **Langage** : TypeScript 5

## Structure du projet

```
src/
├── types/
│   └── index.ts          # Types et interfaces du domaine
├── routes/
│   ├── students.ts       # CRUD étudiants + inscription à un cours
│   ├── courses.ts        # CRUD cours + ajout de séances
│   └── attendance.ts     # Enregistrement des présences + statistiques
├── utils/
│   └── helpers.ts        # Utilitaires
├── db.ts                 # Connexion Knex
├── app.ts                # Configuration Express
└── server.ts             # Point d'entrée

migrations/               # Schéma de la base de données
seeds/                    # Données de test
```

## Installation

```bash
npm install
npm run setup    # crée la base et insère les données de test
npm run dev      # démarre le serveur sur le port 3000
```

## Endpoints

| Méthode | Route | Description |
|---|---|---|
| `GET` | `/students` | Liste tous les étudiants |
| `GET` | `/students/:id` | Détail d'un étudiant avec ses cours |
| `POST` | `/students` | Créer un étudiant |
| `POST` | `/students/:id/enroll` | Inscrire un étudiant à un cours |
| `GET` | `/courses` | Liste tous les cours |
| `GET` | `/courses/:id` | Détail d'un cours avec ses séances et étudiants |
| `POST` | `/courses` | Créer un cours |
| `POST` | `/courses/:id/sessions` | Ajouter une séance à un cours |
| `POST` | `/attendance` | Enregistrer une présence |
| `GET` | `/attendance/student/:studentId/course/:courseId/rate` | Taux de présence d'un étudiant dans un cours |
| `GET` | `/attendance/course/:courseId/absentees?minAbsenceRate=30` | Étudiants dépassant un seuil d'absence |
| `GET` | `/courses/:id/stats` | Statistiques agrégées d'un cours |

## Données de test

Le seed crée :
- 5 étudiants (Alice, Bob, Claire, David, Emma)
- 3 cours (Mathématiques, Anglais, Histoire — ce dernier est archivé)
- 10 séances pour Maths, 5 pour Anglais
- Les présences de chaque étudiant pour chaque séance
