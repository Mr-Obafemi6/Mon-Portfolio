/**
 * Bibliothèque « Mon apprentissage ».
 *
 * Chaque livre est écrit au fil de l'eau, chapitre après chapitre, à partir de
 * ce que j'apprends en construisant de vrais projets. Le contenu utilise des
 * blocs simples (texte, sous-titre, liste, code, note) pour rester lisible
 * sans dépendance externe.
 *
 * Pour ajouter un livre : copier un objet dans `docs`, lui donner un `slug`
 * unique, puis remplir ses chapitres. La page liste et la page de lecture se
 * mettent à jour automatiquement.
 */

export const docCategories = [
  { id: 'all', label: 'Tous les livres' },
  { id: 'conteneurs', label: 'Conteneurs' },
  { id: 'versionnage', label: 'Versionnage' },
  { id: 'backend', label: 'Backend' },
  { id: 'donnees', label: 'Données' },
  { id: 'frontend', label: 'Frontend' },
]

const rawDocs = [
  {
    slug: 'docker-de-zero-au-deploiement',
    title: 'Docker, de zéro au déploiement',
    subtitle: "Comment j'ai appris Docker en construisant de vrais projets",
    category: 'conteneurs',
    icon: 'docker',
    level: 'Débutant → Intermédiaire',
    status: 'published',
    updated: 'Décembre 2026',
    summary:
      "Mes notes de terrain pour comprendre les images, les conteneurs, les volumes et Docker Compose, sans jargon inutile et avec les erreurs que j'ai réellement rencontrées.",
    chapters: [
      {
        id: 'pourquoi',
        title: "Pourquoi Docker change la façon de travailler",
        minutes: 3,
        blocks: [
          {
            type: 'text',
            text: "Avant Docker, installer un projet voulait dire suivre une liste d'instructions : PHP à cette version, MySQL à telle autre, Apache configuré d'une certaine façon. Sur ma machine ça fonctionnait ; sur une autre, une erreur différente apparaissait. Je passais plus de temps à réparer des environnements qu'à écrire du code.",
          },
          {
            type: 'text',
            text: "Docker répond à ce problème : il emballe une application avec ses dépendances dans un conteneur. Ce conteneur démarre de la même manière sur mon ordinateur, sur celui d'un camarade ou sur un serveur.",
          },
          {
            type: 'list',
            items: [
              'Un environnement identique du développement à la mise en ligne.',
              'Des services isolés : la base de données ne vient pas polluer le reste du système.',
              'Une installation reproductible, résumée en quelques commandes.',
            ],
          },
          {
            type: 'note',
            text: "Docker ne remplace pas le serveur : il garantit que ce qui tourne chez toi tourne aussi ailleurs.",
          },
        ],
      },
      {
        id: 'vocabulaire',
        title: 'Image, conteneur, volume : le vocabulaire',
        minutes: 4,
        blocks: [
          {
            type: 'text',
            text: "Trois mots reviennent sans arrêt : image, conteneur et volume. Les confondre, c'est chercher pendant une heure une erreur qui n'existe pas.",
          },
          {
            type: 'list',
            items: [
              "Image : le modèle figé, avec le code et les dépendances. On la construit une fois, on la réutilise.",
              "Conteneur : une instance en cours d'exécution de cette image.",
              'Volume : un espace de stockage géré par Docker, qui survit à la suppression du conteneur.',
              "Dockerfile : la recette qui décrit comment construire l'image.",
            ],
          },
          {
            type: 'text',
            text: "L'image est le plan, le conteneur est la maison construite à partir de ce plan. Détruire la maison ne détruit pas le plan : c'est pour cela qu'on peut relancer un conteneur sans tout reconstruire.",
          },
          {
            type: 'code',
            lang: 'bash',
            code: `# Démarrer un conteneur PHP/Apache sur le port 8080
docker run --name mon-site -p 8080:80 -d php:8.2-apache

# Voir ce qui tourne
docker ps`,
          },
          {
            type: 'text',
            text: "L'option -p 8080:80 relie le port 8080 de ma machine au port 80 du conteneur. Le reste du temps, je préfère écrire ces commandes dans un fichier Compose, pour ne pas les retenir par cœur.",
          },
        ],
      },
      {
        id: 'premier-dockerfile',
        title: 'Un premier Dockerfile utile',
        minutes: 5,
        blocks: [
          {
            type: 'text',
            text: "Un Dockerfile se lit de haut en bas. Chaque instruction crée une couche, et Docker met ces couches en cache : l'ordre des lignes a donc un vrai impact sur la vitesse de construction.",
          },
          {
            type: 'code',
            lang: 'dockerfile',
            code: `FROM php:8.2-apache

RUN docker-php-ext-install pdo pdo_mysql

WORKDIR /var/www/html
COPY . .`,
          },
          {
            type: 'text',
            text: "Quand le projet grossit, je copie d'abord les fichiers qui changent rarement, puis j'installe les dépendances, et seulement ensuite le reste du code. Une modification de style ne relance pas toute l'installation.",
          },
          {
            type: 'code',
            lang: 'bash',
            code: `docker build -t mon-site .
docker run -d -p 8080:80 --name mon-site mon-site`,
          },
          {
            type: 'list',
            items: [
              'Ajouter un fichier .dockerignore pour exclure .git, node_modules et vendor.',
              'Nommer les images avec une version (mon-site:1.0) plutôt que de tout laisser en latest.',
              'Lire le résultat de docker build avant de lancer : la première erreur est souvent la bonne.',
            ],
          },
        ],
      },
      {
        id: 'compose',
        title: 'Docker Compose : plusieurs services ensemble',
        minutes: 5,
        blocks: [
          {
            type: 'text',
            text: "Une application réelle, c'est rarement un seul service : il y a le site, la base de données, parfois un outil d'administration. Docker Compose décrit tout cela dans un seul fichier YAML.",
          },
          {
            type: 'code',
            lang: 'yaml',
            code: `services:
  web:
    build: .
    ports:
      - "8080:80"
    volumes:
      - .:/var/www/html
    depends_on:
      - db

  db:
    image: mysql:8
    environment:
      MYSQL_DATABASE: portfolio
      MYSQL_ROOT_PASSWORD: secret
    volumes:
      - db-data:/var/lib/mysql

volumes:
  db-data:`,
          },
          {
            type: 'text',
            text: "Ensuite, trois commandes suffisent au quotidien : docker compose up -d démarre l'ensemble, docker compose logs -f suit les journaux, docker compose down arrête tout proprement.",
          },
          {
            type: 'note',
            text: "Attention à docker compose down -v : l'option -v supprime aussi les volumes, donc les données de la base.",
          },
        ],
      },
      {
        id: 'erreurs',
        title: "Les erreurs que j'ai rencontrées",
        minutes: 4,
        blocks: [
          {
            type: 'text',
            text: "Voici les erreurs qui m'ont coûté le plus de temps, et ce que j'en ai retenu.",
          },
          {
            type: 'list',
            items: [
              'Port déjà utilisé : changer le port de gauche (8081:80) ou arrêter le service qui occupe déjà 8080.',
              "Le conteneur s'arrête immédiatement : docker logs <nom> affiche la vraie cause, souvent une commande ou une variable d'environnement manquante.",
              "Le code modifié n'apparaît pas : l'image est figée. Il faut reconstruire (docker compose up --build) ou monter un volume.",
              'Les données disparaissent : sans volume, tout ce qui est écrit dans le conteneur est perdu à sa suppression.',
              "Permission refusée sous Linux : ajouter l'utilisateur au groupe docker, puis se reconnecter.",
            ],
          },
          {
            type: 'text',
            text: "Au final, la commande que j'utilise le plus n'est pas une commande de création : c'est docker compose logs -f. La réponse est presque toujours dans les journaux.",
          },
        ],
      },
      {
        id: 'aller-plus-loin',
        title: 'Aller plus loin',
        minutes: 3,
        blocks: [
          {
            type: 'list',
            items: [
              'Des images plus légères avec les builds multi-étages.',
              'Un reverse proxy (Nginx ou Traefik) devant les conteneurs, pour gérer les domaines et le HTTPS.',
              'Des images construites et publiées automatiquement avec GitHub Actions.',
              'Un environnement de production séparé, avec ses propres secrets.',
            ],
          },
          {
            type: 'text',
            text: "Ce livre suit ma pratique : chaque nouveau projet ajoute une page, une commande ou une erreur à éviter. Si un chapitre vous manque, écrivez-moi, il a des chances de devenir le suivant.",
          },
        ],
      },
    ],
  },
  {
    slug: 'github-versionner-sans-se-perdre',
    title: 'GitHub, versionner sans se perdre',
    subtitle: 'De mon premier commit à un dépôt propre et déployé',
    category: 'versionnage',
    icon: 'github',
    level: 'Débutant',
    status: 'published',
    updated: 'Décembre 2026',
    summary:
      "Git et GitHub expliqués comme je les ai compris : branches, commits, pull requests et publication gratuite, avec les réflexes qui évitent les mauvaises surprises.",
    chapters: [
      {
        id: 'versionner',
        title: "Versionner n'est pas sauvegarder",
        minutes: 3,
        blocks: [
          {
            type: 'text',
            text: "Une sauvegarde garde une copie récente. Un dépôt Git garde l'histoire : qui a changé quoi, quand, et pourquoi. C'est cette histoire qui permet de revenir en arrière sans deviner.",
          },
          {
            type: 'list',
            items: [
              'Un commit = un instantané daté, avec un message qui explique l’intention.',
              'Une branche = une ligne de travail indépendante.',
              'Un dépôt distant (GitHub) = la copie partagée, accessible depuis n’importe quelle machine.',
            ],
          },
          {
            type: 'text',
            text: "Sur mes projets, le dépôt sert aussi de carnet : les messages de commit racontent l'avancement, et une pull request explique une décision mieux qu'un message oral.",
          },
        ],
      },
      {
        id: 'premier-depot',
        title: 'Du dossier local au premier envoi',
        minutes: 4,
        blocks: [
          {
            type: 'text',
            text: "Je pars d'un dossier qui contient déjà du code, et j'en fais un dépôt publié. L'ordre compte : on vérifie ce qu'on ajoute avant d'envoyer quoi que ce soit.",
          },
          {
            type: 'code',
            lang: 'bash',
            code: `git init
git add .
git commit -m "Initialisation du projet"
git branch -M main
git remote add origin https://github.com/<utilisateur>/<depot>.git
git push -u origin main`,
          },
          {
            type: 'list',
            items: [
              'Un fichier .gitignore avant le premier commit : node_modules, vendor, .env, les fichiers de build.',
              'Le fichier .env ne monte jamais sur GitHub : il contient les mots de passe.',
              'Un README court mais utile : à quoi sert le projet, comment l’installer, avec quelles technologies.',
            ],
          },
          {
            type: 'note',
            text: "Si un mot de passe a été envoyé par erreur, le supprimer du dernier commit ne suffit pas : il reste dans l'historique. Il faut le révoquer.",
          },
        ],
      },
      {
        id: 'branches',
        title: 'Branches : avancer sans casser',
        minutes: 4,
        blocks: [
          {
            type: 'text',
            text: "Travailler directement sur main est confortable jusqu'au jour où une fonctionnalité à moitié finie casse le site. Une branche par fonctionnalité règle le problème.",
          },
          {
            type: 'code',
            lang: 'bash',
            code: `git switch -c fonctionnalite/contact
# ... travail, commits ...
git push -u origin fonctionnalite/contact`,
          },
          {
            type: 'text',
            text: "Une fois le travail terminé et testé, la branche est fusionnée dans main. L'historique reste lisible : une branche = une intention.",
          },
          {
            type: 'list',
            items: [
              'Une branche courte, qui ne vit que quelques jours.',
              'Des commits petits, chacun avec un message clair.',
              'Toujours repartir de main à jour avant de recommencer.',
            ],
          },
        ],
      },
      {
        id: 'pull-request',
        title: 'La pull request, une relecture pour soi-même',
        minutes: 3,
        blocks: [
          {
            type: 'text',
            text: "Même seul sur un projet, la pull request est utile : elle oblige à regarder le diff, à vérifier ce qui change, et à écrire pourquoi.",
          },
          {
            type: 'list',
            items: [
              'Un titre qui dit ce que fait la branche.',
              'Une description courte : le problème, la solution, comment tester.',
              "Des captures d'écran si l'interface change.",
              'Aucun fichier oublié : .env, sauvegardes, dossiers de build.',
            ],
          },
          {
            type: 'text',
            text: "La relecture du diff attrape souvent une clé oubliée, un console.log ou un fichier en trop. C'est cinq minutes qui évitent une fuite.",
          },
        ],
      },
      {
        id: 'pages',
        title: 'Publier gratuitement avec GitHub Pages',
        minutes: 4,
        blocks: [
          {
            type: 'text',
            text: "Ce portfolio est publié avec GitHub Pages. Le site est construit automatiquement, puis les fichiers produits sont servis en HTTPS, sans serveur à louer.",
          },
          {
            type: 'list',
            items: [
              'Le build est lancé par GitHub Actions à chaque envoi sur main.',
              'Le résultat est publié par l’action Pages, sans branche supplémentaire à gérer.',
              'Le site est alors disponible à l’adresse https://<utilisateur>.github.io/<depot>/.',
            ],
          },
          {
            type: 'code',
            lang: 'yaml',
            code: `name: Deploy
on:
  push:
    branches: [main]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist`,
          },
          {
            type: 'note',
            text: "Si le site est servi dans un sous-dossier, la base des assets doit rester relative, sinon les images et les scripts renvoient une erreur 404.",
          },
        ],
      },
    ],
  },
  {
    slug: 'laravel-de-la-modelisation-au-deploiement',
    title: 'Laravel, de la modélisation au déploiement',
    subtitle: 'Construire une application de gestion proprement',
    category: 'backend',
    icon: 'laravel',
    level: 'Intermédiaire',
    status: 'writing',
    progress: 40,
    updated: 'Décembre 2026',
    summary:
      "Mon carnet de bord Laravel : modéliser avant de coder, comprendre le MVC, gérer les migrations et les rôles, puis mettre l'application en ligne.",
    plan: [
      'Installer Laravel sans se perdre',
      'Comprendre le MVC en le pratiquant',
      'Migrations, modèles et relations',
      'Authentification et gestion des rôles',
      'Déployer une application Laravel',
    ],
    chapters: [],
  },
  {
    slug: 'mysql-modeliser-avant-de-coder',
    title: 'MySQL : modéliser avant de coder',
    subtitle: 'Des tables claires, des requêtes qui tiennent',
    category: 'donnees',
    icon: 'mysql',
    level: 'Débutant → Intermédiaire',
    status: 'writing',
    progress: 25,
    updated: 'Décembre 2026',
    summary:
      "La partie que je refais le moins souvent quand elle est bien faite : comprendre le besoin, dessiner les tables, puis écrire des requêtes lisibles.",
    plan: [
      'Partir du besoin, pas des tables',
      'Clés primaires, clés étrangères et relations',
      'Normaliser sans se compliquer la vie',
      'Jointures : les quatre cas utiles',
      'Sauvegardes et restauration',
    ],
    chapters: [],
  },
  {
    slug: 'react-comprendre-les-composants',
    title: 'React : comprendre les composants',
    subtitle: "Penser en composants plutôt qu'en pages",
    category: 'frontend',
    icon: 'react',
    level: 'Débutant',
    status: 'writing',
    progress: 30,
    updated: 'Décembre 2026',
    summary:
      "Comment je suis passé des pages HTML répétées aux composants réutilisables : état, props, listes, formulaires et organisation des fichiers.",
    plan: [
      'Un composant, une responsabilité',
      'Props et état : la bonne question à se poser',
      'Listes, conditions et clés stables',
      'Formulaires contrôlés',
      'Structurer un projet qui grandit',
    ],
    chapters: [],
  },
]

export const docs = rawDocs.map((doc) => {
  const chapters = doc.chapters ?? []
  return {
    ...doc,
    chapters,
    chaptersCount: chapters.length,
    minutes: chapters.reduce((total, chapter) => total + (chapter.minutes ?? 0), 0),
    categoryLabel: docCategories.find((category) => category.id === doc.category)?.label ?? '',
  }
})

export const publishedDocs = docs.filter((doc) => doc.status === 'published')
export const plannedDocs = docs.filter((doc) => doc.status === 'writing')

export const libraryStats = {
  books: docs.length,
  published: publishedDocs.length,
  chapters: docs.reduce((total, doc) => total + doc.chaptersCount, 0),
  minutes: docs.reduce((total, doc) => total + doc.minutes, 0),
}

/** Retrouve un livre par son slug (ou undefined). */
export function getDoc(slug) {
  return docs.find((doc) => doc.slug === slug)
}
