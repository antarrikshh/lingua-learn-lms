
/*
  Lingua Learn - Mini LMS
  Frontend-only implementation using HTML, CSS, JavaScript, and localStorage.
*/

function addRipple(element, event) {
  const rect = element.getBoundingClientRect();
  const x = (event.clientX ?? rect.left + rect.width / 2) - rect.left;
  const y = (event.clientY ?? rect.top + rect.height / 2) - rect.top;
  const size = Math.max(rect.width, rect.height) * 1.5;
  const wave = document.createElement('span');
  wave.className = 'ripple-wave';
  wave.style.cssText = `width:${size}px;height:${size}px;left:${x - size / 2}px;top:${y - size / 2}px`;
  element.appendChild(wave);
  wave.addEventListener('animationend', () => wave.remove(), { once: true });
}

function launchConfetti() {
  const colors = ['#3b7dff', '#80bcff', '#ffce47', '#ff7db3', '#5cdd8b'];
  for (let i = 0; i < 60; i += 1) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    const duration = 900 + Math.random() * 1000;
    piece.style.cssText = `left:${Math.random() * 100}vw;top:0;width:${6 + Math.random() * 8}px;height:${6 + Math.random() * 8}px;background:${colors[Math.floor(Math.random() * colors.length)]};animation-duration:${duration}ms;animation-delay:${Math.random() * 300}ms`;
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), duration + 600);
  }
}

function setFeedback(element, text) {
  element.classList.add('updating');
  setTimeout(() => {
    element.textContent = text;
    element.classList.remove('updating');
  }, 140);
}

class LinguaLearnLMS {
  constructor() {
    this.keys = {
      users: 'lingua_learn_users_v2',
      session: 'lingua_learn_session_v2',
      data: 'lingua_learn_data_v2',
      scores: 'lingua_learn_scores_v2',
      progress: 'lingua_learn_progress_v2',
      streak: 'lingua_learn_streak_v2'
    };

    this.difficultyConfig = {
      easy: { label: 'Easy', time: 25, points: 10 },
      medium: { label: 'Medium', time: 18, points: 15 },
      hard: { label: 'Hard', time: 12, points: 20 }
    };

    this.state = {
      currentScreen: 'auth',
      currentUser: null,
      loginRole: 'student',
      selectedLanguageId: null,
      selectedLessonId: null,
      selectedDifficulty: 'medium',
      quizQuestions: [],
      currentQuestionIndex: 0,
      selectedOption: null,
      correctAnswers: 0,
      incorrectAnswers: 0,
      timerId: null,
      timeLeft: this.difficultyConfig.medium.time
    };

    this.draftQuestions = [];
    this.audioContext = null;

    this.elements = this.getElements();

    this.bootstrapData();
    this.bindEvents();
    this.setLoginRole('student');
    this.restoreSession();
  }

  getElements() {
    return {
      screens: document.querySelectorAll('.screen'),
      topbarTitle: document.getElementById('topbar-title'),
      logoutBtn: document.getElementById('logout-btn'),
      globalMessage: document.getElementById('global-message'),

      showLoginBtn: document.getElementById('show-login-btn'),
      showSignupBtn: document.getElementById('show-signup-btn'),
      loginForm: document.getElementById('login-form'),
      signupForm: document.getElementById('signup-form'),
      loginUsername: document.getElementById('login-username'),
      loginRoleGroup: document.getElementById('login-role-group'),
      adminLoginNote: document.getElementById('admin-login-note'),
      authMessage: document.getElementById('auth-message'),

      userDashboardTitle: document.getElementById('user-dashboard-title'),
      userStreak: document.getElementById('user-streak'),
      userBadge: document.getElementById('user-badge'),
      userProgress: document.getElementById('user-progress'),
      userLanguageList: document.getElementById('user-language-list'),
      userAttemptList: document.getElementById('user-attempt-list'),

      lessonLanguageTag: document.getElementById('lesson-language-tag'),
      lessonTitle: document.getElementById('lesson-title'),
      lessonDescription: document.getElementById('lesson-description'),
      lessonContent: document.getElementById('lesson-content'),
      lessonExamples: document.getElementById('lesson-examples'),
      lessonTips: document.getElementById('lesson-tips'),
      difficultyOptions: document.getElementById('difficulty-options'),
      startQuizBtn: document.getElementById('start-quiz-btn'),
      backToDashboardBtn: document.getElementById('back-to-dashboard-btn'),

      backToLessonBtn: document.getElementById('back-to-lesson-btn'),
      quizLessonTag: document.getElementById('quiz-lesson-tag'),
      quizCounter: document.getElementById('quiz-counter'),
      quizDifficultyTag: document.getElementById('quiz-difficulty-tag'),
      timerValue: document.getElementById('timer-value'),
      timerPill: document.querySelector('.timer-pill'),
      quizProgressFill: document.getElementById('quiz-progress-fill'),
      feedbackText: document.getElementById('feedback-text'),
      questionText: document.getElementById('question-text'),
      optionList: document.getElementById('option-list'),
      answerExplanation: document.getElementById('answer-explanation'),
      nextBtn: document.getElementById('next-btn'),

      backToDashboardFromResultBtn: document.getElementById('back-to-dashboard-from-result-btn'),
      finalScore: document.getElementById('final-score'),
      resultTitle: document.getElementById('result-title'),
      resultSummary: document.getElementById('result-summary'),
      correctCount: document.getElementById('correct-count'),
      accuracyText: document.getElementById('accuracy-text'),
      resultBadge: document.getElementById('result-badge'),
      resultLanguageLine: document.getElementById('result-language-line'),
      resultProgressFill: document.getElementById('result-progress-fill'),
      resultProgressText: document.getElementById('result-progress-text'),
      improvementText: document.getElementById('improvement-text'),
      retryBtn: document.getElementById('retry-btn'),
      goDashboardBtn: document.getElementById('go-dashboard-btn'),
      resultHero: document.getElementById('result-hero'),
      scoreRing: document.querySelector('.score-ring'),

      adminLanguageCount: document.getElementById('admin-language-count'),
      adminLessonCount: document.getElementById('admin-lesson-count'),
      adminQuestionCount: document.getElementById('admin-question-count'),
      adminLanguageList: document.getElementById('admin-language-list'),
      adminLanguageName: document.getElementById('admin-language-name'),
      adminLanguageDescription: document.getElementById('admin-language-description'),
      addLanguageBtn: document.getElementById('add-language-btn'),
      adminLessonLanguage: document.getElementById('admin-lesson-language'),
      adminLessonTitle: document.getElementById('admin-lesson-title'),
      adminLessonDescription: document.getElementById('admin-lesson-description'),
      adminLessonContent: document.getElementById('admin-lesson-content'),
      adminLessonExamples: document.getElementById('admin-lesson-examples'),
      adminLessonTips: document.getElementById('admin-lesson-tips'),
      adminQuestionText: document.getElementById('admin-question-text'),
      adminOptionA: document.getElementById('admin-option-a'),
      adminOptionB: document.getElementById('admin-option-b'),
      adminOptionC: document.getElementById('admin-option-c'),
      adminOptionD: document.getElementById('admin-option-d'),
      adminCorrectAnswer: document.getElementById('admin-correct-answer'),
      adminQuestionDifficulty: document.getElementById('admin-question-difficulty'),
      adminQuestionExplanation: document.getElementById('admin-question-explanation'),
      addQuestionBtn: document.getElementById('add-question-btn'),
      draftQuestionList: document.getElementById('draft-question-list'),
      saveLessonBtn: document.getElementById('save-lesson-btn')
    };
  }

