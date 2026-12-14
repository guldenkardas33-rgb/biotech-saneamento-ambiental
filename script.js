/* ==========================================================================
   BIOTECH SANEAMENTO AMBIENTAL — script.js
   Autor: (seu nome / agência)
   Descrição: Interações e validações do site institucional
   ========================================================================== */

(function () {
  'use strict';

  /* ============================= UTILITÁRIOS ============================= */
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================= HEADER: SHADOW AO ROLAR ============================= */
  const header = $('#siteHeader');
  const onScrollHeader = () => {
    if (!header) return;
    if (window.scrollY > 10) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* ============================= MENU MOBILE ============================= */
  const navToggle = $('#navToggle');
  const navList   = $('#navList');

  const closeMenu = () => {
    if (!navList || !navToggle) return;
    navList.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Abrir menu');
  };

  const openMenu = () => {
    if (!navList || !navToggle) return;
    navList.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Fechar menu');
  };

  if (navToggle && navList) {
    navToggle.addEventListener('click', () => {
      const isOpen = navList.classList.contains('open');
      isOpen ? closeMenu() : openMenu();
    });

    // Fechar ao clicar em qualquer link do menu
    $$('a', navList).forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    // Fechar ao clicar fora
    document.addEventListener('click', (e) => {
      if (!navList.classList.contains('open')) return;
      if (navList.contains(e.target) || navToggle.contains(e.target)) return;
      closeMenu();
    });

    // Fechar ao pressionar ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ============================= SMOOTH SCROLL (compensando header) ============================= */
  const headerHeight = () => header ? header.offsetHeight : 76;

  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#' || href.length < 2) return;

      const target = document.getElementById(href.slice(1));
      if (!target) return;

      e.preventDefault();

      const top = target.getBoundingClientRect().top + window.scrollY - headerHeight() - 10;

      window.scrollTo({
        top,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });

      // Atualiza URL sem pular
      history.pushState(null, '', href);
    });
  });

  /* ============================= BACK TO TOP ============================= */
  const backToTop = $('#backToTop');
  if (backToTop) {
    const toggleBackToTop = () => {
      if (window.scrollY > 400) backToTop.classList.add('visible');
      else backToTop.classList.remove('visible');
    };
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    toggleBackToTop();

    backToTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }

  /* ============================= ANO DINÂMICO NO FOOTER ============================= */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ============================= CONTADORES ANIMADOS ============================= */
  const counters = $$('[data-count]');

  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute('data-count'), 10) || 0;
    const duration = 1600;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString('pt-BR');

      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString('pt-BR');
    };

    if (prefersReducedMotion) {
      el.textContent = target.toLocaleString('pt-BR');
      return;
    }
    requestAnimationFrame(step);
  };

  if (counters.length) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    counters.forEach((c) => counterObserver.observe(c));
  }

  /* ============================= REVEAL ON SCROLL ============================= */
  // Aplica .reveal a elementos que queiramos animar
  const revealTargets = [
    '.sobre-card',
    '.servico-card',
    '.processo-item',
    '.faq-item',
    '.numero-card',
    '.contato-info',
    '.contato-form',
    '.sobre-ficha',
  ];

  const revealEls = $$(revealTargets.join(','));
  if (revealEls.length && !prefersReducedMotion) {
    revealEls.forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${Math.min(i * 40, 300)}ms`;
    });

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ============================= FAQ: FECHAR OS DEMAIS AO ABRIR ============================= */
  const faqItems = $$('.faq-item');
  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item && other.open) other.open = false;
      });
    });
  });

  /* ============================= MÁSCARA DE TELEFONE ============================= */
  const phoneInput = $('input[name="telefone"]');

  const maskPhone = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 11);

    if (digits.length === 0) return '';
    if (digits.length <= 2) return `(${digits}`;
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
      e.target.value = maskPhone(e.target.value);
    });
  }

  /* ============================= VALIDAÇÃO DE E-MAIL ============================= */
  const isValidEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).trim());

  const isValidPhone = (phone) => {
    const digits = String(phone).replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 11;
  };

  /* ============================= VALIDAÇÃO E ENVIO DO FORMULÁRIO ============================= */
  const form = $('#contactForm');
  const feedback = $('#formFeedback');

  const showError = (field, message) => {
    field.classList.add('error');
    if (feedback) {
      feedback.textContent = message;
      feedback.classList.remove('success');
      feedback.classList.add('error');
    }
  };

  const clearErrors = () => {
    $$('.error', form).forEach((el) => el.classList.remove('error'));
    if (feedback) {
      feedback.textContent = '';
      feedback.classList.remove('error', 'success');
    }
  };

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors();

      const nome     = form.nome.value.trim();
      const email    = form.email.value.trim();
      const telefone = form.telefone.value.trim();
      const assunto  = form.assunto.value.trim();
      const mensagem = form.mensagem.value.trim();
      const lgpd     = form.lgpd.checked;

      // Nome
      if (nome.length < 3) {
        showError(form.nome, 'Por favor, informe seu nome completo.');
        form.nome.focus();
        return;
      }

      // E-mail
      if (!isValidEmail(email)) {
        showError(form.email, 'Informe um e-mail válido.');
        form.email.focus();
        return;
      }

      // Telefone
      if (!isValidPhone(telefone)) {
        showError(form.telefone, 'Informe um telefone válido com DDD.');
        form.telefone.focus();
        return;
      }

      // Mensagem
      if (mensagem.length < 10) {
        showError(form.mensagem, 'Descreva sua necessidade com pelo menos 10 caracteres.');
        form.mensagem.focus();
        return;
      }

      // LGPD
      if (!lgpd) {
        if (feedback) {
          feedback.textContent = 'É necessário aceitar a Política de Privacidade para continuar.';
          feedback.classList.add('error');
        }
        return;
      }

      /* Monta mensagem para envio via WhatsApp
         (fallback ideal enquanto não há back-end configurado) */
      const texto =
        `*Novo contato pelo site*\n\n` +
        `*Nome:* ${nome}\n` +
        `*E-mail:* ${email}\n` +
        `*Telefone:* ${telefone}\n` +
        `*Assunto:* ${assunto || 'Não informado'}\n\n` +
        `*Mensagem:*\n${mensagem}`;

      const whatsUrl = `https://wa.me/5517991255546?text=${encodeURIComponent(texto)}`;

      if (feedback) {
        feedback.textContent = 'Redirecionando para o WhatsApp...';
        feedback.classList.remove('error');
        feedback.classList.add('success');
      }

      // Abre o WhatsApp em nova aba após pequeno delay
      setTimeout(() => {
        window.open(whatsUrl, '_blank', 'noopener');
        form.reset();
        if (feedback) {
          feedback.textContent = 'Mensagem preparada! Se o WhatsApp não abrir, verifique o bloqueador de pop-ups.';
        }
      }, 600);
    });

    // Remove erro ao digitar
    $$('input, textarea, select', form).forEach((field) => {
      field.addEventListener('input', () => {
        field.classList.remove('error');
      });
    });
  }

  /* ============================= LAZY: pausa animações fora da tela (performance) ============================= */
  if ('IntersectionObserver' in window) {
    const perfObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // Pausa animações CSS em elementos fora da tela
          entry.target.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
        });
      },
      { threshold: 0 }
    );

    $$('.bubble, .glass-card, .whats-float').forEach((el) => perfObserver.observe(el));
  }

  /* ============================= LOG DE BOAS-VINDAS (remova em produção) ============================= */
  if (typeof console !== 'undefined' && console.log) {
    console.log(
      '%c🌱 Biotech Saneamento Ambiental %c— Site institucional carregado com sucesso',
      'background:#00b894;color:#fff;padding:4px 10px;border-radius:4px;font-weight:bold;',
      'color:#0984e3;font-weight:600;'
    );
  }

})();
