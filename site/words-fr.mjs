// The French texts of the website. The keys are the same as in words.mjs, and the last lines put the French spaces in.
const fr = {
  lang: 'fr',
  dir: 'ltr',
  locale: 'fr_FR',
  self: 'Français',
  open: 'Ouvrir l’éditeur',
  go_on: 'Continuer ma miniature',
  skip: 'Aller au texte',
  menu: { templates: 'Modèles', backgrounds: 'Fonds', shorts: 'Shorts', preview: 'Aperçu', size: 'Tailles' },
  names: {
    home: 'Créateur de miniature YouTube',
    templates: 'Modèles de miniature YouTube',
    backgrounds: 'Fonds pour miniature YouTube',
    shorts: 'Miniature pour Shorts',
    preview: 'Aperçu et test de miniature',
    resize: 'Redimensionner une miniature',
    size: 'Taille d’une miniature YouTube',
    copy: 'Copier la mise en page d’une miniature',
    offline: 'Logiciel de miniature hors ligne',
    travel: 'Miniatures de vlog voyage',
    fonts: 'Polices arabes pour miniatures',
  },
  guides: 'Outils et guides',
  source: 'Code source',
  by: 'Créé par <a href="https://iliasrais.com/fr/">Ilias Rais</a>.',
  about:
    'Framecut est un créateur de miniatures en ligne et gratuit, pour les gens qui se filment. Il n’a aucun lien avec YouTube ou Google.',
  credits: 'Photos : ',
  credits_more: 'et toutes les autres',
  credits_end: ', CC BY 2.0, avec titres et détourage ajoutés. Les personnes et beaucoup de lieux sont créés par IA.',
  checked: 'Vérifié en décembre 2026',
  home: {
    title: 'Créer une miniature YouTube en ligne, gratuit | Framecut',
    desc: 'Créateur de miniature YouTube gratuit : ajoutez votre photo, écrivez deux lignes et obtenez 32 miniatures à modifier. Sans inscription, sans filigrane.',
    h1: 'Créer une miniature YouTube gratuite, avec votre vrai visage',
    lead: 'Ajoutez une photo de vous et écrivez deux lignes courtes. Le générateur remplit 32 miniatures avec. Choisissez-en une et changez ce que vous voulez. Sans inscription et sans filigrane.',
    demo: 'Essayez votre titre',
    small: 'Petite ligne',
    big: 'Grand mot',
    a: 'PREMIER JOUR EN',
    b: 'ITALIE',
    ep: 'PARTIE 1',
    make: 'Créer cette miniature',
    alt: 'Miniature YouTube d’un vlogueur voyage avec un chapeau de paille devant les maisons colorées de Burano, en Italie',
    wall: 'Une photo, quinze miniatures',
    wall_text:
      'C’est partout la même photo et les deux mêmes lignes. Chaque modèle est fait de calques normaux : vous pouvez déplacer, changer, cacher ou supprimer chaque élément.',
    designs: {
      vlog: [
        'Titre de vlog',
        'Votre photo entière, une petite ligne blanche et un grand mot jaune. Le style classique du vlog voyage.',
      ],
      arrive: ['Vous devant', 'Vous d’un côté, le lieu derrière vous, le drapeau du pays et le titre en bas.'],
      behind: ['Le mot derrière vous', 'Un mot énorme entre vous et le décor. Cela donne une vraie profondeur.'],
      point: ['Regardez ici', 'Un cercle sur le détail étrange et une flèche : on sait tout de suite où regarder.'],
      quiet: ['Sans texte', 'Vous, le lieu et le drapeau. Le titre de la vidéo fait le reste.'],
      map: ['Sur la carte', 'On voit d’un coup d’œil où se passe l’histoire, pour tous les pays.'],
      split: ['Ceci ou cela', 'Deux lieux ou deux prix côte à côte. On veut savoir lequel gagne.'],
      number: ['Le chiffre', 'Un prix, un nombre de jours ou une limite, plus grand que tout le reste.'],
      object: ['L’objet', 'Une image qui raconte quelque chose, à côté de votre réaction.'],
      line: ['Une ligne', 'Le titre avec un contour tout en bas, et l’emoji à côté.'],
      hidden: ['La chose cachée', 'Quelque chose est couvert et vous le montrez du doigt.'],
      message: ['Le message', 'Vos mots dans une bulle. Pour une surprise, une facture ou un mauvais avis.'],
      huge: ['Vous petit, le lieu immense', 'Une petite silhouette rend le lieu gigantesque.'],
      studio: ['Couleur vive', 'Une couleur unie, un trait blanc autour de vous et le titre. Lisible à toutes les tailles.'],
      versus: ['Vous contre lui', 'Un côté chacun et une ligne au milieu, pour les défis et les tests.'],
      day: ['Compteur de jours', 'Le jour dans le coin et vous en pleine action. À l’épisode suivant, seul le chiffre change.'],
      change: ['Avant et après', 'Vous au début, vous à la fin, et une flèche entre les deux.'],
      note: ['Petite note', 'Une photo normale avec un détail étrange, un mot écrit à la main et une flèche.'],
      quote: ['L’interview', 'Un studio sombre, un visage et une phrase dont les mots forts sont marqués.'],
      idea: ['Une idée calme', 'Un objet dans le noir et une ligne discrète, avec un trait rouge.'],
      review: ['La note', 'Une étoile sur cinq et votre tête. Pour les hôtels, la cuisine et les lieux.'],
      alert: ['Notification', 'Un message arrive sur l’écran et votre visage réagit.'],
      search: ['La question', 'La question que vos spectateurs tapent eux-mêmes, dans une barre de recherche au-dessus de vous.'],
      news: ['Flash info', 'Votre photo comme un direct, avec un bandeau rouge et un gros titre.'],
      poster: ['Avis de recherche', 'Vous sur une vieille affiche, avec une prime.'],
      levels: ['Trois niveaux', 'Pas cher, normal, fou : trois photos et trois prix.'],
      photos: ['Album photo', 'Trois photos sur la table et un titre à la main.'],
      dark: ['Le documentaire', 'Le lieu dans une seule couleur sombre et vous devant, tel que vous êtes.'],
      flags: ['Deux pays', 'Deux drapeaux et vous au milieu.'],
      route: ['Le trajet', 'Le départ, l’arrivée et la ligne entre les deux.'],
      bill: ['L’addition', 'Le ticket avec le total, et votre tête quand vous l’avez vu.'],
      ban: ['Sans', 'La chose que vous avez arrêtée, barrée.'],
    },
    stories: 'Et dix-sept qui racontent autre chose',
    stories_text:
      'Un compteur de jours, un trajet sur la carte, une addition, un flash info. Chaque modèle montre un exemple tant que vous n’avez pas ajouté votre photo et vos mots.',
    all: 'Voir tous les modèles de miniature YouTube',
    shorts: 'Et en couverture pour les Shorts',
    shorts_text: 'La même photo et les mêmes mots en 9:16, jusqu’à 2160 × 3840 pixels.',
    shorts_link: 'Créer une miniature pour un Short',
    real: 'Un générateur de miniature qui n’invente pas votre visage',
    real_text: [
      'La plupart des générateurs de miniature par IA dessinent une image à partir d’une phrase. C’est rapide, mais la personne ne vous ressemble qu’un peu, et les lettres sont souvent fausses.',
      'Framecut fait l’inverse. Il prend votre vraie photo et vous détoure. Ensuite il construit tout autour de vous : le titre, le lieu, le drapeau, la carte et l’emoji. Vous obtenez 32 miniatures d’un coup, toutes faites d’éléments que vous pouvez déplacer et changer.',
    ],
    copy: 'Une miniature vous plaît ? Copiez sa mise en page',
    copy_text:
      'Déposez une capture d’écran dans Framecut. Il voit où sont la personne, les mots et l’emoji, leur taille, leurs couleurs et d’où vient la lumière. Puis il refait la même composition avec votre photo et vos mots. Rien de l’autre image ne passe dans la vôtre.',
    copy_alt:
      'Copier une mise en page dans Framecut : la personne, le titre et l’emoji trouvés dans une miniature, et la même composition avec une autre personne et d’autres mots',
    copy_link: 'Comment fonctionne la copie d’une mise en page',
    moods: 'Un clic, une autre ambiance',
    moods_text:
      'Coucher de soleil, cinéma, nuit, néon, ou tout en gris sauf vous. Onze ambiances changent la lumière et la couleur du lieu, et votre peau reste naturelle. Vous les voyez toutes sur votre miniature avant de choisir.',
    moods_alt: 'La même miniature YouTube dans quatre ambiances : coucher de soleil, seule la personne en couleur, nuit et rouge',
    arabic: 'Des titres arabes qui ont l’air dessinés',
    arabic_text:
      'La plupart des éditeurs abîment l’arabe : lettres séparées, ligne dans le mauvais sens, mot long écrasé. Framecut a treize polices arabes, écrit de droite à gauche et allonge le trait entre les lettres comme le ferait un calligraphe.',
    stretch: 'Allonger le mot',
    arabic_link: 'Essayer votre titre dans les treize polices',
    check: 'Voyez-la avant YouTube',
    check_text:
      'Votre miniature apparaît entre d’autres vidéos sur un téléphone, un ordinateur et une télé. Framecut mesure ce qui se mesure : la taille des mots, le contraste, votre visage et le coin où YouTube affiche la durée. Il n’invente pas de score de clics.',
    check_link: 'Tester une miniature que vous avez déjà',
    check_alt: 'Page de contrôle de Framecut : la nouvelle miniature entre cinq autres vidéos sur une page YouTube sombre',
    save: 'Toutes vos miniatures, gardées dans votre navigateur',
    save_text:
      'Un historique par jour, des projets pour chaque voyage ou série, et les versions précédentes de chaque miniature. Tout est enregistré par votre navigateur, sur votre ordinateur. Un fichier de sauvegarde suffit pour changer d’appareil.',
    save_alt: 'La page « My thumbnails » de Framecut avec neuf miniatures de voyage, classées par jour et par projet',
    how: 'Comment faire une miniature YouTube',
    steps: [
      ['Ajoutez votre photo.', 'Le mieux est une photo où votre visage est grand et net. Un clic enlève l’arrière-plan.'],
      ['Écrivez deux lignes courtes.', 'Une petite ligne et un grand mot. Deux à quatre mots restent lisibles sur un téléphone.'],
      [
        'Choisissez un modèle et changez-le.',
        'Déplacez le texte, changez la couleur, ajoutez un drapeau, un emoji ou une carte.',
      ],
      [
        'Regardez-la en petit, puis exportez.',
        'Enregistrez en PNG ou JPG, en 1280 × 720 ou 3840 × 2160, et ajoutez-la dans YouTube Studio.',
      ],
    ],
    faq: 'Questions fréquentes',
    questions: [
      [
        'Est-ce vraiment gratuit et sans inscription ?',
        'Oui. Pas de compte, pas de période d’essai, pas de filigrane et pas de limite d’export. Vous ouvrez l’éditeur et vous commencez.',
      ],
      [
        'Faut-il installer un logiciel ?',
        'Non. Tout marche en ligne dans Chrome, Edge, Firefox et Safari. Pour travailler sans internet, ouvrez l’éditeur une fois et exportez une miniature : ensuite il s’ouvre aussi sans connexion. <a href="{offline}">En savoir plus sur le mode hors ligne</a>',
      ],
      [
        'L’éditeur est-il en français ?',
        'Pas encore : les boutons sont en anglais, avec des mots simples et des icônes. Vos titres peuvent être en français, avec tous les accents, et les exemples des modèles sont en français quand vous venez de cette page.',
      ],
      [
        'Mes photos sont-elles envoyées quelque part ?',
        'Non. L’éditeur et le détourage tournent dans votre navigateur, et ce site n’a aucun endroit qui reçoit des photos. La page contient aussi une règle qui empêche le navigateur d’envoyer quoi que ce soit à une autre adresse. Nous comptons seulement les visites et la vitesse de chargement, sans cookies.',
      ],
      [
        'L’IA change-t-elle mon visage ?',
        'Non. L’IA décide seulement quels pixels sont vous, pour enlever l’arrière-plan. Votre visage n’est jamais redessiné.',
      ],
      [
        'Quelle est la taille de la miniature ?',
        'Vous choisissez : 1280 × 720, 1920 × 1080 ou 3840 × 2160 pixels pour les vidéos, et jusqu’à 2160 × 3840 pour les Shorts. <a href="{size}">Toutes les tailles de miniature YouTube</a>',
      ],
      [
        'Où sont enregistrées mes miniatures ?',
        'Dans le navigateur que vous utilisez. Si vous effacez ses données, elles disparaissent, donc gardez de temps en temps un fichier de sauvegarde. Safari efface les données des sites que vous n’avez pas ouverts depuis une semaine, sauf si Framecut est sur l’écran d’accueil ou dans le Dock.',
      ],
      [
        'Est-ce que ça marche sur un téléphone ?',
        'Oui, l’éditeur s’adapte à l’écran. Le détourage prend plus de temps que sur un ordinateur.',
      ],
    ],
    more: 'Autres outils et guides gratuits',
    more_text: {
      templates: '32 modèles, classés par type de vidéo. Un clic les ouvre dans l’éditeur.',
      backgrounds: 'Douze sortes en neuf couleurs, en 4K. Téléchargez-en un ou placez-vous devant.',
      shorts: 'Des couvertures 9:16 pour YouTube Shorts, et comment les ajouter.',
      preview: 'Regardez une miniature sur téléphone, ordinateur et télé avant de publier.',
      resize: 'N’importe quelle image à la bonne taille pour YouTube. Vous choisissez ce qui reste.',
      size: 'Pixels, mégaoctets et formats pour les vidéos, les Shorts et les podcasts.',
      copy: 'La capture d’une miniature qui vous plaît devient une mise en page pour votre photo.',
      offline: 'Sans internet et sans compte, dans le navigateur ou en un seul fichier. Open source.',
      travel: 'Huit idées, et ce que 252 miniatures de grandes chaînes ont en commun.',
      fonts: 'Écrivez votre titre et comparez treize polices arabes gratuites.',
    },
    last: 'Votre prochaine vidéo a besoin d’une miniature',
  },
  templates: {
    title: 'Modèle de miniature YouTube : 32 gratuits à modifier | Framecut',
    desc: '32 modèles de miniature YouTube gratuits pour vlogs, voyages, cuisine, défis et tests. Cliquez, ajoutez votre photo et vos mots, exportez. Sans inscription.',
    h1: 'Modèles de miniature YouTube, gratuits et modifiables',
    lead: '32 modèles pour vlogs, voyages, cuisine, défis et tests. Cliquez sur l’un d’eux et il s’ouvre dans l’éditeur. Il est fait de calques normaux : tout se déplace, se change ou se supprime. Sans inscription et sans filigrane.',
    use: 'Utiliser ce modèle',
    groups: [
      [
        'Modèles avec un grand titre',
        'Deux à quatre mots, dont un énorme. Ils vont avec presque toutes les vidéos et restent les plus lisibles sur un téléphone.',
        {
          vlog: 'Vlogs du quotidien, premiers jours, arrivées. Prenez une photo où vous tenez la caméra et laissez un côté libre pour le titre.',
          line: 'Séries en plusieurs parties. Le titre est en bas, votre visage et le lieu restent libres.',
          behind: 'Un mot court, comme une ville ou une émotion. Votre tête en cache un bout, et l’image prend de la profondeur.',
          studio:
            'Discussions, listes et cours, quand il n’y a pas de lieu à montrer. La couleur unie ressort entre les photos chargées.',
          quote: 'Podcasts, interviews et confidences. On retient les mots marqués.',
          idea: 'Essais et vulgarisation. Un objet et peu de mots : c’est calme entre des images bruyantes, et c’est pour cela qu’on le voit.',
        },
      ],
      [
        'Modèles qui montrent le lieu',
        'Pour le voyage, où le lieu fait la moitié du travail. Les meilleures photos montrent une chose que tout le monde reconnaît.',
        {
          arrive: 'La première vidéo dans un nouveau pays. Vous êtes détouré au premier plan, le drapeau dit le reste.',
          map: 'Road trips, frontières et pays que personne ne sait placer. La carte est réelle, et vous choisissez le pays.',
          quiet:
            'Une photo assez forte toute seule. La plupart des chaînes voyage que nous avons comptées font comme ça, sans un mot.',
          huge: 'Montagnes, déserts, tours. Vous êtes petit, donc le lieu paraît immense.',
          route: 'Road trips, trains et longues marches. Choisissez le départ et l’arrivée, la ligne se dessine toute seule.',
          photos: 'Vlogs de la semaine et voyages avec beaucoup d’étapes, quand une photo ne suffit pas.',
        },
      ],
      [
        'Modèles qui rendent curieux',
        'Ils montrent qu’il y a quelque chose à découvrir. À utiliser seulement si la vidéo donne vraiment la réponse.',
        {
          point: 'Un détail que personne ne verrait. Le cercle et la flèche le montrent, la vidéo l’explique.',
          hidden: 'Un prix, un visage ou un plat que vous ne voulez pas encore dévoiler.',
          object: 'Un plat, un billet, un objet bizarre trouvé au marché. Il a sa propre image à côté de votre visage.',
          message: 'Une citation, un avertissement ou un message reçu. Les mots sont dans une bulle.',
          note: 'Une photo avec une chose qui ne colle pas. Le mot pose la question, la vidéo répond.',
          search: 'Les vidéos qui répondent à une question. Écrivez-la comme les gens la tapent.',
        },
      ],
      [
        'Modèles qui racontent une histoire',
        'L’image ressemble à quelque chose de connu : un reportage, un ticket, une affiche. On comprend tout de suite.',
        {
          news: 'Une tempête, une grève, un grand jour dans votre rue. Votre photo devient l’image du direct.',
          dark: 'Documentaires et sujets sérieux. Le lieu en rouge derrière vous dit que ce n’est pas une vidéo de vacances.',
          alert: 'Solde du compte, mauvaise nouvelle, offre d’emploi. Écrivez le message et choisissez l’emoji.',
          bill: 'Restaurants chers, réparations, taxis. Le total est ce qu’il y a de plus grand sur le ticket.',
          review: 'Le pire hôtel, la meilleure street food. Choisissez combien d’étoiles sont remplies.',
          poster: 'Pranks, cache-cache, histoires sur un ami. Votre photo brunit comme sur du vieux papier.',
        },
      ],
      [
        'Modèles pour comparer et compter',
        'Deux côtés ou un chiffre. La question est claire avant même de lire le titre.',
        {
          split: 'Pas cher contre cher, ancien contre nouveau, une ville contre une autre. Chaque côté a sa photo.',
          versus: 'Défis et tests. Vous d’un côté, l’adversaire de l’autre.',
          number: 'Budgets, jours et limites. Le chiffre est ce qu’il y a de plus grand.',
          levels: 'La même chose à trois prix : hôtels, burgers, vols. Chaque prix a sa photo.',
          change: 'Sport, apprentissage d’une langue, rénovation. Ajoutez une photo du premier jour et une du dernier.',
          day: 'Séries qui durent plusieurs jours. On voit tout de suite où vous en êtes.',
          flags: 'Prix, cuisine et habitudes dans deux pays. Choisissez les deux drapeaux dans une liste.',
          ban: 'Trente jours sans téléphone, sans sucre ou sans voiture. Ajoutez une photo de la chose, elle est barrée pour vous.',
        },
      ],
    ],
    body: `
<h2>Comment utiliser un modèle</h2>
<ol>
<li>Cliquez sur un modèle. Il s’ouvre dans l’éditeur, rempli avec une personne d’exemple.</li>
<li>Ajoutez votre photo. Vous prenez la place de l’exemple, et l’arrière-plan est enlevé quand le modèle en a besoin.</li>
<li>Écrivez vos mots, en français, en arabe ou dans une autre langue.</li>
<li>Exportez en PNG ou JPG, en 1280 × 720 ou 3840 × 2160 pixels.</li>
</ol>
<h2>Faire votre propre modèle</h2>
<p>Vous avez changé un modèle jusqu’à ce qu’il ressemble à votre chaîne ? Cliquez sur « Save as my template » dans l’éditeur. La prochaine vidéo part de là, avec les mêmes polices, couleurs et positions. C’est ainsi qu’une chaîne devient reconnaissable.</p>
<h2>Les modèles marchent-ils pour les Shorts ?</h2>
<p>Oui. Tous existent aussi en format vertical 9:16. Voyez la page <a href="{shorts}">miniature pour Shorts</a>. Pas de photo de lieu sous la main ? Prenez un des <a href="{backgrounds}">fonds de miniature gratuits</a>. Et avant de publier, regardez le résultat dans l’<a href="{preview}">aperçu de miniature YouTube</a>.</p>`,
  },
  backgrounds: {
    title: 'Fond pour miniature YouTube : gratuit, en 4K | Framecut',
    desc: 'Fonds de miniature YouTube gratuits en neuf couleurs : rayons, néon, versus, projecteur et plus. À télécharger en 3840 × 2160 ou pour les Shorts, sans inscription.',
    h1: 'Fonds pour miniature YouTube, gratuits',
    lead: 'Choisissez un fond, sa couleur et votre place dans l’image, puis téléchargez-le en 4K. Ou placez-vous tout de suite devant. Sans inscription, sans filigrane, et gratuit aussi pour les vidéos qui vous rapportent de l’argent.',
    color: 'Couleur',
    colors: {
      red: 'Rouge',
      orange: 'Orange',
      yellow: 'Jaune',
      green: 'Vert',
      teal: 'Turquoise',
      blue: 'Bleu',
      purple: 'Violet',
      pink: 'Rose',
      black: 'Noir',
    },
    spot: 'Votre place',
    spots: { left: 'Gauche', middle: 'Milieu', right: 'Droite' },
    size: 'Taille',
    file: 'Fichier',
    save: 'Télécharger le fond',
    use: 'Me placer devant',
    again: 'En dessiner un autre',
    alt: 'Fond pour miniature YouTube',
    pick: 'Douze sortes de fonds',
    pick_text: 'Cliquez sur un fond : il s’ouvre en haut, où vous changez la couleur et la taille.',
    styles: {
      rays: ['Rayons', 'Tous les regards vont au centre. Pour les grandes nouvelles, les prix et les défis.'],
      versus: ['Versus', 'Deux couleurs et un éclair entre les deux. Pour une chose contre une autre.'],
      spotlight: ['Projecteur', 'Sombre autour de vous, clair derrière la tête. Pour les histoires et les sujets sérieux.'],
      speed: ['Lignes de vitesse', 'Comme dans un manga. Pour le choc, la vitesse et un visage très expressif.'],
      horizon: ['Horizon néon', 'Un grand soleil sur un sol lumineux. Pour les jeux, la musique et la nuit.'],
      dots: ['Points de BD', 'Fort et simple. Parfait sous un seul mot énorme.'],
      tubes: ['Tubes néon', 'Un mur de studio éclairé en deux couleurs. Pour les podcasts et le gaming.'],
      paper: ['Couches de papier', 'Des ombres douces entre les couches. Pour le bricolage, les enfants et les explications.'],
      chart: ['Graphique', 'Une ligne qui monte, ou qui descend si vous choisissez le rouge. Pour l’argent et la croissance.'],
      stripes: ['Bandes', 'Calme et moderne. Pour les listes, les cours et l’actualité.'],
      space: ['Espace', 'Une planète, des étoiles et un nuage de couleur. Pour la science et les grandes questions.'],
      lights: ['Lumières douces', 'Des lumières floues, comme une rue la nuit. Pour la cuisine, les soirées et les discussions.'],
    },
    two: 'En haut : deux fonds de cette page. En bas : les mêmes avec une personne et un titre.',
    two_alt: 'Deux fonds gratuits pour miniature YouTube, et les miniatures finies faites avec',
    body: `
<h2>Du fond à la miniature</h2>
<ol>
<li>Choisissez votre place. La lumière du fond passe derrière votre tête, et l’autre côté reste calme pour le titre.</li>
<li>Cliquez sur « Me placer devant ». L’éditeur s’ouvre avec ce fond dans tous les modèles qui montrent un lieu.</li>
<li>Ajoutez votre photo. Vous êtes détouré, et votre visage reste tel quel.</li>
<li>Écrivez deux à quatre mots et exportez.</li>
</ol>
{two}
<h2>Quelle couleur choisir ?</h2>
<ul>
<li><strong>Une couleur que vous ne portez pas.</strong> Un t-shirt rouge disparaît devant du rouge. Le bleu derrière un visage marche presque toujours.</li>
<li><strong>Une couleur que les autres n’utilisent pas.</strong> Cherchez votre sujet sur YouTube. Si les dix premières miniatures sont bleues, prenez l’orange.</li>
<li><strong>La même pour toute une série.</strong> On reconnaît l’épisode suivant à sa couleur avant de lire le numéro.</li>
</ul>
<h2>Un fond dessiné ou un vrai lieu ?</h2>
<p>Si votre vidéo se passe quelque part, montrez cet endroit. Sur les <a href="{travel}">chaînes de voyage que nous avons comptées</a>, la miniature normale est une personne et un lieu. Un fond dessiné sert aux vidéos sans lieu : discussions, listes, cours, jeux, argent et défis. C’est aussi la solution rapide quand vous n’avez que votre chambre derrière vous.</p>
<h2>Quelle taille faut-il ?</h2>
<p>YouTube recommande 3840 × 2160 pour les vidéos et 2160 × 3840 pour les Shorts. Chaque fond est redessiné à la taille choisie et jamais étiré, donc les bords restent nets. Tous les chiffres sont sur la page <a href="{size}">taille d’une miniature YouTube</a>. Pour une image que vous avez déjà, il y a l’outil pour <a href="{resize}">redimensionner une miniature</a>.</p>
<h2>Puis-je les utiliser gratuitement ?</h2>
<p>Oui, dans toutes vos miniatures et vidéos, même si elles vous rapportent de l’argent, et sans nous citer. Ce ne sont ni des photos de banque d’images ni des images d’IA. Un petit programme sur cette page les dessine sur votre appareil, et « En dessiner un autre » vous donne une composition que personne d’autre n’a.</p>
<h2>Besoin de plus qu’un fond ?</h2>
<p>Partez d’un des <a href="{templates}">32 modèles de miniature</a>, ou ouvrez le <a href="{home}">créateur de miniature YouTube gratuit</a> avec votre photo.</p>`,
  },
  shorts: {
    title: 'Miniature YouTube Shorts : créer une couverture 9:16 | Framecut',
    desc: 'Créez une miniature YouTube Shorts avec votre photo et deux lignes de texte. Modèles verticaux 9:16, jusqu’à 2160 × 3840 pixels, gratuit et sans filigrane.',
    h1: 'Miniature YouTube Shorts : votre couverture en 9:16',
    lead: 'Faites la couverture de votre Short avec votre photo et deux lignes de texte. Les modèles sont pensés pour le format vertical, et vous exportez jusqu’à 2160 × 3840 pixels, la taille que YouTube recommande.',
    go: 'Créer une couverture Shorts',
    alt: 'Miniature YouTube Shorts',
    ids: ['arrive', 'behind', 'map', 'number', 'point', 'studio', 'vlog', 'quiet'],
    pick: 'Huit modèles pour commencer',
    body: `
<h2>Quelle taille pour une miniature Shorts ?</h2>
<p>YouTube recommande 2160 × 3840 pixels au format 9:16, en JPG ou PNG. La hauteur minimale est de 640 pixels, et sur ordinateur le fichier peut peser jusqu’à 50 Mo. Votre compte doit être validé pour ajouter votre propre image. Les chiffres des vidéos normales sont sur la page <a href="{size}">taille d’une miniature YouTube</a>.</p>
<h2>Comment ajouter la miniature à votre Short</h2>
<ol>
<li>Ouvrez YouTube Studio sur un ordinateur, puis Contenu et Shorts.</li>
<li>Ouvrez le Short à modifier.</li>
<li>Dans la partie « Miniature », importez votre image.</li>
<li>Enregistrez. Il faut parfois un moment avant que tout le monde voie la nouvelle image.</li>
</ol>
<p>Ces étapes viennent de l’<a href="https://support.google.com/youtube/answer/72431?hl=fr">Aide YouTube</a>, décembre 2026.</p>
<h2>Ce qui marche sur une couverture verticale</h2>
<ul>
<li><strong>Placez-vous au milieu.</strong> Une image verticale n’a pas de côté libre. Le titre va au-dessus ou en dessous.</li>
<li><strong>Mettez moins de mots.</strong> Sur la page de votre chaîne, les couvertures sont petites et côte à côte. Deux ou trois mots suffisent.</li>
<li><strong>Laissez les bords libres.</strong> Les téléphones arrondissent les coins, et le haut et le bas sont parfois coupés.</li>
<li><strong>Ne reprenez pas la miniature large.</strong> Si une vidéo verticale a une image 16:9, YouTube la remplace souvent par une image automatique en 4:5.</li>
</ul>
<h2>La même couverture pour Reels et TikTok</h2>
<p>Instagram Reels et TikTok utilisent aussi des couvertures 9:16 : le même fichier convient. Instagram ne montre que la partie centrale dans le profil, donc gardez le titre loin du haut et du bas.</p>
<h2>Une photo, deux formats</h2>
<p>Dans l’éditeur, vous passez de « Video 16:9 » à « Short 9:16 ». La photo et les mots restent, et chaque modèle est reconstruit pour l’autre format. Commencez avec le <a href="{home}">créateur de miniature YouTube</a> ou regardez <a href="{templates}">tous les modèles</a>.</p>`,
  },
  preview: {
    title: 'Aperçu miniature YouTube : la tester avant de publier | Framecut',
    desc: 'Testez votre miniature YouTube gratuitement : voyez-la entre d’autres vidéos sur téléphone, ordinateur et télé, en clair et en sombre. Rien n’est envoyé.',
    h1: 'Aperçu et test de miniature YouTube',
    lead: 'Choisissez votre miniature et regardez-la entre d’autres vidéos sur un téléphone, un ordinateur et une télé, en clair et en sombre, à la taille que les gens voient vraiment. L’image reste sur votre appareil.',
    choose: 'Choisir une miniature',
    drop: 'ou déposez-la ici',
    again: 'En choisir une autre',
    name: 'Titre de la vidéo',
    sample: 'Mon premier jour en Italie et je suis déjà perdu',
    channel: 'Votre chaîne, il y a 2 heures',
    others: 'Autre chaîne, il y a 1 jour',
    screen: 'Écran',
    screens: { phone: 'Téléphone', desktop: 'Ordinateur', side: 'Suggestions', tv: 'Télé' },
    theme: 'Thème',
    themes: { dark: 'Sombre', light: 'Clair' },
    mine: 'Votre miniature',
    fix: 'En faire une meilleure dans l’éditeur',
    say: {
      ready: 'Prête à publier',
      look: 'À regarder d’abord',
      size: '{w} × {h} pixels, {mb} Mo, {type}.',
      shape: 'Le format n’est pas 16:9 : YouTube va la couper ou ajouter des bandes.',
      tall: 'C’est une image verticale. Elle convient aux Shorts, pas aux vidéos normales.',
      small: 'Elle fait moins de 640 pixels de large, le minimum de YouTube.',
      soft: 'Elle est plus petite que 1280 × 720. Elle peut paraître floue sur une télé.',
      heavy: 'Elle dépasse 50 Mo, la limite sur ordinateur.',
      type: 'YouTube accepte ici JPG et PNG. Exportez-la dans l’un des deux.',
      bad: 'Le navigateur ne peut pas ouvrir ce fichier comme image.',
    },
    near: [
      ['spice', 'La street food dont personne ne parle', '21:15'],
      ['oia', 'Santorin, ça vaut le coup ?', '10:22'],
      ['rome', 'Rome à cinq heures du matin', '6:48'],
      ['camel', 'Ma plus grosse erreur en voyage', '17:09'],
      ['place', '24 ساعة ف بروكسيل', '8:03'],
      ['dunes', 'نعسنا ليلة ف وسط الصحراء', '14:30'],
      ['casa', 'نهار كامل ف كازا', '33:41'],
    ],
    body: `
<h2>Ce qu’il faut regarder</h2>
<ul>
<li><strong>Vos yeux tombent-ils dessus ?</strong> Détournez le regard, revenez, et notez quelle image vous voyez en premier. Si ce n’est pas la vôtre, agrandissez le visage ou le mot principal.</li>
<li><strong>La lisez-vous dans « Suggestions » ?</strong> C’est l’endroit le plus petit. Les mots illisibles là-bas peuvent partir.</li>
<li><strong>Le coin est-il libre ?</strong> YouTube affiche la durée de la vidéo en bas à droite. Rien d’important ne doit être dessous.</li>
<li><strong>Dit-elle plus que le titre ?</strong> On voit les deux ensemble. Si la miniature répète le titre, utilisez la place pour autre chose.</li>
<li><strong>Marche-t-elle en clair et en sombre ?</strong> Une image sombre sans bord disparaît sur la page sombre.</li>
</ul>
<h2>L’aperçu d’abord, le test ensuite</h2>
<p>Un aperçu montre ce que les gens verront. Il ne dit pas combien vont cliquer, et aucun outil ne le peut. Quand la vidéo est en ligne, YouTube peut <a href="https://support.google.com/youtube/answer/13861714?hl=fr">comparer jusqu’à trois miniatures</a> avec de vrais spectateurs et garder celle qui fait regarder le plus longtemps.</p>
<h2>Quelque chose ne va pas ?</h2>
<p>Si le titre est trop petit ou si votre visage se perd, refaites-la en une minute : ouvrez le <a href="{home}">créateur de miniature YouTube gratuit</a>, ajoutez votre photo et prenez un des <a href="{templates}">modèles</a>. Si seule la taille est fausse, corrigez-la avec l’outil pour <a href="{resize}">redimensionner une miniature</a>.</p>`,
  },
  resize: {
    title: 'Redimensionner une miniature YouTube : 1280 × 720, 4K | Framecut',
    desc: 'Redimensionnez une image pour YouTube dans votre navigateur : 3840 × 2160, 1920 × 1080, 1280 × 720 ou Shorts. Vous choisissez ce qui reste. Gratuit.',
    h1: 'Redimensionner une miniature YouTube',
    lead: 'Choisissez une image et enregistrez-la à la taille exacte d’une miniature YouTube. Vous décidez quelle partie reste. L’image ne quitte jamais votre appareil.',
    choose: 'Choisir une image',
    drop: 'ou déposez-la ici',
    again: 'Une autre image',
    hint: 'Faites glisser l’image pour choisir la partie qui reste. Les flèches du clavier marchent aussi.',
    video: 'Vidéo',
    shorts: 'Shorts',
    fit: 'Cadrage',
    fits: { fill: 'Couper pour remplir', all: 'Tout montrer' },
    file: 'Fichier',
    files: { jpg: 'JPG', png: 'PNG', small: 'JPG de moins de 2 Mo' },
    save: 'Enregistrer l’image',
    say: {
      ready: 'Prête : {W} × {H} pixels, {mb} Mo.',
      soft: 'Votre image ne fait que {w} × {h} pixels. Une taille plus grande n’ajoute pas de détails.',
      heavy: 'Le fichier dépasse 50 Mo, la limite de YouTube. Choisissez JPG.',
      bad: 'Le navigateur ne peut pas ouvrir ce fichier comme image.',
    },
    body: `
<h2>Quelle taille choisir ?</h2>
<ul>
<li><strong>3840 × 2160</strong> est ce que YouTube recommande pour les vidéos. À prendre si la photo vient d’un appareil photo ou d’un téléphone récent.</li>
<li><strong>1920 × 1080</strong> convient aux captures d’écran et aux images tirées d’une vidéo Full HD.</li>
<li><strong>1280 × 720</strong> suffit toujours pour YouTube, et beaucoup d’autres sites demandent exactement cette taille.</li>
<li><strong>2160 × 3840</strong> est pour la couverture d’un Short.</li>
</ul>
<p>Tous les chiffres et leur source sont sur la page <a href="{size}">taille d’une miniature YouTube</a>.</p>
<h2>Couper ou tout montrer ?</h2>
<p>« Couper pour remplir » utilise tout le cadre. Faites glisser l’image jusqu’à ce que votre visage soit à sa place, et laissez libre le coin en bas à droite, car YouTube y affiche la durée.</p>
<p>« Tout montrer » garde l’image entière et met une copie floue derrière. C’est utile pour une photo verticale ou une capture qui ne doit pas perdre ses bords. Le visage devient plus petit, donc coupez quand le visage est l’essentiel.</p>
<h2>Quel poids maximum ?</h2>
<p>YouTube accepte des miniatures <a href="https://support.google.com/youtube/answer/72431?hl=fr">jusqu’à 50 Mo</a>. Longtemps la limite était de 2 Mo, et d’autres sites la demandent encore. « JPG de moins de 2 Mo » baisse la qualité juste assez. Le PNG garde chaque pixel, mais avec une photo le fichier devient beaucoup plus lourd.</p>
<h2>Pourquoi une miniature est floue</h2>
<ul>
<li>La photo est petite. Aucun outil ne peut rendre des détails qui n’existent pas.</li>
<li>Elle est passée par une messagerie, qui réduit les photos. Prenez l’original sur le téléphone ou l’appareil photo.</li>
<li>C’est la capture d’une vidéo lue en basse qualité.</li>
</ul>
<h2>La bonne taille n’est que le début</h2>
<p>Une photo avec le bon nombre de pixels n’est pas encore une miniature. Ajoutez un titre, détourez-vous et choisissez un modèle dans le <a href="{home}">créateur de miniature YouTube gratuit</a>. Regardez ensuite le résultat dans l’<a href="{preview}">aperçu de miniature</a>.</p>`,
  },
  size: {
    title: 'Taille miniature YouTube 2026 : pixels, Mo et Shorts | Framecut',
    desc: 'La bonne taille d’une miniature YouTube : 3840 × 2160 pixels, 16:9, jusqu’à 50 Mo. Pour un Short : 2160 × 3840. Avec le coin que YouTube recouvre.',
    h1: 'Taille d’une miniature YouTube : tous les chiffres',
    lead: 'Une miniature YouTube devrait faire <strong>3840 × 2160 pixels</strong>, au format 16:9, en JPG ou PNG de 50 Mo maximum. Pour la couverture d’un Short, c’est <strong>2160 × 3840 pixels</strong>, au format 9:16.',
    body: `
<table><caption>Dimensions des miniatures personnalisées, d’après l’<a href="https://support.google.com/youtube/answer/72431?hl=fr">Aide YouTube</a></caption>
<thead><tr><th scope="col">Pour</th><th scope="col">Meilleure taille</th><th scope="col">Format</th><th scope="col">Minimum</th><th scope="col">Fichier</th></tr></thead>
<tbody>
<tr><th scope="row">Vidéo</th><td>3840 × 2160</td><td>16:9</td><td>640 pixels de large</td><td>JPG ou PNG, jusqu’à 50 Mo</td></tr>
<tr><th scope="row">Shorts</th><td>2160 × 3840</td><td>9:16</td><td>640 pixels de haut</td><td>JPG ou PNG, jusqu’à 50 Mo sur ordinateur</td></tr>
<tr><th scope="row">Playlist de podcast</th><td>La plus grande que vous avez</td><td>1:1</td><td></td><td>Jusqu’à 50 Mo sur ordinateur, 10 Mo dans l’appli</td></tr>
</tbody></table>
<p>Pour ajouter votre propre miniature, votre compte doit être validé. Il y a aussi une limite par jour, qui n’est pas la même pour toutes les chaînes.</p>
<h2>1280 × 720, est-ce encore suffisant ?</h2>
<p>Oui. C’est bien au-dessus du minimum, et c’est ce que la plupart des outils exportent. La grande taille aide sur une télé, où l’image est affichée en grand. Si votre photo vient d’un bon appareil ou d’un téléphone récent, exportez en 3840 × 2160. Si la photo est petite, un export plus grand n’ajoute pas de détails.</p>
<p>Un cas où cela compte : quand vous <a href="https://support.google.com/youtube/answer/13861714?hl=fr">testez plusieurs miniatures</a> pour une vidéo et que l’une est plus petite que 1280 × 720, YouTube les affiche toutes en 480p.</p>
<h2>Le coin que YouTube recouvre</h2>
<p>YouTube affiche la durée de la vidéo en bas à droite. N’y mettez ni mots, ni visage, ni drapeau. Dans Framecut, le bouton « Video length » montre cet endroit pendant que vous travaillez.</p>
{corner}
<h2>La taille que les gens voient vraiment</h2>
<p>Vous la créez en grand, et la plupart des gens la voient en petit. Voici des tailles réelles : la première est à peu près celle d’un téléphone, la seconde celle d’une liste à côté d’une autre vidéo. Si un mot est illisible en petit, agrandissez-le ou enlevez-le.</p>
{small}
<h2>Miniature verticale pour les Shorts</h2>
<p>Une miniature verticale fait 2160 × 3840 pixels, ou 1080 × 1920 si votre photo n’est pas plus grande, toujours au format 9:16. Elle se fait avec l’outil <a href="{shorts}">miniature pour Shorts</a>.</p>
<p>Si vous mettez une miniature 16:9 sur une vidéo verticale, YouTube la remplace sur l’accueil, dans Explorer et dans les abonnements par une image automatique en 4:5.</p>
<h2>Le fichier est trop lourd</h2>
<ul>
<li>Exportez en JPG à la place de PNG. Avec une photo, on ne voit presque pas la différence, et le fichier est beaucoup plus léger.</li>
<li>Restez en 1920 × 1080 si votre photo n’est pas plus grande de toute façon.</li>
<li>Ou laissez faire l’outil pour <a href="{resize}">redimensionner une miniature</a> : il coupe l’image à la bonne taille et peut garder le fichier sous 2 Mo.</li>
</ul>
<h2>Comment ajouter la miniature à votre vidéo</h2>
<ol>
<li>Ouvrez YouTube Studio, choisissez Contenu et ouvrez votre vidéo.</li>
<li>Dans la partie « Miniature », importez votre image.</li>
<li>Enregistrez. Il faut parfois un moment avant que tout le monde voie la nouvelle image.</li>
</ol>
<h2>En créer une à la bonne taille</h2>
<p><a href="{app}">Ouvrez l’éditeur</a>, ajoutez votre photo et deux lignes, et choisissez la taille à côté de « Export PNG » : 3840 × 2160, 1920 × 1080 ou 1280 × 720, et la même chose pour les Shorts. C’est gratuit et votre photo n’est pas envoyée.</p>`,
    corner_alt: 'Une miniature YouTube dont le coin en bas à droite est marqué, là où s’affiche la durée de la vidéo',
    corner: 'Le cadre vert marque le coin à laisser libre.',
    small_alt: 'La même miniature YouTube en 360 pixels de large',
    tiny_alt: 'La même miniature YouTube en 168 pixels de large',
    phone: '360 pixels de large',
    side: '168 pixels de large',
  },
  copy: {
    title: 'Copier une miniature YouTube avec sa propre photo | Framecut',
    desc: 'Une miniature vous plaît ? Déposez une capture d’écran et obtenez la même mise en page avec votre photo et vos mots. Gratuit, sans inscription, rien n’est envoyé.',
    h1: 'Copier la mise en page d’une miniature YouTube, avec votre photo',
    lead: 'Déposez la capture d’une miniature qui vous plaît. Framecut voit où sont la personne, les mots et l’emoji, et refait la même composition avec votre photo et vos mots.',
    go: 'Copier une mise en page',
    two: 'En haut : deux mises en page qui ont plu à quelqu’un. En bas : les mêmes avec une autre photo.',
    two_alt: 'Deux miniatures YouTube, et sous chacune la même mise en page avec une autre personne et d’autres mots',
    body: `
<h2>Comment ça marche</h2>
<ol>
<li>Faites une capture d’écran de la miniature, ou enregistrez l’image.</li>
<li>Ouvrez <a href="/app/#do=copy">Copy a layout</a> et déposez-la. Vous pouvez aussi la coller.</li>
<li>Regardez les cadres : un pour la personne, un pour le titre, un pour la petite deuxième ligne, un pour l’emoji. Si quelque chose est mal lu, déplacez le cadre ou tirez son coin.</li>
<li>Cliquez sur « Use this layout ». Votre photo et vos mots sont en place, et chaque élément est un calque normal que vous pouvez changer.</li>
</ol>
{two}
<h2>Ce qu’il prend, et ce qu’il laisse</h2>
<table class="pair">
<thead><tr><th scope="col">Il prend</th><th scope="col">Il laisse</th></tr></thead>
<tbody>
<tr><td>La place et la taille de la personne</td><td>La personne et la photo</td></tr>
<tr><td>La place du titre, sa taille, le nombre de lignes</td><td>Les mots</td></tr>
<tr><td>Les couleurs des lettres, et si elles sont sur un cadre</td><td>Les logos et les dessins</td></tr>
<tr><td>L’emoji, sa place et sa taille</td><td>Les autocollants et les flèches</td></tr>
<tr><td>Clair ou sombre, la lumière colorée à gauche ou à droite, une photo ou une couleur unie derrière</td><td>Tout le reste de l’image</td></tr>
</tbody></table>
<h2>Quand c’est difficile</h2>
<p>Il cherche une personne, un emoji et jusqu’à deux textes. Une image avec trois personnes, dix petits mots ou une écriture à la main se lit mal, et vous déplacez alors les cadres vous-même. Cela prend quelques secondes, et vous voyez le résultat à côté pendant ce temps.</p>
<h2>Est-ce permis ?</h2>
<p>Une composition comme « visage à droite, deux grands mots à gauche » est partagée par des milliers de chaînes. La photo, les dessins et le logo d’une autre chaîne ne sont pas à vous, et Framecut ne les met pas dans votre image.</p>
<p>Ne copiez pas une chaîne entière. YouTube <a href="https://support.google.com/youtube/answer/2801947?hl=fr">interdit</a> les chaînes qui reprennent la photo de profil, la bannière ou les couleurs d’une autre pour qu’on les confonde. C’est notre lecture de la règle, pas un conseil juridique.</p>
<h2>Apprendre, pas répéter</h2>
<ul>
<li><strong>Regardez hors de votre sujet.</strong> Une mise en page d’une chaîne de cuisine peut être neuve pour une vidéo de voyage.</li>
<li><strong>Demandez-vous pourquoi ça marche.</strong> Le grand visage, le mot unique, l’espace vide ? Gardez cela et changez le reste.</li>
<li><strong>Faites-en trois.</strong> YouTube peut tester jusqu’à trois miniatures par vidéo. Trois mises en page différentes apprennent plus que trois couleurs.</li>
</ul>
<h2>Pas d’exemple sous la main ?</h2>
<p>Partez d’un des <a href="{templates}">32 modèles</a>, ou lisez <a href="{travel}">ce que font les grandes chaînes de voyage</a>. À la fin, regardez votre miniature dans l’<a href="{preview}">aperçu</a>.</p>`,
  },
  offline: {
    title: 'Logiciel miniature YouTube gratuit, hors ligne | Framecut',
    desc: 'Un logiciel de miniature YouTube gratuit qui marche sans internet et sans compte, dans le navigateur ou en un seul fichier. Open source, photos chez vous.',
    h1: 'Logiciel de miniature YouTube gratuit, même hors ligne',
    lead: 'Faites vos miniatures YouTube dans l’avion, sous la tente ou avec le wifi lent d’un hôtel. Framecut tourne dans votre navigateur, sans compte, et vos photos ne quittent pas votre appareil.',
    body: `
<h2>Deux façons de travailler sans internet</h2>
<h3>Dans le navigateur</h3>
<p><a href="{app}">Ouvrez l’éditeur</a> une fois et exportez une miniature. Votre navigateur a maintenant tout ce qu’il faut. La prochaine fois, la même adresse s’ouvre sans connexion. Vous pouvez aussi l’installer depuis le menu du navigateur, avec sa propre icône.</p>
<h3>En un seul fichier</h3>
<p>Téléchargez <a href="https://github.com/artfull-boy/framecut/releases/latest">Framecut.html sur GitHub</a>. C’est un fichier d’environ 80 Mo. Mettez-le sur votre ordinateur ou une clé USB et ouvrez-le avec Chrome, Edge, Firefox ou Safari. Il n’y a rien à installer. Le fichier sort avec chaque version, donc le site peut être un peu plus récent.</p>
<h2>Ce qui marche hors ligne</h2>
<p>Tout : le détourage, les 32 modèles, les polices arabes et latines, les emojis, les drapeaux, la carte du monde, vos anciennes miniatures et l’export jusqu’à 3840 × 2160 pixels. Il faut une connexion seulement pour ouvrir le site la première fois, et pour envoyer la miniature finie sur YouTube.</p>
<h2>Sans compte, où sont mes miniatures ?</h2>
<p>Dans votre navigateur, sur votre appareil, avec un historique par jour et des projets par série. Si vous effacez les données du navigateur, elles disparaissent, donc gardez de temps en temps un fichier de sauvegarde. Le même fichier déplace votre travail vers un autre ordinateur.</p>
{saved}
<h2>Vérifiez vous-même</h2>
<p>Coupez le wifi, ajoutez une photo et exportez. Ça marche, parce que rien n’a besoin d’être envoyé. La page contient aussi une règle qui interdit au navigateur de contacter d’autres adresses. Le site compte les visites et mesure sa vitesse, sans cookies. Le fichier téléchargé ne fait même pas cela.</p>
<h2>Open source</h2>
<p>Tout le <a href="https://github.com/artfull-boy/framecut">code est sur GitHub</a> sous licence AGPL 3.0. Vous pouvez le lire, le modifier et l’utiliser gratuitement. Si vous publiez une version modifiée, même comme site web, vous devez publier vos changements aussi. Les polices, les emojis, les photos et les modèles de détourage ont leurs propres licences, et <a href="https://github.com/artfull-boy/framecut/blob/main/THIRD-PARTY.md">cette liste</a> les nomme.</p>
<h2>Une IA qui ne dessine pas</h2>
<p>Framecut utilise l’IA pour une seule chose : décider quels pixels de la photo sont vous, pour enlever l’arrière-plan. Elle tourne sur votre appareil. Elle ne dessine ni visage, ni mains, ni lettres, donc vous vous ressemblez.</p>
<h2>Quand autre chose convient mieux</h2>
<p>Si plusieurs personnes doivent travailler en même temps sur la même image, ou s’il vous faut une grande banque de photos, un service en ligne avec des comptes est un meilleur choix. Framecut est fait pour une personne, avec ses propres photos, qui veut vite une bonne miniature.</p>
<p>Continuez avec les <a href="{templates}">modèles</a>, la page <a href="{shorts}">miniature pour Shorts</a> ou l’outil pour <a href="{resize}">redimensionner une miniature</a>.</p>`,
  },
  travel: {
    title: 'Miniature vlog voyage : 8 idées et nos chiffres | Framecut',
    desc: 'Nous avons regardé 252 miniatures de 21 grandes chaînes YouTube. Seulement 15 % des chaînes voyage et vlog y mettent du texte. Huit idées pour vos vlogs.',
    h1: 'Miniatures de vlog voyage : ce que font les grandes chaînes, et huit idées',
    lead: 'Avant de créer Framecut, nous avons regardé les 252 miniatures les plus récentes de 21 grandes chaînes YouTube et compté ce qu’il y a dessus. Voici le résultat, et huit modèles qui en découlent.',
    body: `
<h2>Ce que nous avons compté</h2>
<dl class="facts">
<div><dt>39 %</dt><dd>de toutes les miniatures ont du texte.</dd></div>
<div><dt>15 %</dt><dd>ont du texte sur les neuf chaînes de voyage et de vlog.</dd></div>
<div><dt>35 %</dt><dd>de la hauteur de l’image : la taille moyenne du plus grand visage.</dd></div>
</dl>
<p>Le principe est presque toujours simple : une personne, un lieu et au plus une ligne courte. Nous avons compté à l’œil en décembre 2026. Cela montre ce que font ces chaînes. Cela ne prouve pas que c’est la raison de leurs vues.</p>
<h2>Huit idées pour votre prochain voyage</h2>
{ideas}
<h2>Montrer le chemin sur une carte</h2>
<p>Une carte répond à « c’est où ? » avant que quelqu’un pose la question. Pour un seul pays, prenez <a href="/app/#t=map">Sur la carte</a> : le pays est rempli de couleur et le drapeau est à côté de vous. Pour un road trip ou un vol, prenez <a href="/app/#t=route">Le trajet</a> : choisissez le départ et l’arrivée, et la ligne se dessine. Laissez de côté les noms de villes, personne ne peut les lire sur un téléphone.</p>
<h2>Cinq choses à vérifier avant de publier</h2>
<ol>
<li>Votre visage est grand et regarde la caméra, ou la chose dont parle la vidéo.</li>
<li>Il y a un seul lieu, et on le reconnaît en une seconde.</li>
<li>Les mots disent quelque chose que le titre de la vidéo ne dit pas déjà.</li>
<li>Le coin en bas à droite est libre, car <a href="{size}">YouTube y affiche la durée</a>.</li>
<li>On la lit encore quand elle est petite comme un timbre.</li>
</ol>
<h2>Tester, pas deviner</h2>
<p>YouTube peut comparer jusqu’à trois miniatures pour une vidéo et montrer laquelle fait regarder le plus longtemps. Faites-les vraiment différentes : un autre visage, un autre lieu ou une autre idée. Trois versions de la même image ne vous apprennent rien.</p>
<p><a href="{app}">Ouvrez l’éditeur</a>, ajoutez une photo de votre voyage, et tous ces modèles se remplissent avec.</p>`,
    ideas: [
      [
        'quiet',
        'Aucun mot',
        'Vous, le lieu et un petit drapeau. Sur les chaînes de voyage que nous avons comptées, c’est le cas normal. Il faut une photo forte et un bon titre de vidéo.',
      ],
      [
        'vlog',
        'Une petite ligne, un grand mot',
        'Le grand mot est le lieu. La petite ligne donne le jour ou l’ambiance. Le jaune reste lisible sur un ciel bleu, la pierre et les rues de nuit.',
      ],
      [
        'behind',
        'Le nom du lieu derrière la tête',
        'Les lettres sont entre vous et la rue. Marche avec les noms courts : Italie, Fès, Tokyo.',
      ],
      ['map', 'Où dans le monde', 'Pour la première vidéo d’un voyage, les frontières et les pays que personne ne sait placer.'],
      ['split', 'Pas cher contre cher', 'Deux photos et deux prix. La question est claire sans une phrase.'],
      [
        'point',
        'Regardez ça',
        'Un cercle rouge autour d’un détail étrange. Seulement quand il y a vraiment quelque chose à voir.',
      ],
      [
        'huge',
        'Vous petit, lieu immense',
        'Pour les montagnes, les déserts et les places. Prenez la photo de loin, avec le corps entier.',
      ],
      [
        'object',
        'La chose trouvée',
        'Un plat, un billet, une facture ou une chambre. L’objet raconte l’histoire et votre visage réagit.',
      ],
    ],
  },
  fonts: {
    title: 'Police arabe pour miniature YouTube : 13 gratuites | Framecut',
    desc: 'Écrivez votre titre une fois et voyez-le dans treize polices arabes gratuites, sur une vraie miniature. Avec des conseils pour rester lisible sur un téléphone.',
    h1: 'Polices arabes pour miniatures YouTube : testez votre titre dans treize d’entre elles',
    lead: 'Écrivez vos mots ci-dessous. Chaque image change pendant que vous tapez. Les treize polices sont gratuites, même pour des vidéos qui vous rapportent de l’argent.',
    word: 'إيطاليا',
    line: 'أول نهار ف',
    use: 'Utiliser ces mots dans l’éditeur',
    list: {
      Changa: ['Changa', 'Droite et compacte. Bien pour la petite ligne, car les mots courts restent lisibles.'],
      Lalezar: ['Lalezar', 'Lourde, ronde et forte, comme une vieille affiche de film. Notre premier choix pour le grand mot.'],
      Alexandria: ['Alexandria', 'Large et moderne. Il lui faut un mot court.'],
      Cairo: ['Cairo', 'La plus familière. Calme, pour les guides de voyage et les explications.'],
      Readex: ['Readex Pro', 'Formes ouvertes et points nets. Facile à lire en tout petit.'],
      Tajawal: ['Tajawal', 'Basse et serrée, pour une ligne plus longue.'],
      Baloo: ['Baloo Bhaijaan 2', 'Douce et sympathique, pour la cuisine et les vlogs de famille.'],
      RubikAr: ['Rubik', 'Carrée avec des coins ronds. Va bien avec des lettres latines.'],
      Marhey: ['Marhey', 'Joueuse, proche de l’écriture à la main.'],
      Kufi: ['Noto Kufi Arabic', 'Géométrique, dans la tradition du coufique. Forte pour l’histoire et l’architecture.'],
      Almarai: ['Almarai', 'Nette et simple, pour un style calme.'],
      Naskh: ['Noto Naskh Arabic', 'Les lettres des livres. Sérieuse et calme, pour les essais et les documentaires.'],
      Playpen: ['Playpen Sans Arabic', 'Une vraie écriture à la main. Pour une note sur une photo ou un titre personnel.'],
    },
    body: `
<h2>Ce qui rend un titre arabe lisible</h2>
<ul>
<li><strong>Prenez la graisse la plus épaisse.</strong> Les traits fins disparaissent quand l’image est petite comme un timbre.</li>
<li><strong>Regardez les points.</strong> Ils distinguent ب de ت et de ث. Si les points touchent les lettres en petit, prenez une autre police.</li>
<li><strong>N’ajoutez jamais d’espace entre les lettres.</strong> Les lettres arabes sont liées, et l’espacement les sépare. Pour allonger un mot, allongez le trait de liaison.</li>
<li><strong>N’écrasez pas.</strong> Un mot trop large demande une taille plus petite ou une police plus étroite, pas une image aplatie.</li>
<li><strong>Utilisez deux tailles.</strong> Une petite ligne et un grand mot. Si les deux ont la même taille, on ne sait pas où commencer.</li>
</ul>
<h2>Allonger un mot</h2>
<p>L’arabe a sa propre façon de remplir une ligne : le trait entre deux lettres liées s’allonge. On l’appelle kashida ou tatweel. Dans Framecut, « Stretch the letters » le fait pour vous et ne sépare jamais les paires comme لا qui doivent rester ensemble.</p>
<h2>Ces polices sont-elles vraiment gratuites ?</h2>
<p>Oui. Les treize sont publiées sous la SIL Open Font License, qui permet l’usage commercial. Vous les trouvez sur <a href="https://fonts.google.com/?subset=arabic">Google Fonts</a>, et elles sont déjà dans l’éditeur. Vous pouvez aussi ajouter votre propre fichier de police.</p>
<p>Ensuite : <a href="{size}">la bonne taille pour une miniature</a>, ou <a href="{travel}">huit idées pour les vlogs de voyage</a>.</p>`,
  },
};
// French puts a space that never breaks in front of : ? ! ; % » and after «
const spaces = v =>
  typeof v === 'string'
    ? v.replace(/ ([:?!;%»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
    : Array.isArray(v)
      ? v.map(spaces)
      : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, spaces(x)]));
export default spaces(fr);
