/**
 * Kumaran M — Portfolio UI Controller
 * Syncs Eventopia floating nav, 3D Rack dock tiles, project showcase drawer,
 * real project screenshots, certifications gallery, research paper & profile view.
 */

(function () {
  'use strict';

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const navEl = document.getElementById('epNav');
  const navLinksWrap = document.getElementById('epNavLinks');
  const navPill = document.getElementById('epNavPill');
  const activeDockLabelEl = document.getElementById('activeDockLabel');
  const filterPillsEl = document.getElementById('filterPills');
  const filterCountEl = document.getElementById('filterCount');
  const dashboardMountEl = document.getElementById('dashboardContentMount');
  const dashEyebrowEl = document.getElementById('dashEyebrow');
  const dashHeadingEl = document.getElementById('dashHeading');

  const drawerBackdrop = document.getElementById('bookDrawerBackdrop');
  const drawerCloseBtn = document.getElementById('drawerCloseBtn');
  const drawerCloseActionBtn = document.getElementById('drawerCloseActionBtn');
  const certLightbox = document.getElementById('certLightbox');
  const certLightboxImg = document.getElementById('certLightboxImg');

  let activeDock = 'books';
  let activeCategory = 'All';
  let selectedBookId = null;
  let activeDeckIndex = 0;
  let totalDecks = 0;
  let deckScrollHandler = null;
  let deckWheelHandler = null;
  let lastDeckChangeTime = 0;
  let lockUntil = 0;
  let gestureArmed = true;
  let wheelIdleTimer = null;
  let dwellTimerId = null;
  let countdownIntervalId = null;
  let toastTimerId = null;
  let isProgrammaticScroll = false;
  let arenaCompletedDownward = false;
  const DECK_DWELL_MS = 1000;
  const WHEEL_SILENCE_MS = 260;

  const gentleToastEl = document.getElementById('gentleScrollToast');
  function showGentleScrollToast(subText) {
    if (!gentleToastEl) return;
    const subEl = gentleToastEl.querySelector('.gentle-toast-sub');
    if (subEl && subText) subEl.textContent = subText;
    gentleToastEl.classList.add('visible');
    gentleToastEl.setAttribute('aria-hidden', 'false');
    if (toastTimerId) clearTimeout(toastTimerId);
    toastTimerId = setTimeout(() => {
      gentleToastEl.classList.remove('visible');
      gentleToastEl.setAttribute('aria-hidden', 'true');
    }, 2000);
  }

  // Navbar scroll blur + sliding pill
  function handleScroll() {
    if (!navEl) return;
    navEl.classList.toggle('scrolled', window.scrollY > 36);
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (navLinksWrap && navPill) {
    const buttons = navLinksWrap.querySelectorAll('button[data-dock]');
    buttons.forEach((btn) => {
      btn.addEventListener('mouseenter', () => {
        if (btn.classList.contains('active')) {
          navPill.classList.remove('show');
          return;
        }
        navPill.style.width = `${btn.offsetWidth}px`;
        navPill.style.transform = `translateX(${btn.offsetLeft}px)`;
        navPill.classList.add('show');
      });
    });
    navLinksWrap.addEventListener('mouseleave', () => {
      navPill.classList.remove('show');
    });
  }

  // Lightbox for certificate & screenshot zoom
  function openLightbox(src, alt) {
    if (!certLightbox || !certLightboxImg) return;
    certLightboxImg.src = src;
    certLightboxImg.alt = alt || 'Certificate Preview';
    certLightbox.classList.add('open');
  }

  function closeLightbox() {
    if (certLightbox) certLightbox.classList.remove('open');
  }

  if (certLightbox) {
    certLightbox.addEventListener('click', closeLightbox);
  }

  // Dashboard Switching (Synced with 3D Rack Dock)
  function setActiveDock(dockId, scrollToSection) {
    const item = DATA.dockItems.find((d) => d.id === dockId);
    if (!item) return;

    activeDock = dockId;

    document.querySelectorAll('[data-dock]').forEach((el) => {
      el.classList.toggle('active', el.getAttribute('data-dock') === dockId);
    });

    if (window.Rack3D) {
      window.Rack3D.selectDock(dockId);
    }

    if (activeDockLabelEl) {
      activeDockLabelEl.textContent = item.label.toUpperCase();
    }

    renderDashboardSection(item);

    if (scrollToSection) {
      const sec = document.getElementById('dashboardSection');
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderDashboardSection(item) {
    if (!dashEyebrowEl || !dashHeadingEl || !dashboardMountEl) return;

    dashEyebrowEl.textContent = item.eyebrow;
    dashHeadingEl.innerHTML = `${item.title}<br/><span class="hero-serif">${item.titleEm}</span>`;

    const filterBarWrap = document.getElementById('booksFilterBar');
    if (filterBarWrap) {
      filterBarWrap.style.display = item.id === 'books' ? 'flex' : 'none';
    }

    if (item.id !== 'books') {
      cleanupDeckHandlers();
    }

    if (item.id === 'books') {
      renderBooksGrid();
    } else if (item.id === 'certs') {
      renderCertsView();
    } else if (item.id === 'notes') {
      renderResearchView();
    } else if (item.id === 'about') {
      renderAboutView();
    } else {
      renderHomeView();
    }
  }

  // 1. Projects Grid (12 Real Project Books)
  function renderFilterPills() {
    if (!filterPillsEl) return;
    const cats = ['All', ...new Set(DATA.books.map((b) => b.category))];
    filterPillsEl.innerHTML = cats
      .map(
        (cat) => `
        <button
          type="button"
          class="ep-filter-btn ${cat === activeCategory ? 'active' : ''}"
          data-category="${cat}"
        >${cat}</button>`
      )
      .join('');

    filterPillsEl.querySelectorAll('.ep-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.getAttribute('data-category');
        renderFilterPills();
        renderBooksGrid();
      });
    });
  }

  function cleanupDeckHandlers() {
    if (deckScrollHandler) {
      window.removeEventListener('scroll', deckScrollHandler);
      deckScrollHandler = null;
    }
    if (deckWheelHandler) {
      window.removeEventListener('wheel', deckWheelHandler);
      deckWheelHandler = null;
    }
    if (dwellTimerId) {
      clearTimeout(dwellTimerId);
      dwellTimerId = null;
    }
    if (wheelIdleTimer) {
      clearTimeout(wheelIdleTimer);
      wheelIdleTimer = null;
    }
    if (countdownIntervalId) {
      clearInterval(countdownIntervalId);
      countdownIntervalId = null;
    }
    if (window.MainBeeHoloDeck) {
      window.MainBeeHoloDeck.destroy();
    }
  }

  function renderBooksGrid() {
    if (!dashboardMountEl) return;
    cleanupDeckHandlers();

    const filtered =
      activeCategory === 'All'
        ? DATA.books
        : DATA.books.filter((b) => b.category === activeCategory);

    if (filterCountEl) {
      filterCountEl.textContent = `${filtered.length} OF ${DATA.books.length} PROJECTS`;
    }

    // Group into decks of 3 projects each (Row 1 = Deck 1, Row 2 = Deck 2, etc.)
    const decks = [];
    for (let i = 0; i < filtered.length; i += 3) {
      decks.push(filtered.slice(i, i + 3));
    }
    totalDecks = decks.length;
    if (activeDeckIndex >= totalDecks) activeDeckIndex = 0;

    const buildCardHtml = (b) => {
      const hasPhoto = b.images && b.images.length > 0;
      const topStyle = hasPhoto
        ? `background-image: url('${b.images[0].src}');`
        : `background: linear-gradient(135deg, ${b.coverBg} 0%, ${b.spineColor} 100%);`;
      const stackHtml = (b.stack || [])
        .slice(0, 3)
        .map((s) => `<span>${s}</span>`)
        .join('');
      return `
        <article class="book-card ${b.id === selectedBookId ? 'selected' : ''}" data-book-id="${b.id}">
          <div class="book-card-top ${hasPhoto ? 'has-photo' : ''}" style="${topStyle} color: #fff;">
            <div class="book-card-top-row">
              <span class="book-card-cat">${b.category}</span>
              <span class="book-card-shelf">${b.shelfLabel}</span>
            </div>
            <div style="font-family:var(--ep-mono);font-size:10.5px;opacity:0.9;">
              ${b.status.toUpperCase()} · ${b.year}
            </div>
          </div>
          <div class="book-card-body">
            <h3 class="book-card-title">${b.title}</h3>
            <div class="book-card-sub">${b.subtitle}</div>
            <div class="book-card-stack">${stackHtml}</div>
            <button type="button" class="book-card-btn">
              Open Project Book
              <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px"><path d="M3 11 L11 3"></path><path d="M5 3 H11 V9"></path></svg>
            </button>
          </div>
        </article>`;
    };

    const pad2 = (n) => String(n).padStart(2, '0');

    const jumpPillsHtml = decks
      .map((dk, idx) => {
        const startNum = idx * 3 + 1;
        const endNum = idx * 3 + dk.length;
        return `<span class="deck-jump-pill ${idx === activeDeckIndex ? 'active' : ''}" data-deck-jump="${idx}">Row ${pad2(idx + 1)} (${startNum}–${endNum})</span>`;
      })
      .join('');

    const sideDotsHtml = decks
      .map(
        (_, idx) =>
          `<span class="side-ind-dot ${idx === activeDeckIndex ? 'active' : ''}" data-side-dot="${idx}">${pad2(idx + 1)}</span>`
      )
      .join('');

    const panelsHtml = decks
      .map((dk, idx) => {
        const startNum = idx * 3 + 1;
        const endNum = idx * 3 + dk.length;
        const names = dk.map((x) => x.title).join(' · ');
        return `
        <div class="project-deck-panel ${idx === activeDeckIndex ? 'is-active' : ''}" data-deck-index="${idx}">
          <div class="deck-panel-head">
            <div class="deck-panel-title-wrap">
              <span class="deck-panel-badge">ROW ${pad2(idx + 1)} · PROJECTS ${pad2(startNum)}–${pad2(endNum)}</span>
              <span class="deck-panel-names">${names}</span>
            </div>
            <span class="deck-panel-peek-cue">${idx === activeDeckIndex ? 'IN VIEW (FULL)' : 'SCROLL TO VIEW ↓'}</span>
          </div>
          <div class="deck-pocket-body">
            <div class="deck-pocket-inner">
              <div class="deck-cards-grid">
                ${dk.map(buildCardHtml).join('')}
              </div>
            </div>
          </div>
        </div>`;
      })
      .join('');

    const arenaHeightVh = Math.max(120, decks.length * 85);
    dashboardMountEl.innerHTML = `
      <div class="decks-arena" id="decksArena" style="height: ${arenaHeightVh}vh;">
        <div class="decks-sticky-stage" id="decksStickyStage">
          <div class="decks-progress-bar">
            <div class="decks-tab-pills">${jumpPillsHtml}</div>
            <div class="decks-scroll-hint" id="decksScrollHint">SCROLL TO STEP ONE ROW AT A TIME</div>
          </div>
          <div class="main-bee-holo-stage" id="mainBeeHoloStage">
            <canvas id="mainBeeHoloCanvas" aria-label="3D Bumblebee projecting active row projects rotating in a hologram ring above"></canvas>
            <div class="main-bee-hud-top">
              <div class="bee-holo-hud main-bee-hud-pill">
                <span class="ep-pulse-dot" aria-hidden="true"></span>
                <span id="mainBeeHudLabel"><strong>3D Bee Projector</strong> · Rotating Row Projects on Top</span>
              </div>
              <span class="main-bee-hover-hint" id="mainBeeHoverHint">Hover or click any rotating project above ↗</span>
            </div>
            <div class="bee-thought-wrap main-bee-thought-wrap" id="mainBeeThoughtCloud" aria-live="polite">
              <span class="bee-thought-dot dot-sm" aria-hidden="true"></span>
              <span class="bee-thought-dot dot-md" aria-hidden="true"></span>
              <div class="bee-thought-cloud">
                <svg class="bee-cloud-outline" viewBox="0 0 340 165" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M58 134 C24 134 10 112 18 88 C6 66 26 42 54 44 C66 16 112 10 138 28 C164 6 220 10 238 36 C268 24 304 42 304 72 C328 84 326 118 296 130 C282 148 246 150 226 138 C202 154 156 152 136 138 C110 152 72 148 58 134 Z" />
                </svg>
                <div class="bee-cloud-content">
                  <div class="bee-cloud-pic" id="mainBeeCloudPicWrap"></div>
                  <div class="bee-cloud-text">
                    <div class="bee-cloud-tag" id="mainBeeCloudTag">ROW 01 · ROTATING</div>
                    <p class="bee-cloud-quote" id="mainBeeCloudQuote"></p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="decks-stack-viewport" id="decksStackViewport">
            ${panelsHtml}
          </div>
          <aside class="decks-side-indicator" id="decksSideIndicator" aria-label="Scroll progress through project rows">
            <span class="side-ind-label">SCROLL</span>
            <div class="side-ind-track">
              <div class="side-ind-fill" id="sideIndFill"></div>
            </div>
            <div class="side-ind-dots">${sideDotsHtml}</div>
            <span class="side-ind-arrow" id="sideIndArrow" aria-hidden="true">↓</span>
          </aside>
        </div>
      </div>`;

    const arenaEl = document.getElementById('decksArena');
    const stickyEl = document.getElementById('decksStickyStage');
    const scrollHintEl = document.getElementById('decksScrollHint');
    const panelEls = Array.from(dashboardMountEl.querySelectorAll('.project-deck-panel'));
    const pillEls = Array.from(dashboardMountEl.querySelectorAll('.deck-jump-pill'));
    const sideDotEls = Array.from(dashboardMountEl.querySelectorAll('.side-ind-dot'));
    const sideFillEl = document.getElementById('sideIndFill');
    const sideArrowEl = document.getElementById('sideIndArrow');
    const mainBeeCanvasEl = document.getElementById('mainBeeHoloCanvas');
    const mainBeeHudLabelEl = document.getElementById('mainBeeHudLabel');
    const mainBeeHoverHintEl = document.getElementById('mainBeeHoverHint');
    const mainBeeCloudTagEl = document.getElementById('mainBeeCloudTag');
    const mainBeeCloudQuoteEl = document.getElementById('mainBeeCloudQuote');
    const mainBeeCloudPicEl = document.getElementById('mainBeeCloudPicWrap');

    function syncMainBeeCloud(deckBooks, highlightBook) {
      if (!deckBooks || deckBooks.length === 0) return;
      const featured =
        highlightBook ||
        deckBooks.find((b) => b.images && b.images.length > 0) ||
        deckBooks[0];
      const names = deckBooks.map((b) => b.title).join(' · ');
      if (mainBeeHudLabelEl) {
        mainBeeHudLabelEl.innerHTML = `<strong>3D Bee Projector</strong> · Row ${pad2(activeDeckIndex + 1)} Rotating Above`;
      }
      if (mainBeeCloudTagEl) {
        mainBeeCloudTagEl.textContent = highlightBook
          ? `INSPECTING · ${highlightBook.title}`
          : `ROW ${pad2(activeDeckIndex + 1)} · ${deckBooks.length} PROJECTS`;
      }
      if (mainBeeCloudQuoteEl) {
        mainBeeCloudQuoteEl.textContent = highlightBook
          ? `“Click now to open ${highlightBook.title} in full 3D view!”`
          : `“Projecting ${names} on top — click any hologram!”`;
      }
      renderBeeCloudPic(mainBeeCloudPicEl, featured, 0);
    }

    if (mainBeeCanvasEl && window.MainBeeHoloDeck) {
      window.MainBeeHoloDeck.mount(
        mainBeeCanvasEl,
        (bookId) => openBookDrawer(bookId),
        (hoveredBook) => {
          if (mainBeeHoverHintEl) {
            mainBeeHoverHintEl.textContent = hoveredBook
              ? `Click to open ${hoveredBook.title} ↗`
              : 'Hover or click any rotating project above ↗';
            mainBeeHoverHintEl.classList.toggle('is-active', Boolean(hoveredBook));
          }
          syncMainBeeCloud(decks[activeDeckIndex] || [], hoveredBook);
        }
      );
    }

    function updateHintStatus(isLocked) {
      if (!scrollHintEl) return;
      const remainingSec = Math.max(1, Math.ceil((lockUntil - performance.now()) / 1000));
      if (isLocked && performance.now() < lockUntil) {
        scrollHintEl.textContent = `VIEWING ROW ${pad2(activeDeckIndex + 1)} · WAIT ${remainingSec}S`;
        scrollHintEl.style.color = 'var(--color-affair-700)';
        if (sideArrowEl) {
          sideArrowEl.textContent = `${remainingSec}s`;
          sideArrowEl.classList.add('is-locked');
        }
      } else if (activeDeckIndex >= totalDecks - 1) {
        scrollHintEl.textContent = 'FINAL ROW VIEWED · SCROLL TO CONTINUE';
        scrollHintEl.style.color = 'var(--ep-ink-4)';
        if (sideArrowEl) {
          sideArrowEl.textContent = '✓';
          sideArrowEl.classList.remove('is-locked');
        }
      } else {
        scrollHintEl.textContent = `SCROLL FOR ROW ${pad2(activeDeckIndex + 2)}`;
        scrollHintEl.style.color = 'var(--ep-ink-4)';
        if (sideArrowEl) {
          sideArrowEl.textContent = '↓';
          sideArrowEl.classList.remove('is-locked');
        }
      }
    }

    function startLockCountdown() {
      if (countdownIntervalId) clearInterval(countdownIntervalId);
      updateHintStatus(true);
      countdownIntervalId = setInterval(() => {
        if (performance.now() >= lockUntil) {
          clearInterval(countdownIntervalId);
          countdownIntervalId = null;
          if (gestureArmed) updateHintStatus(false);
        } else {
          updateHintStatus(true);
        }
      }, 250);
    }

    function armAfterDwellAndSilence() {
      if (wheelIdleTimer) clearTimeout(wheelIdleTimer);
      const waitMs = Math.max(WHEEL_SILENCE_MS, lockUntil - performance.now() + 25);
      wheelIdleTimer = setTimeout(() => {
        if (performance.now() >= lockUntil) {
          gestureArmed = true;
          updateHintStatus(false);
        } else {
          armAfterDwellAndSilence();
        }
      }, waitMs);
    }

    function applyDeckState(idx, recordTransition) {
      const nextIdx = Math.max(0, Math.min(totalDecks - 1, idx));
      const changed = nextIdx !== activeDeckIndex;
      activeDeckIndex = nextIdx;
      if (activeDeckIndex < totalDecks - 1) {
        arenaCompletedDownward = false;
      }

      if (recordTransition && changed) {
        const now = performance.now();
        lastDeckChangeTime = now;
        lockUntil = now + DECK_DWELL_MS;
        gestureArmed = false;
        startLockCountdown();
        if (dwellTimerId) clearTimeout(dwellTimerId);
        dwellTimerId = setTimeout(() => {
          if (activeDeckIndex >= totalDecks - 1) {
            arenaCompletedDownward = true;
          }
          if (gestureArmed) updateHintStatus(false);
        }, DECK_DWELL_MS);
        armAfterDwellAndSilence();
      } else if (!recordTransition) {
        updateHintStatus(false);
      }

      panelEls.forEach((p, i) => {
        const isAct = i === activeDeckIndex;
        p.classList.toggle('is-active', isAct);
        const cue = p.querySelector('.deck-panel-peek-cue');
        if (cue) {
          cue.textContent = isAct ? 'IN VIEW (FULL)' : i < activeDeckIndex ? 'HALF-TUCKED ABOVE' : 'SCROLL TO VIEW ↓';
        }
      });
      pillEls.forEach((pill, i) => {
        pill.classList.toggle('active', i === activeDeckIndex);
      });
      sideDotEls.forEach((dot, i) => {
        dot.classList.toggle('active', i === activeDeckIndex);
      });
      if (sideFillEl) {
        const pct = ((activeDeckIndex + 1) / Math.max(totalDecks, 1)) * 100;
        sideFillEl.style.height = `${pct.toFixed(1)}%`;
      }
      const activeDeckBooks = decks[activeDeckIndex] || [];
      if (window.MainBeeHoloDeck) {
        window.MainBeeHoloDeck.setProjects(activeDeckBooks);
      }
      syncMainBeeCloud(activeDeckBooks, null);
    }

    function getDeckScrollY(idx) {
      if (!arenaEl || totalDecks <= 1) return window.scrollY;
      const arenaTop = window.scrollY + arenaEl.getBoundingClientRect().top - 78;
      const totalTravel = Math.max(arenaEl.offsetHeight - window.innerHeight * 0.72, 1);
      const frac = totalDecks <= 1 ? 0 : idx / (totalDecks - 1);
      return Math.round(arenaTop + Math.min(0.94, Math.max(0.02, frac * 0.90)) * totalTravel);
    }

    function syncScrollToDeckIndex(idx) {
      if (!arenaEl || totalDecks <= 1) return;
      isProgrammaticScroll = true;
      window.scrollTo({ top: getDeckScrollY(idx), behavior: 'auto' });
      setTimeout(() => {
        isProgrammaticScroll = false;
      }, 95);
    }

    function lockIntoRow(idx) {
      const now = performance.now();
      activeDeckIndex = Math.max(0, Math.min(totalDecks - 1, idx));
      lastDeckChangeTime = now;
      lockUntil = now + DECK_DWELL_MS;
      gestureArmed = false;
      if (dwellTimerId) clearTimeout(dwellTimerId);
      dwellTimerId = setTimeout(() => {
        if (activeDeckIndex >= totalDecks - 1) arenaCompletedDownward = true;
        if (gestureArmed) updateHintStatus(false);
      }, DECK_DWELL_MS);
      startLockCountdown();
      armAfterDwellAndSilence();
      applyDeckState(activeDeckIndex, false);
      updateHintStatus(true);
      syncScrollToDeckIndex(activeDeckIndex);
    }

    function isArenaStickyInView() {
      if (!arenaEl || !stickyEl || window.innerWidth <= 960 || totalDecks <= 1) return false;
      const arenaRect = arenaEl.getBoundingClientRect();
      const stickyRect = stickyEl.getBoundingClientRect();
      return arenaRect.top <= 125 && arenaRect.bottom >= window.innerHeight * 0.45 && stickyRect.top <= 125;
    }

    let burstWindowStart = 0;
    let burstDeltaSum = 0;

    // Strict wheel/trackpad viewing restriction:
    // 1) Never skip rows on forceful trackpad flicks (even when entering from top or bottom)
    // 2) Enforces 1-second viewing dwell + 260ms wheel silence before next row unlocks
    // 3) Shows the top flying Bumblebee "Scroll gently!" popup ONLY on VERY FAST scrolling
    deckWheelHandler = (e) => {
      if (drawerBackdrop && drawerBackdrop.classList.contains('open')) return;
      if (window.innerWidth <= 960 || totalDecks <= 1 || !arenaEl) return;
      if (Math.abs(e.deltaY) < 6) return;

      const dir = e.deltaY > 0 ? 1 : -1;
      const now = performance.now();
      if (now - burstWindowStart > 200) {
        burstWindowStart = now;
        burstDeltaSum = 0;
      }
      burstDeltaSum += Math.abs(e.deltaY);
      const isVeryFastScroll = Math.abs(e.deltaY) >= 280 || burstDeltaSum >= 520;
      const arenaRect = arenaEl.getBoundingClientRect();

      // Catch forceful downward flicks coming from the 3D Rack into #decksArena so Row 01 isn't skipped
      if (dir > 0 && arenaRect.top > 125 && arenaRect.top < window.innerHeight * 0.72 && e.deltaY > 90 && !arenaCompletedDownward) {
        e.preventDefault();
        if (isVeryFastScroll) showGentleScrollToast('Hold a moment — viewing Row 01 first');
        lockIntoRow(0);
        return;
      }

      // Catch forceful upward flicks coming from Footer/Kinetic Tiles back into #decksArena so Rows 04..01 aren't skipped
      if (dir < 0 && arenaRect.bottom < window.innerHeight * 0.45 && arenaRect.bottom > -240 && Math.abs(e.deltaY) > 60) {
        e.preventDefault();
        if (isVeryFastScroll) showGentleScrollToast('Stepping back one row at a time');
        arenaCompletedDownward = false;
        lockIntoRow(totalDecks - 1);
        return;
      }

      if (!isArenaStickyInView()) return;

      // While disarmed or inside the 1s viewing restriction, discard all extra wheel/inertia ticks
      if (!gestureArmed || now < lockUntil) {
        e.preventDefault();
        if (isVeryFastScroll) showGentleScrollToast('View each row one by one');
        armAfterDwellAndSilence();
        return;
      }

      if (isVeryFastScroll) {
        showGentleScrollToast('View each row one by one');
      }

      // Only release upward from Row 01 or downward from Final Row after 3s dwell + silence
      if (dir > 0 && activeDeckIndex >= totalDecks - 1) {
        arenaCompletedDownward = true;
        return;
      }
      if (dir < 0 && activeDeckIndex <= 0) {
        return;
      }

      e.preventDefault();

      const nextIdx = Math.max(0, Math.min(totalDecks - 1, activeDeckIndex + dir));
      if (nextIdx !== activeDeckIndex) {
        applyDeckState(nextIdx, true);
        syncScrollToDeckIndex(nextIdx);
      }
    };

    let lastScrollY = window.scrollY;
    let wasAboveArena = true;

    // Strict scrollbar-drag viewing restriction:
    // Dragging the side scrollbar cannot jump past unviewed rows or blast past the arena on trackpad flicks
    deckScrollHandler = () => {
      const currY = window.scrollY;
      const scrollDelta = Math.abs(currY - lastScrollY);
      const scrollDir = currY >= lastScrollY ? 1 : -1;
      lastScrollY = currY;

      if (isProgrammaticScroll) return;
      if (!arenaEl || totalDecks <= 1 || window.innerWidth <= 960) return;

      const rect = arenaEl.getBoundingClientRect();
      const now = performance.now();

      // Enforce viewing gate when scrolling/dragging down past unviewed rows
      if (scrollDir > 0 && !arenaCompletedDownward && rect.top <= 120) {
        const minRowY = getDeckScrollY(0);
        const maxRowY = getDeckScrollY(activeDeckIndex);
        if (wasAboveArena) {
          wasAboveArena = false;
          lockIntoRow(0);
          return;
        }
        // If user drags scrollbar down while locked (< 1s) or past current step, clamp back to current row!
        if (!gestureArmed || now < lockUntil) {
          if (currY > maxRowY + 12 || currY < minRowY - 12) {
            if (scrollDelta >= 420) showGentleScrollToast('View each row one by one');
            syncScrollToDeckIndex(activeDeckIndex);
          }
          return;
        }
        // Dwell passed -> allow advancing strictly +1 row if dragged past current row threshold
        if (currY > maxRowY + 90 && activeDeckIndex < totalDecks - 1) {
          applyDeckState(activeDeckIndex + 1, true);
          syncScrollToDeckIndex(activeDeckIndex);
          return;
        }
        if (activeDeckIndex >= totalDecks - 1 && now >= lockUntil) {
          arenaCompletedDownward = true;
          return;
        }
        if (currY > maxRowY + 18) {
          syncScrollToDeckIndex(activeDeckIndex);
        }
        return;
      }

      // Enforce viewing gate when scrolling/dragging forcefully upward back toward top
      if (scrollDir < 0) {
        // Came up from below arena -> stop on Final Row first
        if (rect.top < 115 && rect.bottom > 80 && rect.bottom < window.innerHeight * 0.48) {
          lockIntoRow(totalDecks - 1);
          return;
        }
        if (rect.top <= 120 && rect.bottom >= window.innerHeight * 0.45) {
          const minCurrY = getDeckScrollY(activeDeckIndex);
          if (!gestureArmed || now < lockUntil) {
            if (currY < minCurrY - 12) syncScrollToDeckIndex(activeDeckIndex);
            return;
          }
          if (currY < minCurrY - 90 && activeDeckIndex > 0) {
            applyDeckState(activeDeckIndex - 1, true);
            syncScrollToDeckIndex(activeDeckIndex);
            return;
          }
          if (activeDeckIndex > 0 && currY < minCurrY - 18) {
            syncScrollToDeckIndex(activeDeckIndex);
            return;
          }
        }
      }

      if (rect.top > 125) {
        wasAboveArena = true;
        gestureArmed = true;
        if (activeDeckIndex !== 0) applyDeckState(0, false);
      }
    };

    window.addEventListener('wheel', deckWheelHandler, { passive: false });
    window.addEventListener('scroll', deckScrollHandler, { passive: true });
    lastDeckChangeTime = performance.now();
    lockUntil = 0;
    gestureArmed = true;
    arenaCompletedDownward = false;
    applyDeckState(activeDeckIndex, false);

    // Only allow clicking a project card inside the CURRENTLY OPEN row (never open tucked rows by touch/click)
    dashboardMountEl.querySelectorAll('.book-card').forEach((card) => {
      bind3DTilt(card, 7);
      card.addEventListener('click', (e) => {
        const parentDeck = card.closest('.project-deck-panel');
        if (!parentDeck || !parentDeck.classList.contains('is-active')) return;
        e.stopPropagation();
        openBookDrawer(card.getAttribute('data-book-id'));
      });
    });
  }

  // 3D Mouse-Tracking Tilt & Radial Specular Glare (Agentathon + Protothon style)
  function bind3DTilt(el, maxDeg) {
    const deg = maxDeg || 8;
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotY = (px - 0.5) * deg * 2;
      const rotX = (0.5 - py) * deg * 2;
      el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      el.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  }

  // 2. Certifications View
  function renderCertsView() {
    dashboardMountEl.innerHTML = `<div class="certs-grid">${DATA.certifications
      .map((c) => {
        const previewHtml = c.image
          ? `<img src="${c.image}" alt="${c.title} certificate" data-zoom-src="${c.image}" />`
          : `<div class="cert-preview-fallback">
               <span class="ep-tag-mono">${c.credentialId}</span>
               <div style="margin-top:12px;font-family:var(--ep-serif);font-style:italic;font-size:24px;color:var(--color-affair-700);">${c.issuer}</div>
             </div>`;
        const verifyHtml = c.verifyUrl
          ? `<a href="${c.verifyUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--color-affair-700);font-weight:600;text-decoration:none;">Verify ↗</a>`
          : `<span>${c.date}</span>`;
        return `
        <article class="cert-card">
          <div class="cert-preview">${previewHtml}</div>
          <div class="cert-body">
            <div class="cert-issuer">${c.issuer}</div>
            <h3 class="cert-title">${c.title}</h3>
            <p class="cert-desc">${c.summary}</p>
            <div class="cert-footer">
              <span>${c.credentialId}</span>
              ${verifyHtml}
            </div>
          </div>
        </article>`;
      })
      .join('')}</div>`;

    dashboardMountEl.querySelectorAll('[data-zoom-src]').forEach((img) => {
      img.addEventListener('click', () => openLightbox(img.getAttribute('data-zoom-src'), img.alt));
    });
  }

  // 3. Research & Notes View
  function renderResearchView() {
    const pub = DATA.publication;
    dashboardMountEl.innerHTML = `
      <div class="dashboard-card-panel">
        <div>
          <span class="ep-tag-lime">CONFERENCE PAPER · ${pub.year}</span>
          <h3>${pub.title}</h3>
          <p><strong>Authors:</strong> ${pub.authors}<br/><strong>Venue:</strong> ${pub.venue}</p>
          <button type="button" class="ep-btn ep-btn-purple ep-btn-md" id="openFactoryBookBtn">
            Inspect Factory Doctor Project Book
            <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 L11 3"></path><path d="M5 3 H11 V9"></path></svg>
          </button>
        </div>
        <ol class="dashboard-steps">
          ${pub.highlights
            .map(
              (h, idx) => `
            <li>
              <span class="n">0${idx + 1}</span>
              <span class="t">${h}</span>
              <span class="tag">ICEFSTMI</span>
            </li>`
            )
            .join('')}
        </ol>
      </div>
    `;
    const btn = document.getElementById('openFactoryBookBtn');
    if (btn) btn.addEventListener('click', () => openBookDrawer('factory-doctor'));
  }

  // 4. Home Overview View
  function renderHomeView() {
    const p = DATA.profile;
    dashboardMountEl.innerHTML = `
      <div class="dashboard-card-panel">
        <div>
          <span class="ep-tag-lime">B.TECH AI &amp; DS · CGPA ${p.cgpa}</span>
          <h3>${p.name} <span class="hero-serif">portfolio shelf</span></h3>
          <p>${p.role} at ${p.college}. Built 12 end-to-end AI, Cybersecurity, Vision, and Web3 systems packaged as interactive books on this 3D rack.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" class="ep-btn ep-btn-purple ep-btn-md" data-home-jump="books">
              Explore 12 Project Books
            </button>
            <button type="button" class="ep-btn ep-btn-ghost ep-btn-md" data-home-jump="certs">
              View 5 Certifications
            </button>
          </div>
        </div>
        <ol class="dashboard-steps">
          <li><span class="n">01</span><span class="t">Multi-Agent Systems (LangGraph, MCP, Qwen 3 4B)</span><span class="tag">AGENTIC AI</span></li>
          <li><span class="n">02</span><span class="t">ML &amp; Vision (XGBoost, 1D CNN, YOLO, Qwen-VLM)</span><span class="tag">APPLIED ML</span></li>
          <li><span class="n">03</span><span class="t">Cloud Computing Intern · Fantasy Solution</span><span class="tag">2026</span></li>
          <li><span class="n">04</span><span class="t">ICEFSTMI 2026 Published Researcher</span><span class="tag">PUBLICATION</span></li>
        </ol>
      </div>
    `;
    dashboardMountEl.querySelectorAll('[data-home-jump]').forEach((b) => {
      b.addEventListener('click', () => setActiveDock(b.getAttribute('data-home-jump'), false));
    });
  }

  // 5. About & Contact View
  function renderAboutView() {
    const p = DATA.profile;
    const skillBlocks = Object.entries(p.skills)
      .map(
        ([group, items]) => `
        <div class="skill-group-card">
          <h4 class="skill-group-title">${group}</h4>
          <div class="drawer-topics" style="margin-bottom:0;">
            ${items.map((s) => `<span class="drawer-topic-chip">${s}</span>`).join('')}
          </div>
        </div>`
      )
      .join('');

    dashboardMountEl.innerHTML = `
      <div class="dashboard-card-panel">
        <div>
          <span class="ep-tag-mono">KONGUNADU COLLEGE OF ENGINEERING &amp; TECHNOLOGY</span>
          <h3>${p.name} · <span class="hero-serif">AI &amp; DS</span></h3>
          <p><strong>${p.degree}</strong> · CGPA <strong>${p.cgpa}</strong><br/>${p.location}<br/>Languages: ${p.languages.join(' · ')}</p>
          <div class="drawer-meta-grid" style="grid-template-columns: 1fr 1fr;">
            <div class="drawer-meta-item">
              <span class="drawer-meta-k">EMAIL</span>
              <span class="drawer-meta-v">${p.email}</span>
            </div>
            <div class="drawer-meta-item">
              <span class="drawer-meta-k">PHONE</span>
              <span class="drawer-meta-v">${p.phone}</span>
            </div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a class="ep-btn ep-btn-purple ep-btn-md" href="mailto:${p.email}">
              Email Kumaran
            </a>
            <button type="button" class="ep-btn ep-btn-ghost ep-btn-md" id="aboutToProjectsBtn">
              Browse Project Rack
            </button>
          </div>
        </div>
        <div class="skills-grid">${skillBlocks}</div>
      </div>
    `;
    const btn = document.getElementById('aboutToProjectsBtn');
    if (btn) btn.addEventListener('click', () => setActiveDock('books', false));
  }

  function renderBeeCloudPic(picWrap, book, imgIndex, imgId) {
    if (!picWrap || !book) return;
    const imgs = book.images || [];
    const activeImg = imgs[imgIndex || 0] || imgs[0];
    if (activeImg) {
      picWrap.style.background = '#0f172a';
      picWrap.innerHTML = `<img ${imgId ? `id="${imgId}"` : ''} src="${activeImg.src}" alt="${activeImg.caption || book.title}" />`;
    } else {
      picWrap.style.background = `linear-gradient(135deg, ${book.coverBg} 0%, ${book.spineColor} 100%)`;
      picWrap.innerHTML = `<div class="bee-cloud-pic-fallback">${book.category}<br/>${book.shelfLabel}</div>`;
    }
  }

  // Helper to update the Bumblebee's fluffy Thought Cloud (quote + picture inside the cloud)
  function updateBeeThoughtCloud(book, imgIndex) {
    const picWrap = document.getElementById('beeCloudPicWrap');
    const tagEl = document.getElementById('beeCloudTag');
    const quoteEl = document.getElementById('beeCloudQuote');
    if (!picWrap || !tagEl || !quoteEl) return;

    tagEl.textContent = `FLYING · ${book.title}`;
    quoteEl.textContent = `“By aerodynamics a bumblebee can’t fly — yet it builds ${book.title} & takes off anyway.”`;
    renderBeeCloudPic(picWrap, book, imgIndex, 'beeCloudImg');
  }

  // Project Showcase Drawer
  function openBookDrawer(bookId) {
    const book = DATA.books.find((b) => b.id === bookId);
    if (!book || !drawerBackdrop) return;

    selectedBookId = bookId;
    if (window.Rack3D) window.Rack3D.selectBook(bookId);
    if (window.BeeHoloStage) window.BeeHoloStage.open(book);
    updateBeeThoughtCloud(book, 0);
    if (activeDock === 'books') renderBooksGrid();

    document.getElementById('drawerCat').textContent = book.category;
    document.getElementById('drawerShelf').textContent = book.shelfLabel;
    document.getElementById('drawerTitle').textContent = book.title;
    document.getElementById('drawerSubtitle').textContent = book.subtitle;
    document.getElementById('drawerDesc').textContent = book.summary;
    document.getElementById('drawerStack').textContent = (book.stack || []).slice(0, 3).join(', ');
    document.getElementById('drawerStatus').textContent = book.status;
    document.getElementById('drawerRepo').textContent = book.repoFolder;

    const mediaWrap = document.getElementById('drawerMediaWrap');
    const banner = document.getElementById('drawerBanner');

    if (book.images && book.images.length > 0) {
      mediaWrap.style.display = 'block';
      banner.style.display = 'none';
      const mainImg = document.getElementById('drawerMainImg');
      const mainCap = document.getElementById('drawerMediaCaption');
      const thumbsWrap = document.getElementById('drawerThumbs');

      mainImg.src = book.images[0].src;
      mainImg.alt = book.images[0].caption;
      mainCap.textContent = book.images[0].caption;

      if (book.images.length > 1) {
        thumbsWrap.style.display = 'flex';
        thumbsWrap.innerHTML = book.images
          .map(
            (im, i) => `
            <button type="button" class="drawer-thumb-btn ${i === 0 ? 'active' : ''}" data-idx="${i}">
              <img src="${im.src}" alt="${im.caption}" />
            </button>`
          )
          .join('');
        thumbsWrap.querySelectorAll('.drawer-thumb-btn').forEach((tb) => {
          tb.addEventListener('click', () => {
            const idx = Number(tb.getAttribute('data-idx'));
            mainImg.src = book.images[idx].src;
            mainImg.alt = book.images[idx].caption;
            mainCap.textContent = book.images[idx].caption;
            thumbsWrap.querySelectorAll('.drawer-thumb-btn').forEach((x) => x.classList.remove('active'));
            tb.classList.add('active');
            updateBeeThoughtCloud(book, idx);
            if (window.BeeHoloStage) window.BeeHoloStage.focusSlide(idx);
          });
        });
      } else {
        thumbsWrap.style.display = 'none';
      }
    } else {
      mediaWrap.style.display = 'none';
      banner.style.display = 'flex';
      banner.style.background = `linear-gradient(135deg, ${book.coverBg} 0%, ${book.spineColor} 100%)`;
      banner.style.color = book.textColor;
      document.getElementById('drawerBannerTitle').textContent = book.title;
      document.getElementById('drawerBannerSub').textContent = `${book.shelfLabel} · ${book.status}`;
    }

    document.getElementById('drawerTopics').innerHTML = (book.stack || [])
      .concat(book.topics || [])
      .map((t) => `<span class="drawer-topic-chip">${t}</span>`)
      .join('');

    drawerBackdrop.classList.add('open');
    drawerBackdrop.setAttribute('aria-hidden', 'false');
  }

  function closeBookDrawer() {
    selectedBookId = null;
    if (window.Rack3D) window.Rack3D.selectBook(null);
    if (window.BeeHoloStage) window.BeeHoloStage.close();
    if (activeDock === 'books') renderBooksGrid();
    if (drawerBackdrop) {
      drawerBackdrop.classList.remove('open');
      drawerBackdrop.setAttribute('aria-hidden', 'true');
    }
  }

  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeBookDrawer);
  if (drawerCloseActionBtn) drawerCloseActionBtn.addEventListener('click', closeBookDrawer);
  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', (e) => {
      if (e.target === drawerBackdrop) closeBookDrawer();
    });
  }

  // Camera & Spotlight Controls
  document.querySelectorAll('[data-cam-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.getAttribute('data-cam-preset');
      document.querySelectorAll('[data-cam-preset]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (window.Rack3D) window.Rack3D.setCameraPreset(preset);
    });
  });

  const spotlightToggleBtn = document.getElementById('spotlightToggleBtn');
  let lightsOn = true;
  if (spotlightToggleBtn) {
    spotlightToggleBtn.addEventListener('click', () => {
      lightsOn = !lightsOn;
      spotlightToggleBtn.classList.toggle('active', lightsOn);
      spotlightToggleBtn.textContent = lightsOn ? 'Spotlights: On' : 'Spotlights: Off';
      if (window.Rack3D) window.Rack3D.setSpotlightsEnabled(lightsOn);
    });
  }

  const holoToggleBtn = document.getElementById('holoToggleBtn');
  let holoOn = true;
  if (holoToggleBtn) {
    holoToggleBtn.addEventListener('click', () => {
      holoOn = !holoOn;
      holoToggleBtn.classList.toggle('active', holoOn);
      holoToggleBtn.textContent = holoOn ? 'Holograms: On' : 'Holograms: Off';
      if (window.Rack3D && window.Rack3D.setHologramsEnabled) {
        window.Rack3D.setHologramsEnabled(holoOn);
      }
    });
  }

  // Bind 3D tilt + category jump to Kinetic Architecture Tiles
  document.querySelectorAll('.tile-3d').forEach((tile) => {
    bind3DTilt(tile, 9);
    const cat = tile.getAttribute('data-filter-jump');
    if (cat) {
      tile.addEventListener('click', () => {
        activeCategory = cat;
        renderFilterPills();
        setActiveDock('books', true);
      });
    }
  });

  // Scroll Reveal Observer (Agentathon / Innerve choreography, never leaves sections hidden)
  const revealEls = document.querySelectorAll('.scroll-reveal');
  function revealCheckFallback() {
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 160) {
        el.classList.add('is-revealed');
      }
    });
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '140px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
    window.addEventListener('scroll', revealCheckFallback, { passive: true });
    setTimeout(revealCheckFallback, 150);
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
  }

  // Nav & 3D Events
  document.querySelectorAll('[data-dock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dockId = btn.getAttribute('data-dock');
      const shouldScroll = btn.closest('.ep-nav-links') !== null || btn.closest('.ep-footer-links') !== null;
      setActiveDock(dockId, shouldScroll);
    });
  });

  const browseShelfBtn = document.getElementById('browseShelfBtn');
  if (browseShelfBtn) {
    browseShelfBtn.addEventListener('click', () => setActiveDock('about', true));
  }

  window.addEventListener('rack:bookSelect', (e) => {
    if (e.detail && e.detail.bookId) {
      openBookDrawer(e.detail.bookId);
    }
  });

  window.addEventListener('rack:dockSelect', (e) => {
    if (e.detail && e.detail.dockId) {
      setActiveDock(e.detail.dockId, false);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeBookDrawer();
    }
    if (e.key.toLowerCase() === 'b' && document.activeElement.tagName !== 'INPUT') {
      setActiveDock('books', true);
    }
  });

  renderFilterPills();
  setActiveDock('books', false);
})();
