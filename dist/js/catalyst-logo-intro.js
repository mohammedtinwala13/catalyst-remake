const defaultMark = new URL('../assets/brand/catalyst-symbol-animation.svg', import.meta.url).href;

class CatalystLogoIntro extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;

    const mark = this.getAttribute('src') || defaultMark;
    const title = this.getAttribute('wordmark') || 'CATALYST';
    const tagline = this.getAttribute('tagline') || 'PEOPLE • IDEAS • CAPITAL • GROWTH';
    const duration = Math.max(1, Number(this.getAttribute('duration')) || 5);
    this.style.setProperty('--intro-duration', `${duration}s`);

    this.attachShadow({ mode: 'open' }).innerHTML = `
      <style>
        :host { display: block; min-height: 100svh; color: #f7f4f8; background: #08090e; }
        * { box-sizing: border-box; }
        .stage {
          position: relative; isolation: isolate; display: grid; place-items: center;
          min-height: 100svh; overflow: hidden; padding: clamp(28px, 7vw, 88px) 20px;
          background: radial-gradient(ellipse at 50% 48%, #141522 0%, #0c0d14 37%, #08090e 74%);
        }
        .stage::before, .stage::after { content: ''; position: absolute; z-index: -1; pointer-events: none; border-radius: 50%; }
        .stage::before {
          width: min(72vw, 780px); aspect-ratio: 1; left: 50%; top: 46%;
          background: radial-gradient(circle, #4357ff30 0%, #6950d719 34%, transparent 69%);
          filter: blur(34px); transform: translate(-50%, -50%);
          animation: atmosphere var(--intro-duration, 5s) ease both;
        }
        .stage::after {
          width: min(46vw, 480px); aspect-ratio: 1; left: 50%; top: 43%;
          background: radial-gradient(circle, #8c72ff19, transparent 68%);
          filter: blur(46px); transform: translate(-50%, -50%);
        }
        .lockup { width: min(100%, 690px); display: grid; justify-items: center; text-align: center; }
        .mark {
          position: relative; width: min(78vw, 460px); aspect-ratio: 1070 / 780;
          opacity: 0; clip-path: inset(100% 0 0); will-change: clip-path, opacity;
          animation: mark-reveal var(--intro-duration, 5s) cubic-bezier(.2,.75,.2,1) both;
        }
        .mark img { display: block; width: 100%; height: 100%; object-fit: contain; }
        .energy-pass {
          position: absolute; z-index: 1; left: -95%; top: 48%; width: 120%; height: 6%;
          opacity: 0; transform: rotate(-28deg); transform-origin: center;
          background: linear-gradient(90deg, transparent 0%, #287bff33 24%, #4b8bff 42%, #9070ff 62%, #7650e8aa 75%, transparent 100%);
          filter: blur(8px); mix-blend-mode: screen; pointer-events: none;
          animation: energy-sweep var(--intro-duration, 5s) cubic-bezier(.18,.72,.24,1) both;
        }
        .wordmark {
          margin: clamp(20px, 4vw, 34px) 0 0; color: #f7f5fb;
          font: 600 clamp(2rem, 6vw, 3.25rem)/1.05 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
          letter-spacing: .19em; padding-left: .19em; opacity: 0; transform: translateY(14px);
          text-shadow: 0 0 32px #c4b7ff20;
          animation: wordmark-in var(--intro-duration, 5s) cubic-bezier(.2,.75,.2,1) both;
        }
        .tagline {
          margin: 15px 0 0; color: #b9b7c5;
          font: 500 clamp(.56rem, 1.55vw, .78rem)/1.6 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
          letter-spacing: .22em; opacity: 0; transform: translateY(8px);
          animation: tagline-in var(--intro-duration, 5s) cubic-bezier(.2,.75,.2,1) both;
        }
        @keyframes atmosphere {
          0%, 8% { opacity: .2; transform: translate(-50%, -50%) scale(.86); }
          28%, 100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        }
        @keyframes mark-reveal {
          0%, 10% { opacity: 0; clip-path: inset(100% 0 0); }
          17% { opacity: 1; }
          39%, 100% { opacity: 1; clip-path: inset(0 0 0); }
        }
        @keyframes energy-sweep {
          0%, 24% { opacity: 0; left: -95%; }
          28% { opacity: .9; }
          44% { opacity: .7; left: 90%; }
          52%, 100% { opacity: 0; left: 120%; }
        }
        @keyframes wordmark-in {
          0%, 48% { opacity: 0; transform: translateY(14px); }
          63%, 100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes tagline-in {
          0%, 67% { opacity: 0; transform: translateY(8px); }
          80%, 100% { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 520px) {
          .mark { width: min(86vw, 400px); }
          .wordmark { letter-spacing: .14em; padding-left: .14em; }
          .tagline { max-width: 30ch; letter-spacing: .15em; }
        }
        @media (prefers-reduced-motion: reduce) {
          .stage::before, .mark, .energy-pass, .wordmark, .tagline { animation: none !important; }
          .stage::before { opacity: 1; }
          .mark { opacity: 1; clip-path: none; }
          .energy-pass { display: none; }
          .wordmark, .tagline { opacity: 1; transform: none; }
        }
      </style>
      <section class="stage" aria-label="Catalyst brand introduction">
        <div class="lockup" role="img" aria-label="${title}. ${tagline}.">
          <div class="mark"><img src="${mark}" alt="" decoding="async"><span class="energy-pass" aria-hidden="true"></span></div>
          <p class="wordmark">${title}</p>
          <p class="tagline">${tagline}</p>
        </div>
      </section>`;
  }

  replay() {
    if (!this.shadowRoot) return;
    const duration = Math.max(1, Number(this.getAttribute('duration')) || 5);
    this.style.setProperty('--intro-duration', `${duration}s`);
    const stage = this.shadowRoot.querySelector('.stage');
    stage.replaceWith(stage.cloneNode(true));
  }
}

if (!customElements.get('catalyst-logo-intro')) customElements.define('catalyst-logo-intro', CatalystLogoIntro);
