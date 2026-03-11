/* ==============================================
   FILHOS DA LAPA – script.js
   Módulos: Nav scroll, Mobile menu,
   Scroll Reveal, Countdown, FAQ Accordion
   ============================================== */

/**
 * Aguarda o DOM estar completamente carregado
 */
document.addEventListener('DOMContentLoaded', function () {

  // =============================================
  // 1. NAVBAR — efeito ao rolar + menu mobile
  // =============================================

  const navbar   = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');

  /**
   * Adiciona/remove a classe 'scrolled' no navbar
   * para ativar o fundo sólido ao rolar
   */
  function handleNavScroll() {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  // Roda na carga para caso já esteja scrollado
  handleNavScroll();
  window.addEventListener('scroll', handleNavScroll, { passive: true });

  /**
   * Toggle do menu hamburguer (mobile)
   */
  navToggle.addEventListener('click', function () {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen);
  });

  /**
   * Fecha o menu ao clicar em um link (mobile)
   */
  navLinks.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      navLinks.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });


  // =============================================
  // 2. SCROLL REVEAL — elementos surgindo ao rolar
  // =============================================

  const revealEls = document.querySelectorAll('.reveal');

  /**
   * Usa IntersectionObserver para adicionar a classe
   * 'visible' assim que o elemento entrar na viewport
   */
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Para de observar após a animação rodar uma vez
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,     // 12% visível já aciona
      rootMargin: '0px 0px -40px 0px'
    });

    revealEls.forEach(function (el) { observer.observe(el); });

  } else {
    // Fallback para browsers sem suporte ao IntersectionObserver
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }


  // =============================================
  // 3. COUNTDOWN — temporizador regressivo
  // =============================================

  /**
   * Define a data/hora alvo do contador.
   * Aqui usamos 48 horas a partir do primeiro acesso,
   * persistindo no sessionStorage para consistência
   * durante a sessão do usuário.
   */
  var COUNTDOWN_KEY = 'filhos_lapa_countdown_end';
  var countdownEnd;

  var stored = sessionStorage.getItem(COUNTDOWN_KEY);

  if (stored) {
    countdownEnd = parseInt(stored, 10);
  } else {
    // 48 horas em milissegundos
    countdownEnd = Date.now() + 48 * 60 * 60 * 1000;
    sessionStorage.setItem(COUNTDOWN_KEY, countdownEnd);
  }

  var cdHours   = document.getElementById('cd-hours');
  var cdMinutes = document.getElementById('cd-minutes');
  var cdSeconds = document.getElementById('cd-seconds');

  /**
   * Formata número com zero à esquerda (ex: 7 → "07")
   */
  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  /**
   * Atualiza os elementos de exibição do timer
   */
  function updateCountdown() {
    var diff = countdownEnd - Date.now();

    if (diff <= 0) {
      // Contador zerado — exibe zeros e para
      cdHours.textContent   = '00';
      cdMinutes.textContent = '00';
      cdSeconds.textContent = '00';
      return;
    }

    var totalSeconds = Math.floor(diff / 1000);
    var hours   = Math.floor(totalSeconds / 3600);
    var minutes = Math.floor((totalSeconds % 3600) / 60);
    var seconds = totalSeconds % 60;

    // Limita a exibição em 99:59:59
    if (hours > 99) hours = 99;

    cdHours.textContent   = pad(hours);
    cdMinutes.textContent = pad(minutes);
    cdSeconds.textContent = pad(seconds);

    // Adiciona micro-animação de "flip" nos segundos
    cdSeconds.classList.remove('flip');
    // Force reflow para reiniciar a animação
    void cdSeconds.offsetWidth;
    cdSeconds.classList.add('flip');
  }

  // Atualiza imediatamente e depois a cada segundo
  if (cdHours && cdMinutes && cdSeconds) {
    updateCountdown();
    setInterval(updateCountdown, 1000);
  }


  // =============================================
  // 4. FAQ ACCORDION
  // =============================================

  var faqQuestions = document.querySelectorAll('.faq-question');

  faqQuestions.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var isExpanded = btn.getAttribute('aria-expanded') === 'true';
      var answer     = btn.nextElementSibling;

      // Fecha todos os outros itens abertos
      faqQuestions.forEach(function (otherBtn) {
        if (otherBtn !== btn) {
          otherBtn.setAttribute('aria-expanded', 'false');
          var otherAnswer = otherBtn.nextElementSibling;
          if (otherAnswer) {
            otherAnswer.classList.remove('open');
          }
        }
      });

      // Alterna o item clicado
      if (isExpanded) {
        btn.setAttribute('aria-expanded', 'false');
        answer.classList.remove('open');
      } else {
        btn.setAttribute('aria-expanded', 'true');
        answer.classList.add('open');
      }
    });
  });


  // =============================================
  // 5. SMOOTH SCROLL para links de âncora
  // =============================================

  /**
   * Garante scroll suave em todos os links internos,
   * compensando a altura fixa do navbar.
   */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');

      // Ignora links que são apenas "#"
      if (targetId === '#') return;

      var target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      var navHeight = navbar ? navbar.offsetHeight : 0;
      var targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight;

      window.scrollTo({
        top: targetTop,
        behavior: 'smooth'
      });
    });
  });


  // =============================================
  // 6. ACTIVE NAV LINK — destaca o link da seção visível
  // =============================================

  var sections    = document.querySelectorAll('section[id]');
  var navAnchors  = document.querySelectorAll('.nav-links a[href^="#"]');
  var navH        = navbar ? navbar.offsetHeight : 70;

  function setActiveNav() {
    var scrollPos = window.scrollY + navH + 60;

    sections.forEach(function (section) {
      var top    = section.offsetTop;
      var bottom = top + section.offsetHeight;

      if (scrollPos >= top && scrollPos < bottom) {
        var id = section.getAttribute('id');
        navAnchors.forEach(function (a) {
          a.classList.remove('active-nav');
          if (a.getAttribute('href') === '#' + id) {
            a.classList.add('active-nav');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', setActiveNav, { passive: true });
  setActiveNav();

});

/* ==============================================
   CSS extra injetado via JS para a classe flip
   (micro-animação dos segundos no contador)
   ============================================== */
(function injectFlipStyle() {
  var style = document.createElement('style');
  style.textContent = [
    '@keyframes flip {',
    '  0%   { transform: translateY(-4px); opacity: 0.5; }',
    '  100% { transform: translateY(0);    opacity: 1;   }',
    '}',
    '.countdown-num.flip {',
    '  animation: flip 0.25s ease forwards;',
    '}',
    '.nav-links .active-nav {',
    '  color: #c0a562 !important;',
    '  opacity: 1 !important;',
    '}'
  ].join('\n');
  document.head.appendChild(style);
}());