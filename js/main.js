document.addEventListener('DOMContentLoaded', () => {

  /* -----------------------
    Order Flow スライダー
 ------------------------ */
  const ofSlider = document.querySelector("#order-flow .of-slider");
  if (ofSlider) {
    const track = ofSlider.querySelector(".of-track");
    const slides = Array.from(ofSlider.querySelectorAll(".of-slide"));
    const prevBtn = ofSlider.querySelector(".of-btn--prev");
    const nextBtn = ofSlider.querySelector(".of-btn--next");

    let index = 0;

    // SP/PC切り替え用（768px以下をSP扱い）
    const mq = window.matchMedia("(max-width: 768px)");

    let perView = 2;
    let step = 2;
    let maxIndex = 0;

    function calc() {
      const isSP = mq.matches;
      perView = isSP ? 1 : 2;
      step = isSP ? 1 : 2;

      maxIndex = Math.max(0, slides.length - perView);

      // indexが範囲外にならないよう補正
      index = Math.min(index, maxIndex);
    }

    function update() {
      track.style.transform = `translateX(${-index * (100 / perView)}%)`;
      prevBtn.classList.toggle("is-hidden", index === 0);
      nextBtn.classList.toggle("is-hidden", index >= maxIndex);
    }

    prevBtn.addEventListener("click", () => {
      index = Math.max(0, index - step);
      update();
    });

    nextBtn.addEventListener("click", () => {
      index = Math.min(maxIndex, index + step);
      update();
    });

    // 初期化
    calc();
    update();

    // 画面サイズが変わった時も追従（PC↔SP）
    mq.addEventListener("change", () => {
      calc();
      update();
    });
  }



  /* -----------------------
     Contact フォーム
  ------------------------ */
  const form = document.querySelector('.contact-form');
  if (form) {
    form.addEventListener('submit', () => {
      setTimeout(() => {
        document.querySelector('.thanks-message').style.display = 'block';
        form.reset();
      }, 800);
    });
  }


  /* -----------------------
     フェードイン表示
  ------------------------ */
  const revealTargets = document.querySelectorAll(
    '.js-reveal, .title, .gallery-text, .gallery-leaf'
  );

  if (revealTargets.length) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-show');
          obs.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -200px 0px',
      threshold: 0
    });

    revealTargets.forEach(t => observer.observe(t));
  }


  /* -----------------------
     TOPへ戻るボタン
  ------------------------ */
  const toTop = document.querySelector('.to-top');
  const about = document.querySelector('#about');

  if (toTop && about) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const passed = entry.boundingClientRect.top < 0;
        toTop.classList.toggle('is-show', !entry.isIntersecting && passed);
      });
    });

    observer.observe(about);
  }


  /* -----------------------
    Gallery スライダー（ドット付き） + スワイプ対応
 ------------------------ */
  const gallery = document.querySelector('#js-gallery');
  if (gallery) {
    const track = gallery.querySelector('.gallery-track');
    const slides = Array.from(gallery.querySelectorAll('.gallery-slide'));
    const prev = gallery.querySelector('.gallery-arrow--prev');
    const next = gallery.querySelector('.gallery-arrow--next');
    const dotsWrap = gallery.querySelector('#js-gallery-dots');
    const viewport = gallery.querySelector('.gallery-viewport');

    let index = 0;

    // ドット生成
    let dots = [];
    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      dots = slides.map((_, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'gallery-dot';
        b.setAttribute('aria-label', `${i + 1}枚目を表示`);
        b.addEventListener('click', () => {
          index = i;
          update();
        });
        dotsWrap.appendChild(b);
        return b;
      });
    }

    function update() {
      track.style.transform = `translateX(${-100 * index}%)`;
      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === slides.length - 1;
      if (dots.length) {
        dots.forEach((d, i) => d.classList.toggle('is-active', i === index));
      }
    }

    // 矢印
    if (prev) prev.addEventListener('click', () => {
      if (index > 0) index--;
      update();
    });

    if (next) next.addEventListener('click', () => {
      if (index < slides.length - 1) index++;
      update();
    });

    // ===== スワイプ（touch）対応：ここは1回だけ登録する =====
    if (viewport) {
      let startX = 0;
      let startY = 0;
      let currentX = 0;
      let dragging = false;
      let isHorizontal = null;
      const threshold = 50;

      function onStart(x, y) {
        startX = x;
        startY = y;
        currentX = x;
        dragging = true;
        isHorizontal = null;
        track.classList.add('is-dragging');
      }

      function onMove(x, y) {
        if (!dragging) return;

        const dx = x - startX;
        const dy = y - startY;

        if (isHorizontal === null) {
          isHorizontal = Math.abs(dx) > Math.abs(dy);
        }
        if (!isHorizontal) {
          track.classList.remove('is-dragging');
          dragging = false;
          return;
        }

        currentX = x;

        const w = viewport.clientWidth || 1;
        const percent = (dx / w) * 100;
        track.style.transform = `translateX(calc(${-100 * index}% + ${percent}%))`;
      }

      function onEnd() {
        if (!dragging) return;

        const dx = currentX - startX;
        track.classList.remove('is-dragging');
        dragging = false;

        if (dx <= -threshold && index < slides.length - 1) {
          index++;
        } else if (dx >= threshold && index > 0) {
          index--;
        }
        update();
      }

      viewport.addEventListener('touchstart', (e) => {
        const t = e.touches[0];
        onStart(t.clientX, t.clientY);
      }, { passive: true });

      viewport.addEventListener('touchmove', (e) => {
        const t = e.touches[0];
        onMove(t.clientX, t.clientY);
      }, { passive: true });

      viewport.addEventListener('touchend', onEnd, { passive: true });
      viewport.addEventListener('touchcancel', onEnd, { passive: true });
    }

    // 初期表示
    update();
  }


  // ハンバーガーメニュー
  const btn = document.querySelector(".nav-toggle");
  const overlay = document.querySelector(".nav-overlay");
  const menu = document.querySelector("[data-nav-menu]");
  if (btn && overlay && menu) {

    function openNav() {
      document.body.classList.add("is-nav-open");
      btn.setAttribute("aria-expanded", "true");
    }

    function closeNav() {
      document.body.classList.remove("is-nav-open");
      btn.setAttribute("aria-expanded", "false");
    }

    btn.addEventListener("click", () => {
      const isOpen = document.body.classList.contains("is-nav-open");
      isOpen ? closeNav() : openNav();
    });

    overlay.addEventListener("click", closeNav);

    menu.querySelectorAll("a").forEach(a => {
      a.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeNav();
    });
  }
});