import { GameId, Language, Sticker } from '../types/game';

export const STICKERS_CATALOG: Sticker[] = [
  {
    id: 'explorer',
    icon: '🧭',
    requiredStars: 0,
    name: {
      'es-VE': 'Explorador Curioso',
      'pt-BR': 'Explorador Curioso',
      'en-US': 'Curious Explorer',
    },
  },
  {
    id: 'memory',
    icon: '🃏',
    requiredStars: 3,
    name: {
      'es-VE': 'Mente Brillante',
      'pt-BR': 'Memória Brilhante',
      'en-US': 'Bright Memory',
    },
  },
  {
    id: 'focus',
    icon: '🔍',
    requiredStars: 6,
    name: {
      'es-VE': 'Ojo de Águila',
      'pt-BR': 'Olhar Atento',
      'en-US': 'Eagle Focus',
    },
  },
  {
    id: 'shapes',
    icon: '🔷',
    requiredStars: 10,
    name: {
      'es-VE': 'Mago de Formas',
      'pt-BR': 'Mestre das Formas',
      'en-US': 'Shape Wizard',
    },
  },
  {
    id: 'maze',
    icon: '🗺️',
    requiredStars: 14,
    name: {
      'es-VE': 'Guía del Laberinto',
      'pt-BR': 'Guia do Labirinto',
      'en-US': 'Maze Pathfinder',
    },
  },
  {
    id: 'letters',
    icon: '🔤',
    requiredStars: 18,
    name: {
      'es-VE': 'Amigo de Letras',
      'pt-BR': 'Amigo das Letras',
      'en-US': 'Letter Friend',
    },
  },
  {
    id: 'counting',
    icon: '🌟',
    requiredStars: 22,
    name: {
      'es-VE': 'Genio de Números',
      'pt-BR': 'Gênio dos Números',
      'en-US': 'Number Genius',
    },
  },
  {
    id: 'champion',
    icon: '👑',
    requiredStars: 28,
    name: {
      'es-VE': 'Súper Campeón',
      'pt-BR': 'Super Campeão',
      'en-US': 'Super Champion',
    },
  },
];

