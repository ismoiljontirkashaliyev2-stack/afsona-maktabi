(() => {
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  const pageProgress = document.getElementById('pageProgress');
  const siteHeader = document.querySelector('.site-header');
  const year = document.getElementById('year');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Layered pointer response: ribbons, architecture, glass cards and CTAs each
  // move at a different depth. It runs only for fine pointers and respects reduced motion.
  const hero = document.querySelector('.hero');
  const heroVisual = document.querySelector('.hero-visual');
  const heroRibbons = document.querySelector('.hero-ribbons');
  const floatCards = Array.from(document.querySelectorAll('.hero-visual .float-layer'));
  const buildingFrame = document.querySelector('.building-frame');
  const heroButtons = Array.from(document.querySelectorAll('.hero-actions .button'));
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (hero && heroVisual && !reduceMotion && finePointer && window.innerWidth > 900) {
    let pointerFrame = 0;
    let lastPointer = null;

    const resetPointerScene = () => {
      hero.style.setProperty('--cursor-x', '62%');
      hero.style.setProperty('--cursor-y', '45%');
      heroVisual.style.setProperty('--pointer-x', '0px');
      heroVisual.style.setProperty('--pointer-y', '0px');
      if (heroRibbons) {
        heroRibbons.style.setProperty('--ribbon-x', '0px');
        heroRibbons.style.setProperty('--ribbon-y', '0px');
      }
      if (buildingFrame) {
        buildingFrame.style.setProperty('--building-tilt-x', '0deg');
        buildingFrame.style.setProperty('--building-tilt-y', '0deg');
      }
      floatCards.forEach((card) => {
        card.style.setProperty('--card-tilt-x', '0deg');
        card.style.setProperty('--card-tilt-y', '0deg');
        card.style.setProperty('--card-x', '0px');
        card.style.setProperty('--card-y', '0px');
        card.style.setProperty('--shine-x', '50%');
        card.style.setProperty('--shine-y', '35%');
      });
      heroButtons.forEach((button) => {
        button.style.setProperty('--mag-x', '0px');
        button.style.setProperty('--mag-y', '0px');
      });
    };

    const renderPointerScene = () => {
      pointerFrame = 0;
      if (!lastPointer) return;
      const bounds = hero.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((lastPointer.x - bounds.left) / bounds.width - .5) * 2));
      const ny = Math.max(-1, Math.min(1, ((lastPointer.y - bounds.top) / bounds.height - .5) * 2));
      const px = (nx * 10).toFixed(2);
      const py = (ny * 8).toFixed(2);
      hero.style.setProperty('--cursor-x', `${((nx + 1) * 50).toFixed(2)}%`);
      hero.style.setProperty('--cursor-y', `${((ny + 1) * 50).toFixed(2)}%`);
      heroVisual.style.setProperty('--pointer-x', `${px}px`);
      heroVisual.style.setProperty('--pointer-y', `${py}px`);

      if (heroRibbons) {
        heroRibbons.style.setProperty('--ribbon-x', `${(nx * -18).toFixed(2)}px`);
        heroRibbons.style.setProperty('--ribbon-y', `${(ny * -11).toFixed(2)}px`);
      }

      if (buildingFrame) {
        buildingFrame.style.setProperty('--building-tilt-x', `${(nx * 3.2).toFixed(2)}deg`);
        buildingFrame.style.setProperty('--building-tilt-y', `${(ny * -2.6).toFixed(2)}deg`);
      }

      const depth = [1.05, -.9, .72];
      floatCards.forEach((card, index) => {
        const rect = card.getBoundingClientRect();
        const localX = Math.max(-1, Math.min(1, ((lastPointer.x - (rect.left + rect.width / 2)) / (rect.width * .9))));
        const localY = Math.max(-1, Math.min(1, ((lastPointer.y - (rect.top + rect.height / 2)) / (rect.height * .9))));
        const distX = lastPointer.x - (rect.left + rect.width / 2);
        const distY = lastPointer.y - (rect.top + rect.height / 2);
        const distance = Math.sqrt(distX * distX + distY * distY);
        const influence = Math.max(.22, 1 - distance / (bounds.width * .82));
        const tiltX = localX * 5.2 * influence;
        const tiltY = localY * -4.6 * influence;
        card.style.setProperty('--card-tilt-x', `${tiltX.toFixed(2)}deg`);
        card.style.setProperty('--card-tilt-y', `${tiltY.toFixed(2)}deg`);
        card.style.setProperty('--card-x', `${(nx * 9 * depth[index]).toFixed(2)}px`);
        card.style.setProperty('--card-y', `${(ny * 7 * depth[index]).toFixed(2)}px`);
        card.style.setProperty('--shine-x', `${((localX + 1) * 50).toFixed(1)}%`);
        card.style.setProperty('--shine-y', `${((localY + 1) * 50).toFixed(1)}%`);
      });

      heroButtons.forEach((button) => {
        const rect = button.getBoundingClientRect();
        const dx = lastPointer.x - (rect.left + rect.width / 2);
        const dy = lastPointer.y - (rect.top + rect.height / 2);
        const distance = Math.sqrt(dx * dx + dy * dy);
        const pull = Math.max(0, 1 - distance / 180);
        button.style.setProperty('--mag-x', `${(dx * pull * .055).toFixed(2)}px`);
        button.style.setProperty('--mag-y', `${(dy * pull * .055).toFixed(2)}px`);
      });
    };

    hero.addEventListener('pointermove', (event) => {
      lastPointer = { x: event.clientX, y: event.clientY };
      if (!pointerFrame) pointerFrame = requestAnimationFrame(renderPointerScene);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      lastPointer = null;
      if (pointerFrame) cancelAnimationFrame(pointerFrame);
      pointerFrame = 0;
      resetPointerScene();
    }, { passive: true });
  }

  if (year) year.textContent = String(new Date().getFullYear());

  const closeMenu = () => {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Menyuni ochish');
    mobileNav.hidden = true;
    document.body.classList.remove('menu-open');
  };

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Menyuni ochish' : 'Menyuni yopish');
      mobileNav.hidden = isOpen;
      document.body.classList.toggle('menu-open', !isOpen);
    });

    mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) closeMenu();
    }, { passive: true });
  }

  if (siteHeader) {
    const updateHeader = () => siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
    window.addEventListener('scroll', updateHeader, { passive: true });
    updateHeader();
  }

  if (pageProgress) {
    let ticking = false;
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
      pageProgress.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    }, { passive: true });
    updateProgress();
  }

  const revealItems = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('visible'));
  } else {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((item) => observer.observe(item));
  }

  const faqButtons = Array.from(document.querySelectorAll('.faq-item button[aria-controls]'));
  faqButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const wasExpanded = button.getAttribute('aria-expanded') === 'true';
      faqButtons.forEach((otherButton) => {
        otherButton.setAttribute('aria-expanded', 'false');
        const panel = document.getElementById(otherButton.getAttribute('aria-controls'));
        if (panel) panel.hidden = true;
      });
      button.setAttribute('aria-expanded', String(!wasExpanded));
      const targetPanel = document.getElementById(button.getAttribute('aria-controls'));
      if (targetPanel) targetPanel.hidden = wasExpanded;
    });
  });

  // Phone details are intentionally inactive until the school supplies its real number.

  // Mouse parallax is applied independently to the original object cut-outs.
  // The base artwork and the initial coordinates remain fixed.
  const objectStage = document.getElementById('referenceObjectStage');
  const sourceObjects = objectStage ? Array.from(objectStage.querySelectorAll('.object-ribbon')) : [];
  const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (objectStage && sourceObjects.length && supportsFinePointer && !reduceMotion) {
    let objectPointerFrame = 0;
    let lastObjectPointer = null;
    const updateObjectParallax = () => {
      objectPointerFrame = 0;
      if (!lastObjectPointer) return;
      const rect = objectStage.getBoundingClientRect();
      const nx = Math.max(-1,Math.min(1,((lastObjectPointer.x-rect.left)/rect.width-.5)*2));
      const ny = Math.max(-1,Math.min(1,((lastObjectPointer.y-rect.top)/rect.height-.5)*2));
      sourceObjects.forEach((object) => {
        const depth = Number(object.dataset.depth || .2);
        const maxMove = 5.5;
        object.style.setProperty('--pointer-x', `${(nx*maxMove*depth).toFixed(2)}px`);
        object.style.setProperty('--pointer-y', `${(ny*maxMove*.72*depth).toFixed(2)}px`);
        object.style.setProperty('--pointer-rotate', `${(nx*.25*depth).toFixed(2)}deg`);
      });
    };
    objectStage.addEventListener('pointermove', (event) => {
      lastObjectPointer = {x:event.clientX,y:event.clientY};
      if (!objectPointerFrame) objectPointerFrame = requestAnimationFrame(updateObjectParallax);
    }, {passive:true});
    objectStage.addEventListener('pointerleave', () => {
      lastObjectPointer = null;
      if (objectPointerFrame) cancelAnimationFrame(objectPointerFrame);
      objectPointerFrame = 0;
      sourceObjects.forEach((object) => {
        object.style.setProperty('--pointer-x','0px');
        object.style.setProperty('--pointer-y','0px');
        object.style.setProperty('--pointer-rotate','0deg');
      });
    }, {passive:true});
  }

  // Persistent navigation: the hero artwork already contains its own visual navigation,
  // so the live accessible header appears only after the visitor scrolls beyond the hero.
  const globalHeader = document.getElementById('globalSiteHeader');
  const globalMenuToggle = document.getElementById('globalMenuToggle');
  const globalNav = document.getElementById('globalNav');
  if (globalHeader) {
    let headerTicking = false;
    const syncGlobalHeader = () => {
      const heroSection = document.getElementById('top');
      const threshold = heroSection ? Math.min(heroSection.offsetHeight * .62, 420) : 260;
      globalHeader.classList.toggle('is-visible', window.scrollY > threshold);
      headerTicking = false;
    };
    const requestHeaderSync = () => {
      if (!headerTicking) {
        window.requestAnimationFrame(syncGlobalHeader);
        headerTicking = true;
      }
    };
    window.addEventListener('scroll', requestHeaderSync, { passive: true });
    window.addEventListener('resize', requestHeaderSync, { passive: true });
    syncGlobalHeader();
  }
  if (globalMenuToggle && globalNav) {
    const closeGlobalMenu = () => {
      globalMenuToggle.setAttribute('aria-expanded', 'false');
      globalMenuToggle.setAttribute('aria-label', 'Menyuni ochish');
      globalNav.classList.remove('is-open');
    };
    globalMenuToggle.addEventListener('click', () => {
      const expanded = globalMenuToggle.getAttribute('aria-expanded') === 'true';
      globalMenuToggle.setAttribute('aria-expanded', String(!expanded));
      globalMenuToggle.setAttribute('aria-label', expanded ? 'Menyuni ochish' : 'Menyuni yopish');
      globalNav.classList.toggle('is-open', !expanded);
    });
    globalNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeGlobalMenu));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeGlobalMenu();
    });
    document.addEventListener('click', event => {
      if (!globalHeader.contains(event.target)) closeGlobalMenu();
    });
  }

  // Pause the layered artwork when it is away from the viewport.
  if (objectStage && 'IntersectionObserver' in window) {
    const stageObserver = new IntersectionObserver(([entry]) => {
      objectStage.classList.toggle('is-on-screen', entry.isIntersecting);
    }, {threshold:0.01});
    stageObserver.observe(objectStage);
  }

  // Keep the mobile source cut-outs lightweight when the hero is out of view.
  const mobileSourceScene = document.querySelector('.mobile-source-scene');
  if (mobileSourceScene && 'IntersectionObserver' in window) {
    const mobileSceneObserver = new IntersectionObserver(([entry]) => {
      mobileSourceScene.classList.toggle('is-on-screen', entry.isIntersecting);
    }, {threshold:0.01});
    mobileSceneObserver.observe(mobileSourceScene);
  }

})();