  bootstrapData() {
    if (!localStorage.getItem(this.keys.users)) {
      this.setJSON(this.keys.users, []);
    }
    if (!localStorage.getItem(this.keys.data)) {
      this.setJSON(this.keys.data, this.getDefaultData());
    }
    if (!localStorage.getItem(this.keys.scores)) {
      this.setJSON(this.keys.scores, []);
    }
    if (!localStorage.getItem(this.keys.progress)) {
      this.setJSON(this.keys.progress, {});
    }
    if (!localStorage.getItem(this.keys.streak)) {
      this.setJSON(this.keys.streak, {});
    }
  }

  getDefaultData() {
    return {
      languages: [
        {
          id: 'english',
          name: 'English',
          description: 'Daily communication and vocabulary.',
          lessons: [
            {
              id: 'english_greetings',
              title: 'Greetings and Introductions',
              description: 'Learn how to greet people in common situations.',
              content: 'Greetings help you start conversations politely. Use formal greetings for teachers or seniors and casual greetings for friends.',
              examples: ['Hello, how are you?', 'Good morning!', 'Nice to meet you.'],
              tips: 'Say greetings with a smile and clear pronunciation.',
              difficulty: 'easy',
              questions: [
                { id: 'eg1', text: 'Which phrase is a morning greeting?', options: ['Good night', 'Good morning', 'See you', 'Take care'], answer: 'Good morning', explanation: 'Good morning is used before noon.', difficulty: 'easy' },
                { id: 'eg2', text: 'Choose the best introduction sentence.', options: ['Myself Rahul', 'I am Rahul', 'Rahul this', 'It Rahul'], answer: 'I am Rahul', explanation: 'I am Rahul is grammatically clear and natural.', difficulty: 'easy' },
                { id: 'eg3', text: 'Which phrase is polite for first meeting?', options: ['What up', 'Yo bro', 'Nice to meet you', 'Bye now'], answer: 'Nice to meet you', explanation: 'It is a formal and respectful phrase.', difficulty: 'medium' },
                { id: 'eg4', text: 'What is a correct response to "How are you?"', options: ['I am fine', 'Table', 'Tomorrow', 'Blue'], answer: 'I am fine', explanation: 'I am fine is a meaningful response.', difficulty: 'easy' },
                { id: 'eg5', text: 'Which is a farewell phrase?', options: ['See you later', 'Good morning', 'My name is', 'Excuse me'], answer: 'See you later', explanation: 'See you later is used when leaving.', difficulty: 'medium' }
              ]
            },
            {
              id: 'english_verbs',
              title: 'Basic Verbs',
              description: 'Understand present tense verb usage.',
              content: 'Verbs show action. In present tense, singular subjects often take verb+s: He plays, She studies.',
              examples: ['I read books.', 'She writes emails.', 'They play football.'],
              tips: 'Check subject-verb agreement in every sentence.',
              difficulty: 'medium',
              questions: [
                { id: 'ev1', text: 'Choose the correct sentence.', options: ['She go to school', 'She goes to school', 'She going school', 'She gone school'], answer: 'She goes to school', explanation: 'She is singular, so the verb becomes goes.', difficulty: 'medium' },
                { id: 'ev2', text: 'Pick the correct verb: They ___ cricket.', options: ['plays', 'play', 'playing', 'is play'], answer: 'play', explanation: 'They takes plural verb form play.', difficulty: 'easy' },
                { id: 'ev3', text: 'Past tense of walk is', options: ['walked', 'walks', 'walking', 'walker'], answer: 'walked', explanation: 'Regular verbs often add -ed for past tense.', difficulty: 'easy' },
                { id: 'ev4', text: 'Choose the correct sentence.', options: ['He eat rice', 'He eats rice', 'He eating rice', 'He eaten rice'], answer: 'He eats rice', explanation: 'He takes eats in present simple.', difficulty: 'medium' },
                { id: 'ev5', text: 'Which sentence is incorrect?', options: ['I read daily', 'She writes daily', 'They reads daily', 'We study daily'], answer: 'They reads daily', explanation: 'They should use read, not reads.', difficulty: 'hard' }
              ]
            }
          ]
        },
        {
          id: 'spanish',
          name: 'Spanish',
          description: 'Useful words for travel and daily life.',
          lessons: [
            {
              id: 'spanish_basics',
              title: 'Basic Expressions',
              description: 'Start with common words and phrases.',
              content: 'Spanish has simple expressions for daily use. Practice common words first for quick conversation confidence.',
              examples: ['Hola = Hello', 'Gracias = Thank you', 'Por favor = Please'],
              tips: 'Practice with audio pronunciation every day.',
              difficulty: 'easy',
              questions: [
                { id: 'sb1', text: 'What does "Gracias" mean?', options: ['Please', 'Thanks', 'Sorry', 'Night'], answer: 'Thanks', explanation: 'Gracias means thank you.', difficulty: 'easy' },
                { id: 'sb2', text: 'Spanish for "Please" is', options: ['Adios', 'Hola', 'Por favor', 'De nada'], answer: 'Por favor', explanation: 'Por favor means please.', difficulty: 'easy' },
                { id: 'sb3', text: 'What does "Adios" mean?', options: ['Hello', 'Goodbye', 'Friend', 'Book'], answer: 'Goodbye', explanation: 'Adios is used while leaving.', difficulty: 'easy' },
                { id: 'sb4', text: 'Choose the greeting.', options: ['Casa', 'Hola', 'Leche', 'Escuela'], answer: 'Hola', explanation: 'Hola means hello.', difficulty: 'easy' },
                { id: 'sb5', text: '"De nada" is used as', options: ['Thank you', 'Welcome response', 'Good night', 'Question'], answer: 'Welcome response', explanation: 'De nada means you are welcome.', difficulty: 'medium' }
              ]
            },
            {
              id: 'spanish_family',
              title: 'Family and Home Words',
              description: 'Learn everyday nouns around family life.',
              content: 'Family-related vocabulary helps in simple personal conversations. Learn words by connecting them with images.',
              examples: ['Familia = Family', 'Casa = House', 'Madre = Mother'],
              tips: 'Use flashcards to revise nouns quickly.',
              difficulty: 'medium',
              questions: [
                { id: 'sf1', text: 'What does "Casa" mean?', options: ['Car', 'House', 'Road', 'School'], answer: 'House', explanation: 'Casa translates to house/home.', difficulty: 'easy' },
                { id: 'sf2', text: 'Spanish word for family is', options: ['Familia', 'Ciudad', 'Mesa', 'Agua'], answer: 'Familia', explanation: 'Familia means family.', difficulty: 'easy' },
                { id: 'sf3', text: 'What does "Madre" mean?', options: ['Father', 'Mother', 'Brother', 'Child'], answer: 'Mother', explanation: 'Madre is mother.', difficulty: 'medium' },
                { id: 'sf4', text: 'Choose the home-related word.', options: ['Casa', 'Rojo', 'Comer', 'Hablar'], answer: 'Casa', explanation: 'Casa is a home noun.', difficulty: 'medium' },
                { id: 'sf5', text: 'Which pair is correct?', options: ['Padre = father', 'Padre = mother', 'Hijo = house', 'Casa = family'], answer: 'Padre = father', explanation: 'Padre means father.', difficulty: 'hard' }
              ]
            }
          ]
        },
        {
          id: 'french',
          name: 'French',
          description: 'Polite French communication skills.',
          lessons: [
            {
              id: 'french_greetings',
              title: 'French Greetings',
              description: 'Use greetings in formal and casual situations.',
              content: 'French greetings vary by time and formality. Bonjour is common during the day and Bonsoir in the evening.',
              examples: ['Bonjour = Hello', 'Bonsoir = Good evening', 'Merci = Thank you'],
              tips: 'French pronunciation is key; repeat aloud.',
              difficulty: 'easy',
              questions: [
                { id: 'fg1', text: 'What does "Bonjour" mean?', options: ['Good night', 'Hello', 'Sorry', 'Please'], answer: 'Hello', explanation: 'Bonjour is used as hello.', difficulty: 'easy' },
                { id: 'fg2', text: 'French for thank you is', options: ['Merci', 'Salut', 'Pardon', 'Oui'], answer: 'Merci', explanation: 'Merci means thank you.', difficulty: 'easy' },
                { id: 'fg3', text: 'Which word is used in evening?', options: ['Bonjour', 'Bonsoir', 'Au revoir', 'Oui'], answer: 'Bonsoir', explanation: 'Bonsoir means good evening.', difficulty: 'medium' },
                { id: 'fg4', text: 'What does "Au revoir" mean?', options: ['Please', 'Goodbye', 'Morning', 'Friend'], answer: 'Goodbye', explanation: 'Au revoir is a farewell phrase.', difficulty: 'medium' },
                { id: 'fg5', text: 'Which is casual hello?', options: ['Salut', 'Livre', 'Rouge', 'Fenetre'], answer: 'Salut', explanation: 'Salut is casual greeting.', difficulty: 'hard' }
              ]
            },
            {
              id: 'french_articles',
              title: 'Articles and Pronouns',
              description: 'Build sentence structure basics.',
              content: 'Articles and pronouns are important for correct grammar. Learn masculine/feminine and singular/plural forms.',
              examples: ['le = masculine the', 'la = feminine the', 'je = I'],
              tips: 'Memorize nouns with their articles together.',
              difficulty: 'medium',
              questions: [
                { id: 'fa1', text: 'Masculine singular article is', options: ['la', 'le', 'les', 'une'], answer: 'le', explanation: 'Le is masculine singular definite article.', difficulty: 'medium' },
                { id: 'fa2', text: 'Pronoun for I is', options: ['Tu', 'Je', 'Nous', 'Ils'], answer: 'Je', explanation: 'Je means I.', difficulty: 'easy' },
                { id: 'fa3', text: 'Plural article for the is', options: ['un', 'les', 'la', 'du'], answer: 'les', explanation: 'Les is plural definite article.', difficulty: 'medium' },
                { id: 'fa4', text: 'Which means I am?', options: ['Je suis', 'Tu es', 'Il est', 'Nous sommes'], answer: 'Je suis', explanation: 'Je suis means I am.', difficulty: 'medium' },
                { id: 'fa5', text: 'Choose feminine singular article.', options: ['la', 'le', 'les', 'des'], answer: 'la', explanation: 'La is feminine singular.', difficulty: 'hard' }
              ]
            }
          ]
        },
        {
          id: 'german',
          name: 'German',
          description: 'Essential German for beginners.',
          lessons: [
            {
              id: 'german_intro',
              title: 'Intro and Greetings',
              description: 'Start with simple German phrases.',
              content: 'German greetings are direct and useful for daily communication. Practice basic expressions to start small talks.',
              examples: ['Hallo = Hello', 'Danke = Thanks', 'Tschuss = Bye'],
              tips: 'Focus on pronunciation of "ch" sounds.',
              difficulty: 'easy',
              questions: [
                { id: 'gi1', text: 'What does "Hallo" mean?', options: ['Bye', 'Hello', 'Please', 'Night'], answer: 'Hello', explanation: 'Hallo means hello.', difficulty: 'easy' },
                { id: 'gi2', text: 'German for thanks is', options: ['Bitte', 'Danke', 'Nein', 'Ja'], answer: 'Danke', explanation: 'Danke means thanks.', difficulty: 'easy' },
                { id: 'gi3', text: 'What is a farewell?', options: ['Guten Tag', 'Tschuss', 'Danke', 'Hallo'], answer: 'Tschuss', explanation: 'Tschuss is used for goodbye.', difficulty: 'easy' },
                { id: 'gi4', text: 'Guten Morgen means', options: ['Good morning', 'Good evening', 'Goodbye', 'How are you'], answer: 'Good morning', explanation: 'Guten Morgen is morning greeting.', difficulty: 'medium' },
                { id: 'gi5', text: 'Bitte often means', options: ['Please', 'Book', 'Dog', 'Window'], answer: 'Please', explanation: 'Bitte is used for please.', difficulty: 'medium' }
              ]
            },
            {
              id: 'german_numbers',
              title: 'Basic Numbers',
              description: 'Learn counting basics in German.',
              content: 'Numbers are useful in shopping and travel. Start with one to ten and practice with repetition.',
              examples: ['eins = one', 'zwei = two', 'drei = three'],
              tips: 'Count aloud daily to build memory.',
              difficulty: 'medium',
              questions: [
                { id: 'gn1', text: 'What is "eins"?', options: ['one', 'two', 'three', 'four'], answer: 'one', explanation: 'Eins means one.', difficulty: 'easy' },
                { id: 'gn2', text: 'German word for two is', options: ['drei', 'vier', 'zwei', 'eins'], answer: 'zwei', explanation: 'Zwei means two.', difficulty: 'easy' },
                { id: 'gn3', text: 'What does "drei" mean?', options: ['three', 'five', 'one', 'seven'], answer: 'three', explanation: 'Drei means three.', difficulty: 'medium' },
                { id: 'gn4', text: 'Choose correct pair', options: ['vier = four', 'vier = one', 'eins = three', 'zwei = five'], answer: 'vier = four', explanation: 'Vier is four.', difficulty: 'medium' },
                { id: 'gn5', text: 'Which is hardest number here?', options: ['acht', 'eins', 'zwei', 'drei'], answer: 'acht', explanation: 'Acht means eight and has distinct pronunciation.', difficulty: 'hard' }
              ]
            }
          ]
        },
        {
          id: 'japanese',
          name: 'Japanese',
          description: 'Foundational Japanese phrases and words.',
          lessons: [
            {
              id: 'japanese_hello',
              title: 'Greetings',
              description: 'Learn polite Japanese greetings.',
              content: 'Japanese uses different greetings for time and context. Polite speech is important in formal situations.',
              examples: ['Konnichiwa = Hello', 'Arigatou = Thank you', 'Sayonara = Goodbye'],
              tips: 'Practice slowly and match intonation.',
              difficulty: 'easy',
              questions: [
                { id: 'jh1', text: 'What does "Konnichiwa" mean?', options: ['Goodbye', 'Hello', 'Please', 'Night'], answer: 'Hello', explanation: 'Konnichiwa is a standard hello.', difficulty: 'easy' },
                { id: 'jh2', text: 'Japanese for thank you is', options: ['Arigatou', 'Sayonara', 'Ohayou', 'Hai'], answer: 'Arigatou', explanation: 'Arigatou means thank you.', difficulty: 'easy' },
                { id: 'jh3', text: 'Which phrase means goodbye?', options: ['Hai', 'Sayonara', 'Konnichiwa', 'Iiie'], answer: 'Sayonara', explanation: 'Sayonara means goodbye.', difficulty: 'easy' },
                { id: 'jh4', text: 'Ohayou is used for', options: ['Morning', 'Night', 'Thanks', 'Sorry'], answer: 'Morning', explanation: 'Ohayou means good morning.', difficulty: 'medium' },
                { id: 'jh5', text: 'Which one means yes?', options: ['Hai', 'Iiie', 'Sayonara', 'Domo'], answer: 'Hai', explanation: 'Hai means yes.', difficulty: 'medium' }
              ]
            },
            {
              id: 'japanese_daily',
              title: 'Daily Useful Words',
              description: 'Build practical daily vocabulary.',
              content: 'Daily words help in basic interactions like asking and answering in simple contexts.',
              examples: ['Mizu = water', 'Tomodachi = friend', 'Gakkou = school'],
              tips: 'Write each word with meaning in a notebook.',
              difficulty: 'medium',
              questions: [
                { id: 'jd1', text: 'What does "Mizu" mean?', options: ['Rice', 'Water', 'Tea', 'Book'], answer: 'Water', explanation: 'Mizu means water.', difficulty: 'easy' },
                { id: 'jd2', text: 'Japanese word for friend is', options: ['Gakkou', 'Tomodachi', 'Mizu', 'Kuruma'], answer: 'Tomodachi', explanation: 'Tomodachi means friend.', difficulty: 'medium' },
                { id: 'jd3', text: 'What is "Gakkou"?', options: ['School', 'City', 'House', 'Family'], answer: 'School', explanation: 'Gakkou means school.', difficulty: 'medium' },
                { id: 'jd4', text: 'Choose the transport word.', options: ['Kuruma', 'Mizu', 'Tomodachi', 'Gakkou'], answer: 'Kuruma', explanation: 'Kuruma means car.', difficulty: 'hard' },
                { id: 'jd5', text: 'Which pair is correct?', options: ['Mizu = water', 'Mizu = friend', 'Gakkou = family', 'Tomodachi = school'], answer: 'Mizu = water', explanation: 'Mizu is water.', difficulty: 'hard' }
              ]
            }
          ]
        }
      ]
    };
  }