export interface TranslationPack {
  appName: string;
  splashSubtitle: string;
  splashStart: string;
  splashEntering: string;
  welcomeSpeech: string;
  hubGreeting: string;
  hubChoose: string;
  customizeBuddy: string;
  backToMap: string;
  listenAgain: string;
  hintButton: string;
  skipButton: string;
  levelLabel: string;
  starsLabel: string;
  // Praise & Gentle Retry
  praisePhrases: string[];
  gentleRetryPhrases: string[];
  hintSpoken: string;
  sessionCompleteTitle: string;
  sessionCompleteSpeech: string;
  nextAdventure: string;
  // Parent bar & modal
  parentArea: string;
  modeAdhdShort: string;
  modeStandardShort: string;
  modeAdhdTitle: string;
  modeAdhdDesc: string;
  modeStandardTitle: string;
  modeStandardDesc: string;
  sensoryControlsTitle: string;
  musicToggle: string;
  sfxToggle: string;
  voiceToggle: string;
  reducedMotionToggle: string;
  screenTimeLabel: string;
  progressTitle: string;
  stickerAlbumTitle: string;
  resetProgress: string;
  resetConfirm: string;
  closeButton: string;
  // Rest screen
  restTitle: string;
  restMessage: string;
  restParentPrompt: string;
  restRenewBtn: string;
  restHoldHint: string;
  // TV hints (never shown on touch!)
  tvNavHint: string;
  tvMazeHint: string;
  // Language switch announcement
  langSwitched: string;
  // Game cards in Hub
  games: Record<
    GameId,
    {
      title: string;
      shortDesc: string;
      voiceIntro: string;
      badge: string;
    }
  >;
  // Character Customizer
  charModalTitle: string;
  charWho: string;
  charColor: string;
  charHat: string;
  charReady: string;
  // Specific game texts
  memory: {
    promptPairs: (pairs: number) => string;
    matchedPair: (name: string) => string;
    levelSimple: string;
    levelMedium: string;
    levelAdventure: string;
  };
  attention: {
    oddOneOutPrompt: string;
    findAllPrompt: (count: number, itemName: string) => string;
    simonWatchPrompt: string;
    simonRepeatPrompt: string;
    remainingFound: (found: number, total: number) => string;
    modeOdd: string;
    modeMatch: string;
    modeSequence: string;
  };
  shapes: {
    tapPrompt: (shapeDesc: string) => string;
    fitPrompt: (shapeDesc: string) => string;
    fitHelperTouch: string;
    fitHelperTv: string;
    selectedShape: (name: string) => string;
    modeTap: string;
    modeFit: string;
  };
  maze: {
    prompt: string;
    levelSimple: string;
    levelMedium: string;
    levelAdventure: string;
    starCollected: string;
    goalReached: string;
    touchTip: string;
  };
  letters: {
    vowelsTab: string;
    consonants1Tab: string;
    consonants2Tab: string;
    consonants3Tab: string;
    promptVowel: (char: string, word: string) => string;
    promptConsonant: (char: string, word: string) => string;
  };
  counting: {
    promptTap: (target: number, itemPlural: string) => string;
    promptPickNumber: (itemPlural: string) => string;
    howMany: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationPack> = {
  'es-VE': {
    appName: 'Mundo Kids',
    splashSubtitle: 'Juegos tranquilos e inclusivos para niños de 4 a 8 años',
    splashStart: '¡Empezar a Jugar!',
    splashEntering: 'Abriendo tu mundo...',
    welcomeSpeech: '¡Hola! ¡Qué fino verte en Mundo Kids! Elige un juego para empezar.',
    hubGreeting: '¡Hola, explorador!',
    hubChoose: '¿Qué jugamos hoy?',
    customizeBuddy: 'Mi Amigo',
    backToMap: 'Mapa',
    listenAgain: 'Escuchar',
    hintButton: 'Pista',
    skipButton: 'Otra',
    levelLabel: 'Nivel',
    starsLabel: 'Estrellas',
    praisePhrases: [
      '¡Qué fino! ¡Lo lograste!',
      '¡Chévere! ¡Lo hiciste súper bien!',
      '¡Buenísimo! ¡Eres genial!',
      '¡Bravísimo! ¡Una estrella para ti!',
    ],
    gentleRetryPhrases: [
      '¡Casi! Vamos a intentarlo de nuevo.',
      '¡Tranquilo! Prueba otra vez, tú puedes.',
      '¡Muy cerca! Mira bien y vuelve a intentar.',
    ],
    hintSpoken: '¡Mira el brillo dorado! Ahí está la pista.',
    sessionCompleteTitle: '¡Ronda Completada!',
    sessionCompleteSpeech: '¡Chévere! ¡Completaste toda la ronda! ¡Vamos al siguiente nivel!',
    nextAdventure: 'Siguiente Nivel',
    parentArea: 'Padres',
    modeAdhdShort: 'Modo Foco (TDAH)',
    modeStandardShort: 'Modo Aventura',
    modeAdhdTitle: 'Modo Foco / TDAH (Calmo)',
    modeAdhdDesc:
      'Menos estímulos visuales, colores pasteles, rondas cortas de 3 pasos y pista automática amable tras 2 intentos.',
    modeStandardTitle: 'Modo Padrón (Aventura Completa)',
    modeStandardDesc:
      'Animaciones vivas, confeti al celebrar, rondas de 5 pasos y desafíos progresivos completos.',
    sensoryControlsTitle: 'Controles Sensoriales Rápidos',
    musicToggle: 'Música suave',
    sfxToggle: 'Sonidos',
    voiceToggle: 'Voz guiada',
    reducedMotionToggle: 'Movimiento suave',
    screenTimeLabel: 'Tiempo de pantalla',
    progressTitle: 'Progreso por Actividad',
    stickerAlbumTitle: 'Álbum de Figuras y Logros',
    resetProgress: 'Reiniciar progreso',
    resetConfirm: '¿Seguro que deseas reiniciar las estrellas y niveles?',
    closeButton: 'Volver al Juego',
    restTitle: '¡Hora de descansar los ojos!',
    restMessage: 'Jugaste súper chévere hoy. Toma un vasito de agua, estira los brazos y descansa un ratico.',
    restParentPrompt: 'Padres: elijan más tiempo para continuar',
    restRenewBtn: 'Renovar tiempo',
    restHoldHint: 'Toca una opción de tiempo para desbloquear',
    tvNavHint: 'Control TV: Flechas ◀ ▶ ▲ ▼ para mover • OK para elegir • Atrás para el mapa',
    tvMazeHint: 'Control TV: Usa las flechas ◀ ▶ ▲ ▼ para caminar por el laberinto',
    langSwitched: '¡Español de Venezuela activado! ¡Qué chévere!',
    games: {
      memory: {
        title: 'Memoria',
        shortDesc: 'Encuentra las parejas',
        voiceIntro: 'Juego de Memoria. ¡Encuentra las cartas iguales!',
        badge: 'Cartas',
      },
      attention: {
        title: 'Atención y Foco',
        shortDesc: 'Mira bien y descubre',
        voiceIntro: 'Juego de Atención y Foco. ¡Observa con calma y encuentra!',
        badge: 'Foco',
      },
      shapes: {
        title: 'Formas y Colores',
        shortDesc: 'Toca y encaja figuras',
        voiceIntro: 'Juego de Formas y Colores. ¡Reconoce y encaja cada figura!',
        badge: '3D + Encaje',
      },
      maze: {
        title: 'Laberintos',
        shortDesc: 'Llega hasta el tesoro',
        voiceIntro: 'Laberintos Divertidos. ¡Guía a tu amigo hasta el premio!',
        badge: 'Caminos',
      },
      letters: {
        title: 'Letras y Animales',
        shortDesc: 'Vocales y consonantes',
        voiceIntro: 'Letras con Animales. ¡Aprende vocales y consonantes!',
        badge: 'A-B-C',
      },
      counting: {
        title: 'Contar Estrellas',
        shortDesc: 'Cuenta 1, 2, 3...',
        voiceIntro: 'Juego de Conteo. ¡Cuenta conmigo uno, dos, tres!',
        badge: '1-2-3',
      },
    },
    charModalTitle: 'Elige tu Amigo Explorador',
    charWho: 'Personaje',
    charColor: 'Color favorito',
    charHat: 'Sombrero',
    charReady: '¡Listo para jugar!',
    memory: {
      promptPairs: (pairs) => `Encuentra las ${pairs} parejas iguales`,
      matchedPair: (name) => `¡Qué fino! ¡Pareja de ${name}!`,
      levelSimple: 'Fácil (2×2)',
      levelMedium: 'Medio (2×3)',
      levelAdventure: 'Aventura (3×4)',
    },
    attention: {
      oddOneOutPrompt: 'Toca la figura que es diferente',
      findAllPrompt: (count, itemName) => `Toca los ${count} que son iguales a: ${itemName}`,
      simonWatchPrompt: 'Mira y escucha las luces musicales...',
      simonRepeatPrompt: '¡Tu turno! Repite el orden de las luces',
      remainingFound: (found, total) => `${found} de ${total}`,
      modeOdd: 'El diferente',
      modeMatch: 'Todos iguales',
      modeSequence: 'Secuencia',
    },
    shapes: {
      tapPrompt: (desc) => `Toca ${desc}`,
      fitPrompt: (desc) => `Encaja ${desc} en su sombra`,
      fitHelperTouch: 'Arrastra o toca la figura y luego su sombra',
      fitHelperTv: 'Elige la figura con OK y luego su sombra',
      selectedShape: (name) => `${name} elegido. Ahora toca su sombra.`,
      modeTap: 'Tocar forma',
      modeFit: 'Encajar sombra',
    },
    maze: {
      prompt: 'Guía a tu amigo por el camino hasta la meta',
      levelSimple: 'Camino Corto',
      levelMedium: 'Camino Medio',
      levelAdventure: 'Gran Aventura',
      starCollected: '¡Estrella recogida!',
      goalReached: '¡Chévere! ¡Llegaste a la meta!',
      touchTip: 'Desliza el dedo, toca el camino o usa las flechas',
    },
    letters: {
      vowelsTab: 'Vocales',
      consonants1Tab: 'Letras 1',
      consonants2Tab: 'Letras 2',
      consonants3Tab: 'Letras 3',
      promptVowel: (char, word) => `Toca la vocal ${char} de ${word}`,
      promptConsonant: (char, word) => `Toca la letra ${char} de ${word}`,
    },
    counting: {
      promptTap: (target, itemPlural) => `Toca ${target} ${itemPlural} para contar`,
      promptPickNumber: (itemPlural) => `¿Cuántos ${itemPlural} hay? Toca el número`,
      howMany: '¿Cuántos hay?',
    },
  },

  'pt-BR': {
    appName: 'Mundo Kids',
    splashSubtitle: 'Jogos calmos e inclusivos para crianças de 4 a 8 anos',
    splashStart: 'Começar a Brincar!',
    splashEntering: 'Abrindo seu mundo...',
    welcomeSpeech: 'Olá! Bem-vindo ao Mundo Kids! Escolha uma brincadeira para começar.',
    hubGreeting: 'Olá, explorador!',
    hubChoose: 'O que vamos brincar hoje?',
    customizeBuddy: 'Meu Amigo',
    backToMap: 'Mapa',
    listenAgain: 'Ouvir',
    hintButton: 'Dica',
    skipButton: 'Outra',
    levelLabel: 'Nível',
    starsLabel: 'Estrelas',
    praisePhrases: [
      'Muito bem! Você conseguiu!',
      'Parabéns! Isso aí!',
      'Incrível! Você arrasou!',
      'Show! Mais uma estrela para você!',
    ],
    gentleRetryPhrases: [
      'Quase! Vamos tentar de novo.',
      'Tudo bem! Tente outra vez, você consegue.',
      'Bem pertinho! Olhe com calma e tente de novo.',
    ],
    hintSpoken: 'Olha o brilho dourado! Essa é a dica mágica.',
    sessionCompleteTitle: 'Rodada Completa!',
    sessionCompleteSpeech: 'Parabéns! Você completou toda a rodada! Vamos para o próximo nível!',
    nextAdventure: 'Próximo Nível',
    parentArea: 'Pais',
    modeAdhdShort: 'Modo Foco (TDAH)',
    modeStandardShort: 'Modo Aventura',
    modeAdhdTitle: 'Modo Foco / TDAH (Calmo)',
    modeAdhdDesc:
      'Menos distrações visuais, cores pastéis, rodadas curtas de 3 passos e dica luminosa automática após 2 tentativas.',
    modeStandardTitle: 'Modo Padrão (Aventura Completa)',
    modeStandardDesc:
      'Animações mais vivas, confete nas conquistas, rodadas de 5 passos e desafios progressivos completos.',
    sensoryControlsTitle: 'Controles Sensoriais Rápidos',
    musicToggle: 'Música calma',
    sfxToggle: 'Efeitos',
    voiceToggle: 'Narração por voz',
    reducedMotionToggle: 'Movimento reduzido',
    screenTimeLabel: 'Tempo de tela',
    progressTitle: 'Progresso por Atividade',
    stickerAlbumTitle: 'Álbum de Figurinhas e Conquistas',
    resetProgress: 'Zerar progresso',
    resetConfirm: 'Deseja realmente zerar as estrelas e níveis salvos?',
    closeButton: 'Voltar ao Jogo',
    restTitle: 'Hora de descansar os olhos!',
    restMessage: 'Você brincou muito bem hoje! Vamos beber água, alongar os braços e descansar um pouquinho.',
    restParentPrompt: 'Pais: escolham mais tempo para continuar',
    restRenewBtn: 'Renovar tempo',
    restHoldHint: 'Toque em um tempo abaixo para desbloquear',
    tvNavHint: 'Controle TV: Setas ◀ ▶ ▲ ▼ para navegar • OK para escolher • Voltar para o mapa',
    tvMazeHint: 'Controle TV: Use as setas ◀ ▶ ▲ ▼ para caminhar pelo labirinto',
    langSwitched: 'Português do Brasil ativado! Muito bem!',
    games: {
      memory: {
        title: 'Memória',
        shortDesc: 'Encontre os pares',
        voiceIntro: 'Jogo da Memória. Encontre as cartas iguais!',
        badge: 'Cartas',
      },
      attention: {
        title: 'Atenção e Foco',
        shortDesc: 'Observe e descubra',
        voiceIntro: 'Jogo de Atenção e Foco. Olhe com calma e descubra!',
        badge: 'Foco',
      },
      shapes: {
        title: 'Formas e Cores',
        shortDesc: 'Toque e encaixe',
        voiceIntro: 'Figuras, Cores e Formas. Encontre e encaixe cada forma!',
        badge: '3D + Encaixe',
      },
      maze: {
        title: 'Labirintos',
        shortDesc: 'Chegue ao tesouro',
        voiceIntro: 'Labirintos Divertidos. Leve seu amigo até o prêmio!',
        badge: 'Caminhos',
      },
      letters: {
        title: 'Letras e Animais',
        shortDesc: 'Vogais e consoantes',
        voiceIntro: 'Letras com Animais. Aprenda vogais e consoantes!',
        badge: 'A-B-C',
      },
      counting: {
        title: 'Contar Estrelas',
        shortDesc: 'Conte 1, 2, 3...',
        voiceIntro: 'Jogo de Contagem. Conte comigo um, dois, três!',
        badge: '1-2-3',
      },
    },
    charModalTitle: 'Escolha seu Amigo Explorador',
    charWho: 'Personagem',
    charColor: 'Cor favorita',
    charHat: 'Chapéu',
    charReady: 'Pronto para brincar!',
    memory: {
      promptPairs: (pairs) => `Encontre os ${pairs} pares iguais`,
      matchedPair: (name) => `Muito bem! Par de ${name}!`,
      levelSimple: 'Fácil (2×2)',
      levelMedium: 'Médio (2×3)',
      levelAdventure: 'Aventura (3×4)',
    },
    attention: {
      oddOneOutPrompt: 'Toque na figura diferente',
      findAllPrompt: (count, itemName) => `Toque nos ${count} iguais ao modelo: ${itemName}`,
      simonWatchPrompt: 'Veja e ouça a sequência musical...',
      simonRepeatPrompt: 'Sua vez! Repita a ordem das luzes',
      remainingFound: (found, total) => `${found} de ${total}`,
      modeOdd: 'O diferente',
      modeMatch: 'Todos iguais',
      modeSequence: 'Sequência',
    },
    shapes: {
      tapPrompt: (desc) =>
        desc.startsWith('o ')
          ? `Toque no ${desc.slice(2)}`
          : desc.startsWith('a ')
            ? `Toque na ${desc.slice(2)}`
            : `Toque em ${desc}`,
      fitPrompt: (desc) => `Encaixe ${desc} na sombra certa`,
      fitHelperTouch: 'Arraste ou toque na forma e depois na sombra',
      fitHelperTv: 'Escolha a forma com OK e depois a sombra',
      selectedShape: (name) => `${name} escolhido. Agora toque na sombra.`,
      modeTap: 'Tocar forma',
      modeFit: 'Encaixar sombra',
    },
    maze: {
      prompt: 'Leve seu amigo pelo caminho até a chegada',
      levelSimple: 'Caminho Curto',
      levelMedium: 'Caminho Médio',
      levelAdventure: 'Grande Aventura',
      starCollected: 'Mais uma estrela!',
      goalReached: 'Parabéns! Você chegou ao tesouro!',
      touchTip: 'Arraste o dedo, toque no caminho ou use as setas',
    },
    letters: {
      vowelsTab: 'Vogais',
      consonants1Tab: 'Letras 1',
      consonants2Tab: 'Letras 2',
      consonants3Tab: 'Letras 3',
      promptVowel: (char, word) => `Toque na vogal ${char} de ${word}`,
      promptConsonant: (char, word) => `Toque na letra ${char} de ${word}`,
    },
    counting: {
      promptTap: (target, itemPlural) => `Toque em ${target} ${itemPlural} para contar`,
      promptPickNumber: (itemPlural) => `Quantos ${itemPlural} há aqui? Toque no número`,
      howMany: 'Quantos são?',
    },
  },

  'en-US': {
    appName: 'Mundo Kids',
    splashSubtitle: 'Calm, inclusive educational play for ages 4 to 8',
    splashStart: 'Start Playing!',
    splashEntering: 'Opening your world...',
    welcomeSpeech: 'Hi there! Welcome to Mundo Kids! Pick a game to play.',
    hubGreeting: 'Hi, Explorer!',
    hubChoose: 'What shall we play today?',
    customizeBuddy: 'My Buddy',
    backToMap: 'Map',
    listenAgain: 'Listen',
    hintButton: 'Hint',
    skipButton: 'Next',
    levelLabel: 'Level',
    starsLabel: 'Stars',
    praisePhrases: [
      'Awesome! You did it!',
      'Great job! Way to go!',
      'Fantastic! You are a star!',
      'Yay! A shiny star for you!',
    ],
    gentleRetryPhrases: [
      'Almost! Let us try again.',
      'You are so close! Give it another try.',
      'Take your time and try once more!',
    ],
    hintSpoken: 'Look for the golden glow! That is your hint.',
    sessionCompleteTitle: 'Round Complete!',
    sessionCompleteSpeech: 'Awesome! You finished the whole round! Let us try the next level!',
    nextAdventure: 'Next Level',
    parentArea: 'Parents',
    modeAdhdShort: 'Focus Mode (ADHD)',
    modeStandardShort: 'Adventure Mode',
    modeAdhdTitle: 'Focus / ADHD Mode (Calm)',
    modeAdhdDesc:
      'Lower visual stimulation, soft pastel palette, short 3-step rounds, and automatic glowing hint after 2 tries.',
    modeStandardTitle: 'Standard Mode (Full Adventure)',
    modeStandardDesc:
      'Livelier animations, celebration confetti, 5-step rounds, and full progressive challenges.',
    sensoryControlsTitle: 'Quick Sensory Controls',
    musicToggle: 'Calm music',
    sfxToggle: 'Sound effects',
    voiceToggle: 'Voice narration',
    reducedMotionToggle: 'Reduced motion',
    screenTimeLabel: 'Screen time',
    progressTitle: 'Activity Progress',
    stickerAlbumTitle: 'Sticker & Achievement Album',
    resetProgress: 'Reset progress',
    resetConfirm: 'Are you sure you want to reset stars and levels?',
    closeButton: 'Back to Game',
    restTitle: 'Time to rest your eyes!',
    restMessage: 'You played wonderfully today! Let us drink some water, stretch, and take a cozy break.',
    restParentPrompt: 'Parents: choose more time to continue',
    restRenewBtn: 'Add more time',
    restHoldHint: 'Tap a time option below to unlock',
    tvNavHint: 'TV Remote: Arrows ◀ ▶ ▲ ▼ to move • OK to select • Back for Map',
    tvMazeHint: 'TV Remote: Use arrows ◀ ▶ ▲ ▼ to walk through the maze',
    langSwitched: 'English mode ready! Awesome!',
    games: {
      memory: {
        title: 'Memory Match',
        shortDesc: 'Find matching pairs',
        voiceIntro: 'Memory Match. Flip cards and find the pairs!',
        badge: 'Cards',
      },
      attention: {
        title: 'Focus & Spot',
        shortDesc: 'Look closely & match',
        voiceIntro: 'Focus and Attention. Look closely and spot the match!',
        badge: 'Focus',
      },
      shapes: {
        title: 'Shapes & Colors',
        shortDesc: 'Tap & match shadows',
        voiceIntro: 'Shapes and Colors. Tap and fit each friendly shape!',
        badge: '3D + Fit',
      },
      maze: {
        title: 'Fun Mazes',
        shortDesc: 'Reach the treasure',
        voiceIntro: 'Fun Mazes. Guide your buddy to the treasure!',
        badge: 'Paths',
      },
      letters: {
        title: 'Animal Letters',
        shortDesc: 'Vowels & consonants',
        voiceIntro: 'Animal Letters. Learn vowels and consonants with cute animals!',
        badge: 'A-B-C',
      },
      counting: {
        title: 'Star Counting',
        shortDesc: 'Count 1, 2, 3...',
        voiceIntro: 'Star Counting. Count with me one, two, three!',
        badge: '1-2-3',
      },
    },
    charModalTitle: 'Pick Your Explorer Buddy',
    charWho: 'Buddy',
    charColor: 'Favorite color',
    charHat: 'Hat',
    charReady: 'Ready to play!',
    memory: {
      promptPairs: (pairs) => `Find all ${pairs} matching pairs`,
      matchedPair: (name) => `Great job! You matched ${name}!`,
      levelSimple: 'Easy (2×2)',
      levelMedium: 'Medium (2×3)',
      levelAdventure: 'Adventure (3×4)',
    },
    attention: {
      oddOneOutPrompt: 'Tap the one that is different',
      findAllPrompt: (count, itemName) => `Tap all ${count} that match: ${itemName}`,
      simonWatchPrompt: 'Watch and listen to the musical lights...',
      simonRepeatPrompt: 'Your turn! Repeat the light order',
      remainingFound: (found, total) => `${found} of ${total}`,
      modeOdd: 'Odd One Out',
      modeMatch: 'Find All',
      modeSequence: 'Sequence',
    },
    shapes: {
      tapPrompt: (desc) => `Tap ${desc}`,
      fitPrompt: (desc) => `Fit ${desc} into its shadow`,
      fitHelperTouch: 'Drag or tap the shape, then tap its shadow',
      fitHelperTv: 'Pick the shape with OK, then pick its shadow',
      selectedShape: (name) => `${name} selected. Now tap its shadow.`,
      modeTap: 'Tap Shape',
      modeFit: 'Match Shadow',
    },
    maze: {
      prompt: 'Guide your buddy along the path to the goal',
      levelSimple: 'Short Path',
      levelMedium: 'Medium Path',
      levelAdventure: 'Big Adventure',
      starCollected: 'Star collected!',
      goalReached: 'Awesome! You reached the treasure!',
      touchTip: 'Drag your finger, tap the path, or use the arrows',
    },
    letters: {
      vowelsTab: 'Vowels',
      consonants1Tab: 'Letters 1',
      consonants2Tab: 'Letters 2',
      consonants3Tab: 'Letters 3',
      promptVowel: (char, word) => `Tap vowel ${char} for ${word}`,
      promptConsonant: (char, word) => `Tap letter ${char} for ${word}`,
    },
    counting: {
      promptTap: (target, itemPlural) => `Tap ${target} ${itemPlural} to count`,
      promptPickNumber: (itemPlural) => `How many ${itemPlural} are here? Tap the number`,
      howMany: 'How many?',
    },
  },
};

export function pickRandom<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}
