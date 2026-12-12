/**
 * M. Surya Teja — Bernabéu After Dark Portfolio Interactions
 * Handles sticky header state, accessible modal drawer, scrollspy,
 * case study disclosures, clipboard copy, and reduced-motion reveals.
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Dynamic footer year
  const currentYearEl = document.getElementById('currentYear');
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  /* ========================================================================
     1. Sticky Header Scroll State
     ======================================================================== */
  const siteHeader = document.getElementById('siteHeader');
  if (siteHeader) {
    const syncHeaderState = () => {
      siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    syncHeaderState();
    window.addEventListener('scroll', syncHeaderState, { passive: true });
  }

  /* ========================================================================
     2. Mobile Navigation Drawer (Native Modal <dialog>)
     ======================================================================== */
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileDrawerPanel = document.getElementById('mobileDrawerPanel');
  const mobileMenuOpen = document.getElementById('mobileMenuOpen');
  const mobileMenuClose = document.getElementById('mobileMenuClose');

  if (mobileDrawer && mobileDrawerPanel && mobileMenuOpen && mobileMenuClose) {
    const openDrawer = () => {
      if (!mobileDrawer.open) {
        mobileDrawer.showModal();
        mobileMenuOpen.setAttribute('aria-expanded', 'true');
      }
    };

    const closeDrawer = () => {
      if (mobileDrawer.open) {
        mobileDrawer.close();
      }
    };

    mobileMenuOpen.addEventListener('click', openDrawer);
    mobileMenuClose.addEventListener('click', closeDrawer);

    mobileDrawer.addEventListener('close', () => {
      mobileMenuOpen.setAttribute('aria-expanded', 'false');
    });

    // Backdrop click outside the sheet dismisses the modal drawer
    mobileDrawer.addEventListener('click', (event) => {
      if (!mobileDrawerPanel.contains(event.target)) {
        closeDrawer();
      }
    });

    // Close drawer automatically after selecting a section link
    mobileDrawer.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        closeDrawer();
      });
    });
  }

  /* ========================================================================
     3. Scrollspy (Accurate Active Section Tracking)
     ======================================================================== */
  const desktopLinks = Array.from(document.querySelectorAll('#desktopNavList .nav-link'));
  const drawerLinks = Array.from(document.querySelectorAll('.drawer-nav-link'));
  const allNavLinks = [...desktopLinks, ...drawerLinks];

  const setActiveNavTarget = (sectionId) => {
    allNavLinks.forEach((link) => {
      const isMatch = Boolean(sectionId) && link.getAttribute('href') === `#${sectionId}`;
      link.classList.toggle('is-active', isMatch);
      link.setAttribute('aria-current', isMatch ? 'true' : 'false');
    });
  };

  const trackedIds = ['hero', 'about', 'expertise', 'experience', 'projects', 'principles', 'education', 'contact'];
  const trackedSections = trackedIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const navTargetMap = {
    hero: '',
    about: 'about',
    expertise: 'expertise',
    experience: 'experience',
    projects: 'projects',
    principles: 'projects',
    education: 'projects',
    contact: 'contact',
  };

  const updateScrollspy = () => {
    const anchorY = window.scrollY + Math.round(window.innerHeight * 0.32);
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
    if (atBottom) {
      setActiveNavTarget('contact');
      return;
    }

    let currentId = 'hero';
    for (const sec of trackedSections) {
      if (sec.offsetTop <= anchorY) {
        currentId = sec.id;
      }
    }
    setActiveNavTarget(navTargetMap[currentId] ?? '');
  };

  updateScrollspy();
  window.addEventListener('scroll', updateScrollspy, { passive: true });

  /* ========================================================================
     4. Expand / Collapse All Project Case Studies
     ======================================================================== */
  const projectsSection = document.getElementById('projects');
  const toggleAllBtn = document.getElementById('toggleAllProjectsBtn');
  const toggleAllLabel = document.getElementById('toggleAllProjectsLabel');

  if (projectsSection && toggleAllBtn && toggleAllLabel) {
    const caseDisclosures = Array.from(projectsSection.querySelectorAll('.project-case-disclosure'));

    const syncToggleAllButton = () => {
      const anyOpen = caseDisclosures.some((details) => details.open);
      toggleAllBtn.setAttribute('aria-expanded', String(anyOpen));
      toggleAllLabel.textContent = anyOpen ? 'Collapse All Case Studies' : 'Expand All Case Studies';
    };

    toggleAllBtn.addEventListener('click', () => {
      const anyOpen = caseDisclosures.some((details) => details.open);
      const nextOpen = !anyOpen;
      caseDisclosures.forEach((details) => {
        details.open = nextOpen;
      });
      syncToggleAllButton();
    });

    // toggle events on <details> do not bubble, so capture at the container
    projectsSection.addEventListener(
      'toggle',
      (event) => {
        if (event.target instanceof HTMLDetailsElement && event.target.classList.contains('project-case-disclosure')) {
          syncToggleAllButton();
        }
      },
      { capture: true }
    );

    syncToggleAllButton();
  }

  /* ========================================================================
     4b. Timeline -> Case Study Deep-Link & Auto-Open
     ======================================================================== */
  document.querySelectorAll('[data-open-case]').forEach((link) => {
    link.addEventListener('click', () => {
      const targetId = link.getAttribute('data-open-case');
      if (!targetId) return;
      const card = document.getElementById(targetId);
      const disclosure = card?.querySelector('.project-case-disclosure');
      if (disclosure && !disclosure.open) {
        disclosure.open = true;
      }
    });
  });

  /* ========================================================================
     5. Clipboard Copy & Live Toast Notifications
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
    }, 2400);
  };

  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const value = button.getAttribute('data-copy');
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied ${value} to clipboard`);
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
        showToast(`Copied ${value} to clipboard`);
      }
    });
  });

  /* ========================================================================
     6. Scroll Reveal (Opt-in when prefers-reduced-motion is no-preference)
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
          { rootMargin: '0px 0px -6% 0px', threshold: 0.04 }
        );

        pending.forEach((el) => revealObserver.observe(el));
      }
    }
  }

  /* ========================================================================
     6b. Career Timeline Scroll-Driven Progress & Node Activation
     ======================================================================== */
  const timelineEl = document.querySelector('.timeline');
  if (timelineEl) {
    const timelineItems = Array.from(timelineEl.querySelectorAll('.timeline-item'));

    if (prefersReducedMotion) {
      timelineEl.style.setProperty('--timeline-progress', '1');
      timelineItems.forEach((item) => item.classList.add('is-reached'));
    } else {
      const supportsViewTimeline = CSS.supports('(animation-timeline: view()) and (animation-range: cover)');
      let ticking = false;

      const updateTimelineProgress = () => {
        ticking = false;
        const rect = timelineEl.getBoundingClientRect();
        const vh = window.innerHeight || document.documentElement.clientHeight;
        const cover = (vh - rect.top) / (vh + rect.height);
        const progress = Math.min(1, Math.max(0, (cover - 0.2) / 0.45));

        if (!supportsViewTimeline) {
          timelineEl.style.setProperty('--timeline-progress', progress.toFixed(4));
        }

        const spineStartY = rect.top + 8;
        const spineLength = Math.max(1, rect.height - 20);
        const lineTipY = spineStartY + progress * spineLength;

        timelineItems.forEach((item) => {
          const itemRect = item.getBoundingClientRect();
          const nodeY = itemRect.top + 16;
          item.classList.toggle('is-reached', lineTipY >= nodeY);
        });
      };

      const onTimelineScroll = () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateTimelineProgress);
        }
      };

      updateTimelineProgress();
      window.addEventListener('scroll', onTimelineScroll, { passive: true });
      window.addEventListener('resize', onTimelineScroll, { passive: true });
    }
  }

  /* ========================================================================
     7. Back to Top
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