  bindEvents() {
    document.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (button) addRipple(button, event);
    }, true);

    this.elements.logoutBtn.addEventListener('click', () => this.logout());
    this.elements.showLoginBtn.addEventListener('click', () => this.switchAuthTab('login'));
    this.elements.showSignupBtn.addEventListener('click', () => this.switchAuthTab('signup'));
    this.elements.loginRoleGroup.addEventListener('click', (event) => this.handleRoleSelect(event));
    this.elements.loginForm.addEventListener('submit', (event) => this.handleLogin(event));
    this.elements.signupForm.addEventListener('submit', (event) => this.handleSignup(event));

    this.elements.userLanguageList.addEventListener('click', (event) => {
      const button = event.target.closest('[data-open-lesson]');
      if (!button) return;
      this.openLesson(button.dataset.languageId, button.dataset.lessonId);
    });

    this.elements.backToDashboardBtn.addEventListener('click', () => this.openUserDashboard());
    this.elements.startQuizBtn.addEventListener('click', () => this.startQuiz());
    this.elements.difficultyOptions.addEventListener('click', (event) => {
      const button = event.target.closest('[data-difficulty]');
      if (!button) return;
      this.state.selectedDifficulty = button.dataset.difficulty;
      this.updateDifficultyUI();
    });

    this.elements.backToLessonBtn.addEventListener('click', () => {
      this.stopTimer();
      this.switchScreen('lesson-learning');
    });
    this.elements.nextBtn.addEventListener('click', () => this.goToNextQuestion());

    this.elements.retryBtn.addEventListener('click', () => this.startQuiz());
    this.elements.goDashboardBtn.addEventListener('click', () => this.openUserDashboard());
    this.elements.backToDashboardFromResultBtn.addEventListener('click', () => this.openUserDashboard());

    this.elements.addLanguageBtn.addEventListener('click', () => this.addLanguage());
    this.elements.addQuestionBtn.addEventListener('click', () => this.addDraftQuestion());
    this.elements.saveLessonBtn.addEventListener('click', () => this.saveLesson());
  }
  restoreSession() {
    const session = this.getJSON(this.keys.session, null);
    if (!session || !session.role) {
      this.switchAuthTab('login');
      this.switchScreen('auth');
      return;
    }

    this.state.currentUser = session;
    if (session.role === 'admin') {
      this.openAdminDashboard();
    } else {
      this.openUserDashboard();
    }
  }

  handleLogin(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const username = String(formData.get('username') || '').trim();
    const password = String(formData.get('password') || '').trim();

    if (!username || !password) {
      this.showMessage('Enter username and password.', 'auth', true);
      return;
    }

    if (this.state.loginRole === 'admin') {
      if (username === 'admin' && password === 'admin123') {
        this.loginUser({ id: 'admin', username: 'admin', name: 'Administrator', role: 'admin' });
        return;
      }
      this.showMessage('Invalid admin credentials. Use admin / admin123.', 'auth', true);
      return;
    }

    if (username.toLowerCase() === 'admin') {
      this.showMessage('Use Administrator Login for admin account.', 'auth', true);
      return;
    }

    const users = this.getJSON(this.keys.users, []);
    const user = users.find((item) => item.username === username && item.password === password);
    if (!user) {
      this.showMessage('Invalid credentials. Try again.', 'auth', true);
      return;
    }

    this.loginUser(user);
  }

  handleSignup(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get('name') || '').trim();
    const username = String(formData.get('username') || '').trim();
    const password = String(formData.get('password') || '').trim();
    const confirm = String(formData.get('confirm') || '').trim();

    if (!name || !username || !password || !confirm) {
      this.showMessage('Fill all signup fields.', 'auth', true);
      return;
    }
    if (password !== confirm) {
      this.showMessage('Passwords do not match.', 'auth', true);
      return;
    }
    if (username.toLowerCase() === 'admin') {
      this.showMessage('Username admin is reserved.', 'auth', true);
      return;
    }

    const users = this.getJSON(this.keys.users, []);
    if (users.some((user) => user.username.toLowerCase() === username.toLowerCase())) {
      this.showMessage('Username already exists. Choose another.', 'auth', true);
      return;
    }

    users.push({
      id: `u_${Date.now()}`,
      name,
      username,
      password,
      role: 'user',
      createdAt: new Date().toISOString()
    });

    this.setJSON(this.keys.users, users);
    this.switchAuthTab('login');
    this.elements.loginUsername.value = username;
    this.showMessage('Signup successful. Please login.', 'auth', false);
    event.currentTarget.reset();
  }

  loginUser(user) {
    this.state.currentUser = user;
    this.setJSON(this.keys.session, user);
    this.showMessage(`Welcome, ${user.name}.`, 'global', false);
    if (user.role === 'admin') {
      this.openAdminDashboard();
    } else {
      this.openUserDashboard();
    }
  }

  logout() {
    this.stopTimer();
    localStorage.removeItem(this.keys.session);
    this.state.currentUser = null;
    this.switchAuthTab('login');
    this.switchScreen('auth');
    this.showMessage('Logged out successfully.', 'auth', false);
  }

  openUserDashboard() {
    this.renderUserDashboard();
    this.switchScreen('user-dashboard');
  }

  openAdminDashboard() {
    this.renderAdminDashboard();
    this.switchScreen('admin-dashboard');
  }

  switchAuthTab(type) {
    const isLogin = type === 'login';
    this.elements.showLoginBtn.classList.toggle('is-active', isLogin);
    this.elements.showSignupBtn.classList.toggle('is-active', !isLogin);
    this.showMessage('', 'auth', false);

    const showForm = isLogin ? this.elements.loginForm : this.elements.signupForm;
    const hideForm = isLogin ? this.elements.signupForm : this.elements.loginForm;

    hideForm.classList.remove('form-visible');
    hideForm.classList.add('form-leave');

    setTimeout(() => {
      hideForm.hidden = true;
      hideForm.classList.remove('form-leave');
      showForm.hidden = false;
      requestAnimationFrame(() => showForm.classList.add('form-visible'));
    }, 140);
  }

  handleRoleSelect(event) {
    const button = event.target.closest('[data-login-role]');
    if (!button) return;
    this.setLoginRole(button.dataset.loginRole);
  }

  setLoginRole(role) {
    this.state.loginRole = role === 'admin' ? 'admin' : 'student';
    this.elements.loginRoleGroup.querySelectorAll('[data-login-role]').forEach((item) => {
      item.classList.toggle('is-active', item.dataset.loginRole === this.state.loginRole);
    });
    this.elements.adminLoginNote.hidden = this.state.loginRole !== 'admin';
  }

  switchScreen(name) {
    this.state.currentScreen = name;
    this.elements.screens.forEach((screen) => {
      const active = screen.dataset.screen === name;
      screen.classList.toggle('screen-active', active);
      screen.setAttribute('aria-hidden', String(!active));
    });

    const isLoggedIn = Boolean(this.state.currentUser);
    this.elements.logoutBtn.hidden = !isLoggedIn || name === 'auth';

    if (name === 'auth') this.elements.topbarTitle.textContent = 'Welcome';
    else if (this.state.currentUser?.role === 'admin') this.elements.topbarTitle.textContent = 'Admin Console';
    else this.elements.topbarTitle.textContent = 'Learning Dashboard';
  }

  renderUserDashboard() {
    const user = this.state.currentUser;
    if (!user) return;

    const data = this.getJSON(this.keys.data, { languages: [] });
    const scores = this.getUserScores(user.id);
    const progressMap = this.getUserProgressMap(user.id);
    const stats = this.getUserStats(user.id);

    this.elements.userDashboardTitle.textContent = `Hi ${user.name}`;
    this.elements.userStreak.textContent = String(stats.streak);
    this.elements.userBadge.textContent = stats.badge;
    this.elements.userProgress.textContent = `${stats.progress}%`;

    this.elements.userLanguageList.innerHTML = data.languages.map((language) => {
      const lessonCards = language.lessons.map((lesson) => {
        const lessonProgress = progressMap[lesson.id] || 0;
        return `
          <article class="lesson-card">
            <div class="lesson-card-top">
              <div>
                <h3>${lesson.title}</h3>
                <p class="subtitle">${lesson.description}</p>
              </div>
              <span class="lesson-state ${lessonProgress >= 80 ? 'is-done' : 'is-open'}">${lessonProgress}%</span>
            </div>
            <div class="lesson-meta">
              <div class="progress-bar"><span style="width:${lessonProgress}%"></span></div>
              <button class="primary-button" type="button" data-open-lesson="1" data-language-id="${language.id}" data-lesson-id="${lesson.id}">Open Lesson</button>
            </div>
          </article>`;
      }).join('');

      const languageProgress = this.getLanguageProgressForUser(language, progressMap);
      return `
        <article class="language-card">
          <div class="language-card-top">
            <div>
              <span class="language-badge">${language.lessons.length} lessons</span>
              <h3>${language.name}</h3>
            </div>
            <strong>${languageProgress}%</strong>
          </div>
          <p class="subtitle">${language.description}</p>
          <div class="progress-bar"><span style="width:${languageProgress}%"></span></div>
          <div class="lesson-list inner-lesson-list">${lessonCards}</div>
        </article>`;
    }).join('');

    const recent = [...scores].slice(-5).reverse();
    if (!recent.length) {
      this.elements.userAttemptList.innerHTML = '<article class="history-item history-empty"><p class="subtitle">No attempts yet. Start learning and take a quiz.</p></article>';
    } else {
      this.elements.userAttemptList.innerHTML = recent.map((attempt) => {
        const date = new Date(attempt.attemptedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
        return `
          <article class="history-item">
            <div class="history-top">
              <strong>${attempt.accuracy}%</strong>
              <span class="tiny-label">${date}</span>
            </div>
            <p class="subtitle">${attempt.languageName} - ${attempt.lessonTitle}</p>
            <p class="tiny-label">${attempt.difficultyLabel} | Badge: ${attempt.badge}</p>
          </article>`;
      }).join('');
    }
  }

  openLesson(languageId, lessonId) {
    this.state.selectedLanguageId = languageId;
    this.state.selectedLessonId = lessonId;

    const lessonRef = this.getCurrentLessonRef();
    if (!lessonRef) return;

    const { language, lesson } = lessonRef;
    this.elements.lessonLanguageTag.textContent = language.name;
    this.elements.lessonTitle.textContent = lesson.title;
    this.elements.lessonDescription.textContent = lesson.description;
    this.elements.lessonContent.textContent = lesson.content;
    this.elements.lessonTips.textContent = lesson.tips;
    this.elements.lessonExamples.innerHTML = lesson.examples.map((item) => `<li>${item}</li>`).join('');

    this.state.selectedDifficulty = lesson.difficulty || 'medium';
    this.updateDifficultyUI();
    this.switchScreen('lesson-learning');
  }

  startQuiz() {
    const lessonRef = this.getCurrentLessonRef();
    if (!lessonRef) {
      this.showMessage('Open a lesson first.', 'global', true);
      return;
    }

    const { language, lesson } = lessonRef;
    const filtered = lesson.questions.filter((question) => question.difficulty === this.state.selectedDifficulty);
    const source = filtered.length ? filtered : lesson.questions;

    this.state.quizQuestions = this.shuffle(source.map((question) => {
      const options = this.shuffle([...question.options]);
      return { ...question, options };
    }));

    this.state.currentQuestionIndex = 0;
    this.state.selectedOption = null;
    this.state.correctAnswers = 0;
    this.state.incorrectAnswers = 0;

    this.elements.quizLessonTag.textContent = `${language.name} - ${lesson.title}`;
    this.elements.quizDifficultyTag.textContent = this.difficultyConfig[this.state.selectedDifficulty].label;
    this.elements.nextBtn.disabled = true;
    setFeedback(this.elements.feedbackText, 'Read carefully and select the best answer.');

    this.switchScreen('quiz');
    this.renderQuestion();
    this.startTimer();
  }

  renderQuestion() {
    const question = this.state.quizQuestions[this.state.currentQuestionIndex];
    const index = this.state.currentQuestionIndex + 1;
    const total = this.state.quizQuestions.length;

    this.state.selectedOption = null;
    this.state.timeLeft = this.difficultyConfig[this.state.selectedDifficulty].time;

    this.elements.quizCounter.textContent = `${index}/${total}`;
    this.elements.timerValue.textContent = `${this.state.timeLeft}s`;
    this.elements.timerValue.style.color = '';
    this.elements.timerPill.classList.remove('timer-urgent');
    this.elements.quizProgressFill.style.width = `${(index / total) * 100}%`;
    this.elements.questionText.textContent = question.text;
    this.elements.answerExplanation.hidden = true;
    this.elements.answerExplanation.textContent = '';
    this.elements.nextBtn.disabled = true;

    this.elements.optionList.innerHTML = '';
    question.options.forEach((option) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'option-button';
      button.textContent = option;
      button.addEventListener('click', () => this.handleOptionSelect(option));
      this.elements.optionList.appendChild(button);
    });
  }

  handleOptionSelect(option) {
    if (this.state.selectedOption !== null) return;

    this.stopTimer();
    this.state.selectedOption = option;

    const question = this.state.quizQuestions[this.state.currentQuestionIndex];
    const isCorrect = option === question.answer;

    this.elements.optionList.querySelectorAll('.option-button').forEach((button) => {
      button.classList.add('is-locked');
      if (button.textContent === option) button.classList.add('is-selected');
      if (button.textContent === question.answer) button.classList.add('is-correct');
      else if (button.textContent === option && !isCorrect) button.classList.add('is-wrong');
    });

    if (isCorrect) {
      this.state.correctAnswers += 1;
      setFeedback(this.elements.feedbackText, 'Correct answer. Great progress.');
      this.playTone(true);
    } else {
      this.state.incorrectAnswers += 1;
      setFeedback(this.elements.feedbackText, 'Incorrect. Review the explanation.');
      this.playTone(false);
    }

    this.elements.answerExplanation.hidden = false;
    this.elements.answerExplanation.textContent = `Correct answer: ${question.answer}. ${question.explanation}`;
    this.elements.nextBtn.disabled = false;
  }

  startTimer() {
    this.stopTimer();
    this.state.timerId = window.setInterval(() => {
      this.state.timeLeft -= 1;
      this.elements.timerValue.textContent = `${this.state.timeLeft}s`;

      if (this.state.timeLeft <= 5) {
        this.elements.timerValue.style.color = 'var(--danger)';
        this.elements.timerPill.classList.add('timer-urgent');
      }

      if (this.state.timeLeft <= 0) this.handleTimeout();
    }, 1000);
  }

  stopTimer() {
    if (this.state.timerId) {
      window.clearInterval(this.state.timerId);
      this.state.timerId = null;
    }
  }

  handleTimeout() {
    this.stopTimer();
    if (this.state.selectedOption !== null) return;

    const question = this.state.quizQuestions[this.state.currentQuestionIndex];
    this.state.selectedOption = 'timeout';
    this.state.incorrectAnswers += 1;

    this.elements.optionList.querySelectorAll('.option-button').forEach((button) => {
      button.classList.add('is-locked');
      if (button.textContent === question.answer) button.classList.add('is-correct');
    });

    setFeedback(this.elements.feedbackText, 'Time up. Correct answer highlighted.');
    this.elements.answerExplanation.hidden = false;
    this.elements.answerExplanation.textContent = `Correct answer: ${question.answer}. ${question.explanation}`;
    this.elements.nextBtn.disabled = false;
    this.playTone(false);
  }

  goToNextQuestion() {
    if (this.state.currentQuestionIndex < this.state.quizQuestions.length - 1) {
      this.state.currentQuestionIndex += 1;
      this.renderQuestion();
      this.startTimer();
      return;
    }
    this.finishQuiz();
  }

  finishQuiz() {
    this.stopTimer();

    const total = this.state.quizQuestions.length;
    const accuracy = Math.round((this.state.correctAnswers / total) * 100);
    const badge = this.getBadgeFromScore(accuracy);

    const lessonRef = this.getCurrentLessonRef();
    if (!lessonRef || !this.state.currentUser) return;

    const { language, lesson } = lessonRef;
    const prevScore = this.getPreviousLessonScore(this.state.currentUser.id, language.id, lesson.id);
    const saveInfo = this.saveQuizAttempt(language, lesson, accuracy, badge);

    this.elements.finalScore.textContent = `${accuracy}%`;
    this.elements.correctCount.textContent = String(this.state.correctAnswers);
    this.elements.accuracyText.textContent = `${accuracy}%`;
    this.elements.resultBadge.textContent = badge;
    this.elements.resultLanguageLine.textContent = `${language.name} - ${lesson.title}`;
    this.elements.resultProgressFill.style.width = `${saveInfo.bestProgress}%`;
    this.elements.resultProgressText.textContent = `${saveInfo.bestProgress}% best mastery saved for this lesson.`;
    this.elements.improvementText.textContent = this.getImprovementMessage(prevScore, accuracy);
    this.elements.resultTitle.textContent = accuracy >= 80 ? 'Excellent work' : (accuracy >= 50 ? 'Good progress' : 'Keep practicing');
    this.elements.resultSummary.textContent = accuracy >= 80
      ? 'You understood this lesson well. Continue to the next one.'
      : 'Review lesson content and retry to improve your score.';

    const degree = Math.max(accuracy * 3.6, 12);
    this.elements.scoreRing.style.background = `conic-gradient(var(--primary) 0deg, #7eb3ff ${degree}deg, rgba(210,228,252,0.45) ${degree}deg)`;
    this.elements.resultHero.classList.toggle('high-score', accuracy >= 80);

    if (accuracy >= 80) launchConfetti();

    this.renderUserDashboard();
    this.switchScreen('result');
  }

  saveQuizAttempt(language, lesson, accuracy, badge) {
    const user = this.state.currentUser;
    const scores = this.getJSON(this.keys.scores, []);
    const difficultyLabel = this.difficultyConfig[this.state.selectedDifficulty].label;

    scores.push({
      id: `s_${Date.now()}`,
      userId: user.id,
      languageId: language.id,
      languageName: language.name,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      accuracy,
      badge,
      difficulty: this.state.selectedDifficulty,
      difficultyLabel,
      attemptedAt: new Date().toISOString()
    });
    this.setJSON(this.keys.scores, scores);

    const progress = this.getJSON(this.keys.progress, {});
    if (!progress[user.id]) progress[user.id] = {};
    progress[user.id][lesson.id] = Math.max(progress[user.id][lesson.id] || 0, accuracy);
    this.setJSON(this.keys.progress, progress);

    const streak = this.getJSON(this.keys.streak, {});
    if (!streak[user.id]) streak[user.id] = { count: 0, lastCompletedAt: null };
    streak[user.id].count += 1;
    streak[user.id].lastCompletedAt = new Date().toISOString();
    this.setJSON(this.keys.streak, streak);

    return { bestProgress: progress[user.id][lesson.id] };
  }

  getPreviousLessonScore(userId, languageId, lessonId) {
    const scores = this.getUserScores(userId)
      .filter((item) => item.languageId === languageId && item.lessonId === lessonId);
    if (!scores.length) return null;
    return scores[scores.length - 1].accuracy;
  }

  getImprovementMessage(previous, current) {
    if (previous === null) return 'First attempt recorded. Keep practicing to see trend.';
    const change = current - previous;
    if (change > 0) return `You improved by ${change}% from your previous attempt.`;
    if (change < 0) return `You scored ${Math.abs(change)}% lower than previous. Review and retry.`;
    return 'You matched your previous score. One more retry can increase it.';
  }

  updateDifficultyUI() {
    this.elements.difficultyOptions.querySelectorAll('[data-difficulty]').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.difficulty === this.state.selectedDifficulty);
    });
  }

  renderAdminDashboard() {
    const data = this.getJSON(this.keys.data, { languages: [] });
    const lessons = data.languages.flatMap((language) => language.lessons);
    const questions = lessons.flatMap((lesson) => lesson.questions);

    this.elements.adminLanguageCount.textContent = String(data.languages.length);
    this.elements.adminLessonCount.textContent = String(lessons.length);
    this.elements.adminQuestionCount.textContent = String(questions.length);

    this.elements.adminLessonLanguage.innerHTML = data.languages
      .map((language) => `<option value="${language.id}">${language.name}</option>`)
      .join('');

    this.elements.adminLanguageList.innerHTML = data.languages.map((language) => {
      const lessonsMarkup = language.lessons.map((lesson) => `<li>${lesson.title} (${lesson.questions.length} questions)</li>`).join('');
      return `
        <article class="language-card">
          <div class="language-card-top">
            <div>
              <span class="language-badge">${language.lessons.length} lessons</span>
              <h3>${language.name}</h3>
            </div>
          </div>
          <p class="subtitle">${language.description}</p>
          <ul class="text-list">${lessonsMarkup || '<li>No lessons yet.</li>'}</ul>
        </article>`;
    }).join('');

    this.renderDraftQuestions();
  }

  addLanguage() {
    const name = this.elements.adminLanguageName.value.trim();
    const description = this.elements.adminLanguageDescription.value.trim();

    if (!name || !description) {
      this.showMessage('Provide language name and description.', 'global', true);
      return;
    }

    const data = this.getJSON(this.keys.data, { languages: [] });
    const exists = data.languages.some((language) => language.name.toLowerCase() === name.toLowerCase());
    if (exists) {
      this.showMessage('Language already exists.', 'global', true);
      return;
    }

    data.languages.push({
      id: `${name.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`,
      name,
      description,
      lessons: []
    });

    this.setJSON(this.keys.data, data);
    this.elements.adminLanguageName.value = '';
    this.elements.adminLanguageDescription.value = '';
    this.renderAdminDashboard();
    this.showMessage('Language added successfully.', 'global', false);
  }

  addDraftQuestion() {
    const text = this.elements.adminQuestionText.value.trim();
    const optionA = this.elements.adminOptionA.value.trim();
    const optionB = this.elements.adminOptionB.value.trim();
    const optionC = this.elements.adminOptionC.value.trim();
    const optionD = this.elements.adminOptionD.value.trim();
    const explanation = this.elements.adminQuestionExplanation.value.trim();
    const correctIndex = Number(this.elements.adminCorrectAnswer.value);
    const difficulty = this.elements.adminQuestionDifficulty.value;

    if (!text || !optionA || !optionB || !optionC || !optionD || !explanation) {
      this.showMessage('Fill all question fields.', 'global', true);
      return;
    }

    const options = [optionA, optionB, optionC, optionD];
    this.draftQuestions.push({
      id: `q_${Date.now()}_${this.draftQuestions.length}`,
      text,
      options,
      answer: options[correctIndex],
      explanation,
      difficulty
    });

    this.elements.adminQuestionText.value = '';
    this.elements.adminOptionA.value = '';
    this.elements.adminOptionB.value = '';
    this.elements.adminOptionC.value = '';
    this.elements.adminOptionD.value = '';
    this.elements.adminQuestionExplanation.value = '';
    this.elements.adminCorrectAnswer.value = '0';
    this.elements.adminQuestionDifficulty.value = 'easy';

    this.renderDraftQuestions();
    this.showMessage('Question added to lesson draft.', 'global', false);
  }

  renderDraftQuestions() {
    if (!this.draftQuestions.length) {
      this.elements.draftQuestionList.innerHTML = '<article class="history-item history-empty"><p class="subtitle">No draft questions yet.</p></article>';
      return;
    }

    this.elements.draftQuestionList.innerHTML = this.draftQuestions.map((question, index) => `
      <article class="history-item">
        <div class="history-top">
          <strong>Q${index + 1}</strong>
          <span class="tiny-label">${question.difficulty.toUpperCase()}</span>
        </div>
        <p class="subtitle">${question.text}</p>
        <p class="tiny-label">Answer: ${question.answer}</p>
      </article>
    `).join('');
  }

  saveLesson() {
    const languageId = this.elements.adminLessonLanguage.value;
    const title = this.elements.adminLessonTitle.value.trim();
    const description = this.elements.adminLessonDescription.value.trim();
    const content = this.elements.adminLessonContent.value.trim();
    const examplesInput = this.elements.adminLessonExamples.value.trim();
    const tips = this.elements.adminLessonTips.value.trim();

    if (!languageId || !title || !description || !content || !examplesInput || !tips) {
      this.showMessage('Fill all lesson fields.', 'global', true);
      return;
    }

    if (!this.draftQuestions.length) {
      this.showMessage('Add at least one quiz question.', 'global', true);
      return;
    }

    const examples = examplesInput.split(',').map((item) => item.trim()).filter(Boolean);
    const lesson = {
      id: `${title.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`,
      title,
      description,
      content,
      examples,
      tips,
      difficulty: 'medium',
      questions: this.draftQuestions.map((question) => ({ ...question }))
    };

    const data = this.getJSON(this.keys.data, { languages: [] });
    const language = data.languages.find((item) => item.id === languageId);
    if (!language) {
      this.showMessage('Selected language not found.', 'global', true);
      return;
    }

    language.lessons.push(lesson);
    this.setJSON(this.keys.data, data);

    this.elements.adminLessonTitle.value = '';
    this.elements.adminLessonDescription.value = '';
    this.elements.adminLessonContent.value = '';
    this.elements.adminLessonExamples.value = '';
    this.elements.adminLessonTips.value = '';
    this.draftQuestions = [];

    this.renderAdminDashboard();
    this.showMessage('Lesson saved with content and quiz.', 'global', false);
  }

  getCurrentLessonRef() {
    const data = this.getJSON(this.keys.data, { languages: [] });
    const language = data.languages.find((item) => item.id === this.state.selectedLanguageId);
    if (!language) return null;
    const lesson = language.lessons.find((item) => item.id === this.state.selectedLessonId);
    if (!lesson) return null;
    return { language, lesson };
  }

  getUserScores(userId) {
    return this.getJSON(this.keys.scores, []).filter((item) => item.userId === userId);
  }

  getUserProgressMap(userId) {
    const progress = this.getJSON(this.keys.progress, {});
    return progress[userId] || {};
  }

  getUserStats(userId) {
    const data = this.getJSON(this.keys.data, { languages: [] });
    const scores = this.getUserScores(userId);
    const progressMap = this.getUserProgressMap(userId);
    const streakMap = this.getJSON(this.keys.streak, {});

    const allLessons = data.languages.flatMap((language) => language.lessons);
    const completedLessons = allLessons.filter((lesson) => (progressMap[lesson.id] || 0) >= 80).length;
    const progress = allLessons.length ? Math.round((completedLessons / allLessons.length) * 100) : 0;

    const average = scores.length
      ? Math.round(scores.reduce((sum, score) => sum + score.accuracy, 0) / scores.length)
      : 0;

    return {
      progress,
      badge: this.getBadgeFromScore(average),
      streak: streakMap[userId]?.count || 0
    };
  }

  getLanguageProgressForUser(language, progressMap) {
    if (!language.lessons.length) return 0;
    const total = language.lessons.reduce((sum, lesson) => sum + (progressMap[lesson.id] || 0), 0);
    return Math.round(total / language.lessons.length);
  }

  getBadgeFromScore(score) {
    if (score >= 80) return 'Expert';
    if (score >= 50) return 'Intermediate';
    return 'Beginner';
  }

  showMessage(message, target = 'global', isError = false) {
    const element = target === 'auth' ? this.elements.authMessage : this.elements.globalMessage;
    if (!element) return;

    element.textContent = message;
    element.style.color = isError ? 'var(--danger)' : 'var(--text-muted)';

    if (target === 'global') {
      setTimeout(() => {
        if (element.textContent === message) element.textContent = '';
      }, 2600);
    }
  }

  shuffle(items) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  playTone(isCorrect) {
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;

      if (!this.audioContext) this.audioContext = new Context();
      if (this.audioContext.state === 'suspended') this.audioContext.resume();

      const oscillator = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.value = isCorrect ? 880 : 240;

      gain.gain.setValueAtTime(0.0001, this.audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.12, this.audioContext.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.audioContext.currentTime + 0.18);

      oscillator.connect(gain);
      gain.connect(this.audioContext.destination);
      oscillator.start();
      oscillator.stop(this.audioContext.currentTime + 0.2);
    } catch {
      // Ignore sound errors to keep app flow smooth.
    }
  }

  getJSON(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  }

  setJSON(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new LinguaLearnLMS();
});
