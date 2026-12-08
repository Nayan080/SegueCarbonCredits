export const heroSizes = '(max-width: 650px) 100vw, 52vw';
export const heroAvif = [480,720,960,1280,1600].map(width =>
  `/public/kerala-fields-${width}.avif ${width}w`).join(', ');
export const heroWebp = '/public/kerala-fields-480.webp 480w, /public/kerala-fields-small.webp 720w, '
  + '/public/kerala-fields-960.webp 960w, /public/kerala-fields-1280.webp 1280w, /public/kerala-fields.webp 1600w';
