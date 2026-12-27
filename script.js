(() => {
  'use strict';

  const $ = (selector, parent = document) =>
    parent.querySelector(selector);

  const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

  const reducedMotion = matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  // Brilho acompanha o mouse sem interferir nos toques do celular.
  const glow = $('.cursor-glow');

  if (glow && matchMedia('(pointer:fine)').matches) {
    addEventListener('pointermove', event => {
      glow.style.left = `${event.clientX}px`;
      glow.style.top = `${event.clientY}px`;
    }, { passive: true });
  } else if (glow) {
    glow.remove();
  }

  // Corações na abertura e pétalas no restante da experiência.
  const introHearts = $('#introHearts');
  const petalLayer = $('#petals');

  let petalTimer = null;

  function createFallingHeart() {
    if (!introHearts || reducedMotion) return;

    const heart = document.createElement('span');

    heart.className = `falling-heart${Math.random() > .55 ? ' gold' : ''}`;
    heart.textContent = Math.random() > .18 ? '♥' : '♡';

    heart.style.left = `${Math.random() * 100}%`;
    heart.style.fontSize = `${12 + Math.random() * 19}px`;

    heart.style.setProperty(
      '--drift',
      `${Math.random() * 150 - 75}px`
    );

    heart.style.animationDuration = `${7 + Math.random() * 7}s`;

    introHearts.appendChild(heart);

    heart.addEventListener(
      'animationend',
      () => heart.remove(),
      { once: true }
    );
  }

  function heartShower(count = 28) {
    if (reducedMotion) return;

    for (let i = 0; i < count; i++) {
      setTimeout(createFallingHeart, i * 95);
    }
  }

  let heartRainTimer = setInterval(() => {
    if (
      intro &&
      !intro.classList.contains('intro-leaving') &&
      introHearts?.childElementCount < 30
    ) {
      createFallingHeart();
    } else if (!intro || intro.classList.contains('intro-leaving')) {
      clearInterval(heartRainTimer);
    }
  }, 420);

  function createPetal() {
    if (!petalLayer || reducedMotion) return;

    const petal = document.createElement('span');

    petal.className = 'petal';
    petal.textContent = ['✧', '❀', '·', '♡', '✦'][
      Math.floor(Math.random() * 5)
    ];

    petal.style.color = Math.random() > .45 ? '#dfbd75' : '#b94a5c';
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.fontSize = `${10 + Math.random() * 13}px`;

    petal.style.setProperty(
      '--drift',
      `${Math.random() * 150 - 75}px`
    );

    petal.style.animationDuration = `${10 + Math.random() * 8}s`;

    petalLayer.appendChild(petal);

    petal.addEventListener(
      'animationend',
      () => petal.remove(),
      { once: true }
    );
  }

  function startPetals() {
    if (reducedMotion || petalTimer) return;

    for (let i = 0; i < 9; i++) {
      setTimeout(createPetal, i * 300);
    }

    petalTimer = setInterval(() => {
      if (petalLayer?.childElementCount < 16) {
        createPetal();
      }
    }, 1150);
  }

  function petalBurst(count = 32) {
    if (reducedMotion) return;

    for (let i = 0; i < count; i++) {
      setTimeout(createPetal, i * 55);
    }
  }

  // Botão de carinho na abertura.
  $('#introHeartButton')?.addEventListener('click', () => {
    heartShower(34);
  });

  // Música começa após uma ação da pessoa.
  // Navegadores podem bloquear autoplay com som.
  const audio = $('#backgroundMusic');
  const musicToggle = $('#musicToggle');
  const musicLabel = $('#musicLabel');

  async function playMusic() {
    if (!audio) return false;

    try {
      audio.volume = 0.55;

      await audio.play();

      musicToggle?.classList.remove('paused');
      musicToggle?.setAttribute('aria-label', 'Pausar música');

      if (musicLabel) {
        musicLabel.textContent = 'SOM';
      }

      return true;

    } catch (error) {
      musicToggle?.classList.add('paused');

      if (musicLabel) {
        musicLabel.textContent = 'ATIVAR SOM';
      }

      console.info(
        'Verifique se existe musica/musica.mp3.',
        error
      );

      return false;
    }
  }

  function pauseMusic() {
    audio?.pause();

    musicToggle?.classList.add('paused');
    musicToggle?.setAttribute('aria-label', 'Retomar música');

    if (musicLabel) {
      musicLabel.textContent = 'PAUSADO';
    }
  }

  musicToggle?.addEventListener('click', () => {
    if (audio?.paused) {
      playMusic();
    } else {
      pauseMusic();
    }
  });

  audio?.addEventListener('error', () => {
    if (musicLabel) {
      musicLabel.textContent = 'SEM ÁUDIO';
    }
  });

  // Abre a homenagem sem deixar o conteúdo escondido ocupar espaço.
  const intro = $('#intro');
  const experience = $('#experience');

  $('#openSurprise')?.addEventListener('click', async event => {
    const button = event.currentTarget;

    if (button.disabled) return;

    button.disabled = true;
    button.setAttribute('aria-busy', 'true');

    button.innerHTML = `
      <span class="enter-button-text">
        Preparando sua surpresa…
      </span>
      <b aria-hidden="true">✦</b>
    `;

    const hint = $('.button-hint');

    if (hint) {
      hint.textContent = 'SUA HOMENAGEM ESTÁ SENDO REVELADA…';
    }

    heartShower(24);

    await playMusic();

    setTimeout(() => {
      intro?.classList.add('intro-leaving');

      setTimeout(() => {
        if (intro) {
          intro.hidden = true;
          intro.style.display = 'none';
          intro.setAttribute('aria-hidden', 'true');
        }

        if (experience) {
          experience.classList.add('active');
          experience.inert = false;
        }

        startPetals();

        $('#inicio')?.scrollIntoView({
          behavior: 'auto',
          block: 'start'
        });

      }, reducedMotion ? 0 : 720);

    }, reducedMotion ? 30 : 420);
  });

  // Revelação suave das seções ao rolar.
  const revealItems = $$('.reveal');

  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: .12,
      rootMargin: '0px 0px -30px 0px'
    });

    revealItems.forEach(item => observer.observe(item));

  } else {
    revealItems.forEach(item => item.classList.add('visible'));
  }

  // Nome com entrada escalonada de letras.
  const animatedName = $('.animated-name');

  if (animatedName) {
    const name =
      animatedName.getAttribute('data-name') || 'Elaine Karine';

    animatedName.innerHTML = [...name].map((letter, index) => {
      if (letter === ' ') {
        return '<span class="name-space">&nbsp;</span>';
      }

      return `
        <span class="name-letter" style="--letter:${index}">
          ${letter}
        </span>
      `;
    }).join('') + '<span class="name-heart">♡</span>';
  }

  // 18 mensagens com efeito de digitação.
  const messages = [
    'Elaine, que você nunca se esqueça do quanto sua presença tem valor.',
    'Seu jeito de ser merece respeito, cuidado e admiração.',
    'Que sua delicadeza nunca seja apagada pela pressa do mundo.',
    'Você merece amizades leves, sinceras e cheias de reciprocidade.',
    'Que seus sonhos encontrem espaço, coragem e oportunidades para crescer.',
    'Que você tenha orgulho de cada passo, inclusive daqueles que ninguém viu.',
    'Não diminua sua luz para caber em lugares que não reconhecem seu valor.',
    'Que a vida seja generosa com você e que nunca faltem motivos para sorrir.',
    'Você merece ser ouvida com atenção, tratada com respeito e lembrada com carinho.',
    'Que sua bondade encontre caminhos de volta até você, multiplicada em gestos sinceros.',
    'Sua história ainda tem páginas em branco e muitas possibilidades bonitas para preencher.',
    'Que você consiga enxergar beleza em si mesma até nos dias em que a autoestima estiver quietinha.',
    'Que cada novo ciclo traga aprendizados leves, encontros bons e motivos para agradecer.',
    'Nunca se esqueça: descansar também é necessário, e cuidar de si também é uma conquista.',
    'Que você tenha liberdade para mudar de ideia, recomeçar e escolher o que faz bem ao seu coração.',
    'Que a sua presença seja celebrada por quem sabe reconhecer pessoas de verdade.',
    'Você merece dias tranquilos, sonhos possíveis, risadas espontâneas e abraços que acolhem.',
    'Que a fé fortaleça seus passos e a esperança ilumine até os caminhos que ainda não conhece.'
  ];

  const typedMessage = $('#typedMessage');
  const messageCounter = $('#messageCounter');

  let messageIndex = 0;
  let typingInterval = null;

  function typeMessage(index) {
    if (!typedMessage || !messageCounter) return;

    clearInterval(typingInterval);

    messageIndex = (index + messages.length) % messages.length;

    const message = messages[messageIndex];

    messageCounter.textContent =
      `${String(messageIndex + 1).padStart(2, '0')} / ${String(messages.length).padStart(2, '0')}`;

    typedMessage.textContent = '';

    if (reducedMotion) {
      typedMessage.textContent = message;
      return;
    }

    let position = 0;

    typingInterval = setInterval(() => {
      typedMessage.textContent += message.charAt(position++);

      if (position >= message.length) {
        clearInterval(typingInterval);
      }
    }, 30);
  }

  typeMessage(0);

  $('#nextMessage')?.addEventListener('click', () => {
    typeMessage(messageIndex + 1);
  });

  // Copiar a mensagem atual.
  $('#copyMessage')?.addEventListener('click', async () => {
    const message = messages[messageIndex];

    try {
      await navigator.clipboard.writeText(message);
      showToast('♡ Frase copiada com carinho!');
    } catch {
      showToast('Selecione e copie a frase. ♡');
    }
  });

  // Modal acessível para estrelas e envelopes.
  const modal = $('#messageModal');
  const modalTitle = $('#modalTitle');
  const modalMessage = $('#modalMessage');

  let lastFocus = null;

  function openModal(title, message) {
    if (!modal || !modalTitle || !modalMessage) return;

    lastFocus = document.activeElement;

    modalTitle.textContent = title;
    modalMessage.textContent = message;

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');

    document.body.style.overflow = 'hidden';

    $('.modal-close', modal)?.focus();
  }

  function closeModal() {
    if (!modal) return;

    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');

    document.body.style.overflow = '';

    lastFocus?.focus?.();
  }

  $$('[data-close]', modal || document).forEach(element => {
    element.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', event => {
    if (
      event.key === 'Escape' &&
      modal?.classList.contains('open')
    ) {
      closeModal();
    }
  });

  $$('.wish-star, .envelope').forEach(button => {
    button.addEventListener('click', () => {
      openModal(
        button.dataset.title || 'Um carinho para você',
        button.dataset.message || 'Que coisas bonitas encontrem seu caminho.'
      );

      petalBurst(12);
    });
  });

  // Carta com efeito de escrita e opção de reiniciar.
  const letterText = $('#letterText');
  const writeLetter = $('#writeLetter');

  const letterSource =
    letterText?.dataset.text?.replace(/\\n/g, '\n') || '';

  let letterTimer = null;

  writeLetter?.addEventListener('click', () => {
    clearInterval(letterTimer);

    if (!letterText) return;

    if (letterText.dataset.complete === 'true') {
      letterText.textContent = '';
      letterText.dataset.complete = 'false';

      writeLetter.innerHTML = 'LER A CARTA <span>↗</span>';
      return;
    }

    letterText.textContent = '';

    if (reducedMotion) {
      letterText.textContent = letterSource;
      letterText.dataset.complete = 'true';

      writeLetter.innerHTML =
        'RECOMEÇAR LEITURA <span>↻</span>';

      return;
    }

    let index = 0;

    writeLetter.textContent = 'ESCREVENDO…';

    letterTimer = setInterval(() => {
      letterText.textContent += letterSource.charAt(index++);

      if (index >= letterSource.length) {
        clearInterval(letterTimer);
        letterTimer = null;

        letterText.dataset.complete = 'true';

        writeLetter.innerHTML =
          'RECOMEÇAR LEITURA <span>↻</span>';
      }
    }, 17);
  });

  // Avisos discretos.
  let toastTimer;

  function showToast(message) {
    const toast = $('#toast');

    if (!toast) return;

    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2800);
  }

  // Chuva de pétalas final.
  $('#heartRain')?.addEventListener('click', () => {
    petalBurst(65);
    showToast('♡ Um carinho enviado para você!');
  });

  // Barra de progresso e botão para voltar ao topo.
  const progress = $('#scrollProgress');
  const backTop = $('#backTop');

  function updateScrollUI() {
    const max =
      document.documentElement.scrollHeight - innerHeight;

    const percent =
      max > 0 ? (scrollY / max) * 100 : 0;

    if (progress) {
      progress.style.width = `${percent}%`;
    }

    backTop?.classList.toggle('visible', scrollY > 450);
  }

  addEventListener('scroll', updateScrollUI, {
    passive: true
  });

  addEventListener('resize', updateScrollUI);

  updateScrollUI();

  backTop?.addEventListener('click', () => {
    scrollTo({
      top: 0,
      behavior: reducedMotion ? 'auto' : 'smooth'
    });
  });

})();