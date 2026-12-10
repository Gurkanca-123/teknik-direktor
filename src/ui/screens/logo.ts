/** Kendi çizdiğimiz logo: taktik tahtası çizgili kalkan + top; dış varlık yok. */
export function logoSvg(size = 112): string {
  return `<svg class="logo-mark" width="${size}" height="${size}" viewBox="0 0 120 120" role="img" `
    + `aria-label="Teknik Direktör logosu"><defs><linearGradient id="logo-g" x1="0" y1="0" x2="0" y2="1">`
    + `<stop offset="0" stop-color="#22c55e"/><stop offset="1" stop-color="#15803d"/></linearGradient></defs>`
    + `<path d="M60 6 106 22v36c0 29-19 49-46 58C33 107 14 87 14 58V22z" fill="url(#logo-g)" `
    + `stroke="#f5c542" stroke-width="4" stroke-linejoin="round"/>`
    + `<g fill="none" stroke="#f8fafc" stroke-width="2.4" opacity=".85"><path d="M24 62h72"/>`
    + `<circle cx="60" cy="62" r="14"/><path d="M42 30h36v14H42zM42 94h36V80H42z" opacity=".7"/></g>`
    + `<g stroke="#0f1724" stroke-width="5" stroke-linecap="round"><path d="M44 46l32 32M76 46L44 78"/></g>`
    + `<circle cx="60" cy="62" r="6" fill="#f5c542" stroke="#0f1724" stroke-width="2"/></svg>`;
}
