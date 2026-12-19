/**
 * M. Surya Teja — Minimal Engineering Portfolio Interactions
 * Handles sticky header state, accessible swipeable mobile drawer,
 * scrollspy, clipboard copy toast, and reduced-motion scroll reveals.
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Dynamic footer year
  const currentYearEl = document.getElementById('currentYear');
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  /* ========================================================================
     0. Theme Switcher (Classic / Stadium Noir with localStorage persistence)
     ======================================================================== */
  const THEME_KEY = 'portfolio-theme';
  const INTRO_KEY = 'portfolio-intro-seen';
  const themeButtons = Array.from(document.querySelectorAll('[data-theme-option]'));
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  /* ========================================================================
     0b. Cinematic Football Pitch Split Intro (Stadium Noir · Once/Session)
     ======================================================================== */
  const rootEl = document.documentElement;
  const introEl = document.getElementById('pitchIntro');
  const skipIntroBtn = document.getElementById('skipIntroBtn');
  let finishIntroTimer = null;
  let failsafeIntroTimer = null;
  let skipIntroCleanupTimer = null;
  let introFinished = false;

  const finalizeIntro = () => {
    if (introFinished) return;
    introFinished = true;
    if (finishIntroTimer) clearTimeout(finishIntroTimer);
    if (failsafeIntroTimer) clearTimeout(failsafeIntroTimer);
    if (skipIntroCleanupTimer) clearTimeout(skipIntroCleanupTimer);
    rootEl.classList.remove('intro-active');
    if (introEl) {
      introEl.classList.remove('is-skipping');
      introEl.hidden = true;
    }
    document.removeEventListener('keydown', onIntroKeydown);
  };

  const skipIntro = () => {
    if (introFinished) return;
    if (finishIntroTimer) clearTimeout(finishIntroTimer);
    if (introEl) {
      introEl.classList.add('is-skipping');
    }
    skipIntroCleanupTimer = setTimeout(finalizeIntro, 230);
  };

  const onIntroKeydown = (event) => {
    if (event.key === 'Escape') {
      skipIntro();
    }
  };

  if (rootEl.classList.contains('intro-active') && introEl) {
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      // Ignore storage errors in restricted browsing modes
    }

    introEl.hidden = false;
    document.addEventListener('keydown', onIntroKeydown);

    if (skipIntroBtn) {
      skipIntroBtn.addEventListener('click', skipIntro);
    }

    // Normal completion at 3.5s matching CSS choreography
    finishIntroTimer = setTimeout(finalizeIntro, 3520);
    // Hard fail-safe guaranteeing the portfolio is never blocked
    failsafeIntroTimer = setTimeout(finalizeIntro, 4000);
  } else if (introEl) {
    introEl.hidden = true;
  }

  const applyTheme = (theme) => {
    const nextTheme = theme === 'noir' ? 'noir' : 'classic';
    rootEl.setAttribute('data-theme', nextTheme);

    themeButtons.forEach((btn) => {
      const isSelected = btn.getAttribute('data-theme-option') === nextTheme;
      btn.setAttribute('aria-pressed', String(isSelected));
    });

    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', nextTheme === 'noir' ? '#151515' : '#FAF8F5');
    }

    try {
      localStorage.setItem(THEME_KEY, nextTheme);
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  };

  if (themeButtons.length > 0) {
    const initialTheme = rootEl.getAttribute('data-theme') === 'noir' ? 'noir' : 'classic';
    themeButtons.forEach((btn) => {
      const isSelected = btn.getAttribute('data-theme-option') === initialTheme;
      btn.setAttribute('aria-pressed', String(isSelected));
      btn.addEventListener('click', () => {
        const chosen = btn.getAttribute('data-theme-option');
        if (chosen !== rootEl.getAttribute('data-theme')) {
          applyTheme(chosen);
        }
      });
    });
  }

  /* ========================================================================
     1. Sticky Header Scroll State
     ======================================================================== */
  const siteHeader = document.getElementById('siteHeader');
  if (siteHeader) {
    const syncHeaderState = () => {
      siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    syncHeaderState();
    window.addEventListener('scroll', syncHeaderState, { passive: true });
  }

  /* ========================================================================
     2. Mobile Navigation Drawer (Native Modal <dialog> + Scroll-Snap)
     ======================================================================== */
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerScroller = document.getElementById('drawerScroller');
  const drawerSheet = document.getElementById('drawerSheet');
  const mobileMenuOpen = document.getElementById('mobileMenuOpen');
  const mobileMenuClose = document.getElementById('mobileMenuClose');

  if (mobileDrawer && drawerScroller && drawerSheet && mobileMenuOpen && mobileMenuClose) {
    const supportsScrollTimeline = CSS.supports('animation-timeline: scroll()');
    const supportsScrollInitialTarget = CSS.supports('scroll-initial-target', 'nearest');

    const openDrawer = async () => {
      if (mobileDrawer.open) return;
      mobileDrawer.showModal();

      if (!supportsScrollInitialTarget) {
        drawerScroller.scrollTo({ left: 0, behavior: 'instant' });
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve))
        );
      }

      drawerScroller.scrollTo({ left: drawerSheet.offsetWidth, behavior: 'auto' });
    };

    const closeDrawer = () => {
      if (!mobileDrawer.open) return;
      drawerScroller.scrollTo({ left: 0, behavior: 'auto' });
    };

    const onDrawerOpened = () => {
      mobileMenuOpen.setAttribute('aria-expanded', 'true');
    };

    const onDrawerClosed = () => {
      if (mobileDrawer.open) {
        mobileDrawer.close();
      }
      mobileMenuOpen.setAttribute('aria-expanded', 'false');
    };

    // Fallback backdrop fade when scroll-driven animations are unavailable
    if (!supportsScrollTimeline) {
      drawerScroller.addEventListener(
        'scroll',
        () => {
          const width = drawerSheet.offsetWidth || 1;
          const ratio = Math.min(1, Math.max(0, drawerScroller.scrollLeft / width));
          mobileDrawer.style.setProperty('--drawer-backdrop', String(ratio));
        },
        { passive: true }
      );
    }

    const visibleThreshold = 1 / Math.max(1, window.innerWidth);
    const drawerObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        if (entry.intersectionRatio < visibleThreshold && mobileDrawer.open) {
          onDrawerClosed();
        } else if (entry.intersectionRatio === 1) {
          onDrawerOpened();
        }
      },
      { root: mobileDrawer, threshold: [visibleThreshold, 1] }
    );
    drawerObserver.observe(drawerSheet);

    mobileMenuOpen.addEventListener('click', openDrawer);
    mobileMenuClose.addEventListener('click', closeDrawer);

    mobileDrawer.addEventListener('click', (event) => {
      if (!drawerSheet.contains(event.target)) {
        closeDrawer();
      }
    });

    mobileDrawer.addEventListener('cancel', (event) => {
      if (event.cancelable) {
        event.preventDefault();
        closeDrawer();
      }
    });

    mobileDrawer.addEventListener('close', () => {
      mobileMenuOpen.setAttribute('aria-expanded', 'false');
    });

    mobileDrawer.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        closeDrawer();
      });
    });
  }

  /* ========================================================================
     3. Scrollspy
     ======================================================================== */
  const navLinks = Array.from(
    document.querySelectorAll('#desktopNavList .nav-link, .drawer-nav-link')
  );

  const setActiveNavTarget = (sectionId) => {
    navLinks.forEach((link) => {
      const isMatch = Boolean(sectionId) && link.getAttribute('href') === `#${sectionId}`;
      link.classList.toggle('is-active', isMatch);
      link.setAttribute('aria-current', isMatch ? 'true' : 'false');
    });
  };

  const trackedIds = ['hero', 'projects', 'experience', 'skills', 'contact'];
  const trackedSections = trackedIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const updateScrollspy = () => {
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
    if (atBottom) {
      setActiveNavTarget('contact');
      return;
    }

    const anchorY = window.scrollY + Math.round(window.innerHeight * 0.3);
    let currentId = 'hero';
    for (const sec of trackedSections) {
      if (sec.offsetTop <= anchorY) {
        currentId = sec.id;
      }
    }
    setActiveNavTarget(currentId === 'hero' ? '' : currentId);
  };

  updateScrollspy();
  window.addEventListener('scroll', updateScrollspy, { passive: true });

  /* ========================================================================
     4. Clipboard Copy & Toast Notification
     ======================================================================== */
  const toastEl = document.getElementById('toastNotification');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2200);
  };

  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const value = button.getAttribute('data-copy');
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
        showToast('Email copied');
      } catch {
        const temp = document.createElement('textarea');
        temp.value = value;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        showToast('Email copied');
      }
    });
  });

  /* ========================================================================
     5. Subtle Scroll Reveal
     ======================================================================== */
  const revealTargets = Array.from(document.querySelectorAll('[data-reveal]'));
  if (revealTargets.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealTargets.forEach((el) => el.classList.add('is-revealed'));
    } else {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const pending = [];

      revealTargets.forEach((el) => {
        if (el.getBoundingClientRect().top < vh * 0.96) {
          el.classList.add('is-revealed');
        } else {
          pending.push(el);
        }
      });

      if (pending.length > 0) {
        const revealObserver = new IntersectionObserver(
          (entries, obs) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                obs.unobserve(entry.target);
              }
            });
          },
          { rootMargin: '0px 0px -4% 0px', threshold: 0.04 }
        );

        pending.forEach((el) => revealObserver.observe(el));
      }
    }
  }

  /* ========================================================================
     6. Back to Top
     ======================================================================== */
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }
});
