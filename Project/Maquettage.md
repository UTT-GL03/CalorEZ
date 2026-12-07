## Maquettage et architecture des pages

L'application CalorEZ est organisée autour de plusieurs pages accessibles à partir d'URLs dédiées. Cette organisation permet de séparer les fonctionnalités principales de l'application tout en facilitant la navigation entre le suivi alimentaire, les recettes, la progression personnelle et les mécanismes de gamification.

### 1. Architecture des routes

| Route                         | Page                      | Fonctionnalités principales                                                                                                                                 |
| ----------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                           | Accueil                   | Vue d'ensemble de la journée, résumé des calories consommées, progression vers les objectifs nutritionnels et accès rapide aux fonctionnalités principales. |
| `/recipe`                     | Liste des recettes        | Consultation des recettes disponibles, recherche, filtres par type de plat ou ingrédients, et accès aux fiches détaillées.                                  |
| `/recipe/{recipe_name}-token` | Fiche recette d'un plat   | Présentation d'une recette, de ses ingrédients, des quantités, des étapes de préparation, des valeurs nutritionnelles et de son empreinte carbone estimée.  |
| `/profile`                    | Profil de l'utilisateur   | Consultation et modification des informations personnelles, des objectifs, des préférences alimentaires et de la progression globale.                       |
| `/macro`                      | Suivi des macronutriments | Visualisation des apports en protéines, glucides et lipides, comparaison avec les objectifs quotidiens et suivi de leur évolution.                          |
| `/quest`                      | Quêtes du joueur          | Consultation des quêtes journalières et hebdomadaires, suivi de leur progression et récupération des récompenses obtenues.                                  |
| `/shop`                       | Boutique                  | Utilisation des récompenses accumulées pour acheter des éléments virtuels ou des avantages destinés à personnaliser l'expérience utilisateur.               |

La route `/recipe/{recipe_name}-token` représente une route dynamique : le nom de la recette et son identifiant permettent d'accéder à une fiche spécifique. Le suffixe `token` peut servir à différencier des recettes portant des noms similaires.


Cette organisation vise à rendre l'application lisible et à limiter le nombre d'étapes nécessaires pour accéder aux fonctionnalités principales. Le maquettage devra également prendre en compte l'accessibilité, la lisibilité des informations nutritionnelles et la simplicité de navigation sur ordinateur comme sur mobile.

### 2. Description des principales interfaces

**Accueil (`/`)**

L'accueil constitue le point d'entrée principal de CalorEZ. Il présente les informations essentielles de la journée : calories consommées, calories restantes par rapport à l'objectif, répartition des apports nutritionnels et progression des quêtes en cours. Des raccourcis permettent d'accéder rapidement à la liste des recettes, au suivi des macronutriments et aux quêtes.

**Liste des recettes (`/recipe`)**

Cette page regroupe les recettes proposées par l'application. L'utilisateur peut rechercher une recette et filtrer les résultats selon différents critères, tels que le type de repas, les ingrédients disponibles ou les objectifs nutritionnels. Les recettes peuvent également afficher des indicateurs environnementaux, notamment une estimation de leur empreinte carbone.

**Fiche recette (`/recipe/{recipe_name}-token`)**

Chaque recette dispose d'une page détaillée présentant les ingrédients, les quantités nécessaires, le temps de préparation, les étapes de réalisation et les informations nutritionnelles. Une estimation de l'impact environnemental peut compléter ces informations afin d'aider l'utilisateur à comparer différentes options alimentaires.
**Profil (`/profile`)**

Le profil centralise les informations propres à l'utilisateur : données personnelles utiles au suivi, objectifs nutritionnels, préférences alimentaires et progression. Il permet de personnaliser l'expérience en fonction des besoins de chacun.

**Macronutriments (`/macro`)**

Cette interface détaille les apports en protéines, glucides et lipides. Des graphiques ou indicateurs de progression permettent de comparer les quantités consommées aux objectifs définis. L'objectif est de compléter le suivi calorique par une meilleure compréhension de l'équilibre alimentaire.

**Quêtes (`/quest`)**

La page des quêtes présente les objectifs journaliers et hebdomadaires proposés à l'utilisateur. Chaque quête possède une description, une condition de réalisation, un indicateur de progression et une récompense associée. Une fois une quête terminée, l'utilisateur peut récupérer la récompense correspondante.

