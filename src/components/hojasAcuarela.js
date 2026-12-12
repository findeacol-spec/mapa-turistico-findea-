// Hojas de acuarela para las esquinas del panel de lugares (solo decoración).
// Tres formas de hoja (alargada, redonda y fina) en verdes vivos con luz, sombra y nervaduras,
// y un filtro que les da borde y textura de acuarela pintada a mano.

// true = ramos con más hojas (versión "frondosa")
export const HOJAS_FRONDOSAS = false;

export const DEFS_HOJAS = `<defs>
<filter id="hj-acuarela" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.5" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="9" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .12 0" result="gm"/><feComposite in="gm" in2="d" operator="in" result="tex"/><feMerge><feMergeNode in="d"/><feMergeNode in="tex"/></feMerge></filter>
<linearGradient id="hj-a1" x1="0" x2="1"><stop offset="0" stop-color="#2f6b3a"/><stop offset=".55" stop-color="#4f9a4a"/><stop offset="1" stop-color="#9ccc72"/></linearGradient>
<linearGradient id="hj-a2" x1="0" x2="1"><stop offset="0" stop-color="#4a8a3c"/><stop offset=".55" stop-color="#74b052"/><stop offset="1" stop-color="#bfe08f"/></linearGradient>
<linearGradient id="hj-a3" x1="0" x2="1"><stop offset="0" stop-color="#1f4f2c"/><stop offset=".55" stop-color="#357a3e"/><stop offset="1" stop-color="#6fae5c"/></linearGradient>
<linearGradient id="hj-a4" x1="0" x2="1"><stop offset="0" stop-color="#5f7a2e"/><stop offset=".55" stop-color="#8aa344"/><stop offset="1" stop-color="#c5d27a"/></linearGradient>
<radialGradient id="hj-brillo" cx=".45" cy=".3" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<path id="hj-Lf" d="M0 0 C12 -15 40 -23 66 -19 C84 -16 95 -9 100 -3 C90 5 72 12 52 12 C28 12 10 8 0 0Z"/>
<path id="hj-Ls" d="M0 0 Q50 -4 100 -3 C90 5 72 12 52 12 C28 12 10 8 0 0Z"/>
<path id="hj-Rf" d="M0 0 C8 -16 30 -24 50 -20 C64 -17 72 -9 70 -4 C66 6 50 14 34 14 C16 13 5 7 0 0Z"/>
<path id="hj-Rs" d="M0 0 Q36 -3 70 -4 C66 6 50 14 34 14 C16 13 5 7 0 0Z"/>
<path id="hj-Wf" d="M0 0 C26 -9 66 -10 100 -1 C66 5 28 6 0 0Z"/>
<g id="hj-Lv" fill="none" stroke="#f1f8e6" stroke-linecap="round" opacity=".62"><path d="M2 0 Q50 -4 98 -3" stroke-width="1.4"/><g stroke-width=".8"><path d="M20 -1.5 q8 -6 17 -12"/><path d="M38 -2.5 q8 -6 16 -12"/><path d="M56 -3 q8 -5 14 -10"/><path d="M74 -3.5 q6 -4 11 -7"/><path d="M20 -1.5 q8 4 14 8"/><path d="M38 -2.5 q8 4 14 9"/><path d="M56 -3 q7 4 12 8"/><path d="M74 -3.5 q6 3 10 5"/></g></g>
<g id="hj-Rv" fill="none" stroke="#f1f8e6" stroke-linecap="round" opacity=".62"><path d="M2 0 Q36 -3 68 -4" stroke-width="1.3"/><g stroke-width=".8"><path d="M16 -1 q7 -7 14 -13"/><path d="M32 -2.5 q7 -6 14 -12"/><path d="M48 -3.5 q6 -5 10 -9"/><path d="M16 -1 q7 5 12 10"/><path d="M32 -2.5 q7 5 12 10"/><path d="M48 -3.5 q6 4 10 7"/></g></g>
<path id="hj-Wv" d="M2 0 Q50 -3 98 -1" fill="none" stroke="#f1f8e6" stroke-width="1.1" opacity=".6"/>
<g id="hj-L1"><use href="#hj-Lf" fill="url(#hj-a1)"/><use href="#hj-Ls" fill="#0b2a14" opacity=".14"/><use href="#hj-Lf" fill="url(#hj-brillo)"/><use href="#hj-Lf" fill="none" stroke="#163a20" stroke-opacity=".35" stroke-width=".9"/><use href="#hj-Lv"/></g>
<g id="hj-L2"><use href="#hj-Lf" fill="url(#hj-a3)"/><use href="#hj-Ls" fill="#0b2a14" opacity=".14"/><use href="#hj-Lf" fill="url(#hj-brillo)"/><use href="#hj-Lf" fill="none" stroke="#0f2c17" stroke-opacity=".35" stroke-width=".9"/><use href="#hj-Lv"/></g>
<g id="hj-L3"><use href="#hj-Lf" fill="url(#hj-a4)"/><use href="#hj-Ls" fill="#2a3410" opacity=".14"/><use href="#hj-Lf" fill="url(#hj-brillo)"/><use href="#hj-Lf" fill="none" stroke="#3f4c1c" stroke-opacity=".35" stroke-width=".9"/><use href="#hj-Lv"/></g>
<g id="hj-R1"><use href="#hj-Rf" fill="url(#hj-a2)"/><use href="#hj-Rs" fill="#0b2a14" opacity=".14"/><use href="#hj-Rf" fill="url(#hj-brillo)"/><use href="#hj-Rf" fill="none" stroke="#2e5524" stroke-opacity=".35" stroke-width=".9"/><use href="#hj-Rv"/></g>
<g id="hj-R2"><use href="#hj-Rf" fill="url(#hj-a1)"/><use href="#hj-Rs" fill="#0b2a14" opacity=".14"/><use href="#hj-Rf" fill="url(#hj-brillo)"/><use href="#hj-Rf" fill="none" stroke="#163a20" stroke-opacity=".35" stroke-width=".9"/><use href="#hj-Rv"/></g>
<g id="hj-W1"><use href="#hj-Wf" fill="url(#hj-a4)"/><use href="#hj-Wf" fill="url(#hj-brillo)"/><use href="#hj-Wf" fill="none" stroke="#3f4c1c" stroke-opacity=".3" stroke-width=".8"/><use href="#hj-Wv"/></g>
<g id="hj-W2"><use href="#hj-Wf" fill="url(#hj-a2)"/><use href="#hj-Wf" fill="url(#hj-brillo)"/><use href="#hj-Wf" fill="none" stroke="#2e5524" stroke-opacity=".3" stroke-width=".8"/><use href="#hj-Wv"/></g>
<g id="hj-izq"><path d="M6 146 Q18 108 40 80" fill="none" stroke="#3f6b32" stroke-width="1.3"/><use href="#hj-W1" transform="translate(10 126) rotate(-140) scale(.5)"/><use href="#hj-L2" transform="translate(12 120) rotate(-104) scale(.55)"/><use href="#hj-L3" transform="translate(28 92) rotate(-80) scale(.42)"/><use href="#hj-L1" transform="translate(16 112) rotate(-60) scale(.6)"/><use href="#hj-R1" transform="translate(22 102) rotate(-24) scale(.55)"/><use href="#hj-R2" transform="translate(34 86) rotate(-42) scale(.4)"/><use href="#hj-W2" transform="translate(38 82) rotate(-96) scale(.36)"/></g>
<g id="hj-izq-extra"><use href="#hj-L1" transform="translate(8 132) rotate(-122) scale(.48)"/><use href="#hj-W1" transform="translate(20 108) rotate(-70) scale(.5)"/><use href="#hj-R2" transform="translate(30 96) rotate(-6) scale(.42)"/><use href="#hj-L2" transform="translate(40 80) rotate(-60) scale(.3)"/></g>
<g id="hj-der"><path d="M114 122 Q104 60 74 12" fill="none" stroke="#3f6b32" stroke-width="1.3"/><use href="#hj-L3" transform="translate(102.8 73.9) rotate(-66) scale(.42 -.42)"/><use href="#hj-W2" transform="translate(94.8 52.3) rotate(-70) scale(.4 -.4)"/><use href="#hj-R2" transform="translate(85.2 31.7) rotate(-78) scale(.3 -.3)"/><use href="#hj-L1" transform="translate(109.2 96.5) rotate(-146) scale(.52)"/><use href="#hj-R1" transform="translate(102.8 73.9) rotate(-152) scale(.44)"/><use href="#hj-L2" transform="translate(94.8 52.3) rotate(-150) scale(.4)"/><use href="#hj-W1" transform="translate(85.2 31.7) rotate(-160) scale(.36)"/><use href="#hj-R2" transform="translate(74 12) rotate(-120) scale(.3)"/></g>
<g id="hj-der-extra"><use href="#hj-L2" transform="translate(112 110) rotate(-168) scale(.42)"/><use href="#hj-W2" transform="translate(100 64) rotate(-128) scale(.46)"/><use href="#hj-R1" transform="translate(90 42) rotate(-102) scale(.32)"/></g>
</defs>`;

export const RAMO_IZQUIERDO = `<g filter="url(#hj-acuarela)">${HOJAS_FRONDOSAS ? '<use href="#hj-izq-extra"/>' : ''}<use href="#hj-izq"/></g>`;
export const RAMO_DERECHO = `<g filter="url(#hj-acuarela)">${HOJAS_FRONDOSAS ? '<use href="#hj-der-extra"/>' : ''}<use href="#hj-der"/></g>`;
