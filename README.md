# Branch and Bound — Projet 2
**Module** : Recherche Opérationnelle · Optimisation en Nombres Entiers  
**Binôme** : Amara Azeddine & Tamazirt Walid  
**Université** : UMMTO · M1 ISI
---
## Description
Une application web développée en React/TypeScript permettant de résoudre des problèmes de **programmation linéaire en nombres entiers** à l'aide de la méthode de **Branch and Bound (Séparation et Évaluation)**.
### Ce que fait l'application :
- Saisie de la fonction objectif et des contraintes
- Résolution de la **relaxation continue** via le Simplexe (moteur interne)
- Génération automatique de **l'arbre de séparation et d'évaluation**
- Affichage de chaque **nœud** avec son statut :
  - 🔵 **Fractionnaire** → branching sur la variable non entière
  - 🟢 **Solution entière** → mise à jour de la borne inférieure (BI)
  - ⚫ **Élagué** → la borne est pire que BI (pruning)
  - 🔴 **Optimum global** → solution entière optimale prouvée
- Visualisation graphique avec la **grille discrète Z²** (les points entiers)
- Affichage du **tableau Simplexe** pour chaque nœud au clic
### Les 3 conditions d'élagage implémentées (cours §1) :
1. Sous-problème irréalisable
2. Solution entière trouvée (mise à jour BI)
3. Borne du nœud ≤ BI (élagage par borne)
---
## Structure du code
```
src/
├── lib/
│   ├── simplex.ts          ← Moteur Simplexe (relaxation continue)
│   └── branchAndBound.ts   ← Algorithme Branch & Bound principal
├── components/
│   ├── Solver.tsx          ← Interface utilisateur + arbre de décision
│   ├── Plot.tsx            ← Graphique + grille discrète Z²
│   └── TableauView.tsx     ← Affichage des tableaux Simplexe
└── App.tsx                 ← Page principale (cours + rappels)
```
---
## Lancer le projet en local
```bash
# Installer les dépendances
npm install
# Lancer le serveur de développement
npm run dev
# Construire pour la production
npm run build
```
---
## Exemples inclus (du cours)
| Exemple | Problème | Z* optimal |
|---------|----------|------------|
| Cours §1.4 | max 5x₁ + 4x₂ | Z* = 13 pour (x₁=3, x₂=2) |
| Cours §1.2 | max 3x₁ + 2x₂ | Z* = 6 pour (x₁=2, x₂=0) |
| Exemple P1 & P2 | max 3x₁ + 5x₂ | Variables entières ∈ Z⁺ |
---
## Technologies utilisées
- React 19
- TypeScript
- Vite
- Tailwind CSS v4
---
## Référence du cours
> Leslous, UMMTO M1 ISI — *Chapitre 1 : Optimisation en nombres entiers*  
> Land, A.H. & Doig, A.G. (1960) — *An automatic method of solving discrete programming problems*  
> Gomory, R.E. (1958) — *Outline of an algorithm for integer solutions to linear programs*

