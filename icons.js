'use strict';
(() => {
  // Vector paths keep the same appearance on iOS, Android and desktop.
  const paths = {
    arrow: '<path d="M5 19 19 5M5 5h14v14"/>',
    back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
    shake: '<path d="m6 7-5 5 5 5m12-10 5 5-5 5M2 12h20"/>',
    heart: '<path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.5a5.5 5.5 0 0 0 0-7.8Z"/>',
    play: '<path d="m8 5 11 7-11 7Z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    star: '<path d="m12 1 2.8 7.2L23 12l-8.2 3.8L12 23l-2.8-7.2L1 12l8.2-3.8Z" fill="currentColor" stroke="none"/>',
    snowflake: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4m13 9-4 1 1 4M4 14l4 1-1 4m13-9-4-1 1-4" stroke-width="1.8"/>',
    confetti: '<path d="m3 21 4-13 9 9-13 4Z"/><path d="m9 11 4-5M14 10l5-2M17 14l4 1M5 3l1 2m10-3 1 2m5 1-1 2M8 15l2 2"/>',
    cheers: '<path d="m2 5 3-1 4 8a3 3 0 0 1-5 3L2 5Zm6 10 2 5m-4 1 7-2M22 5l-3-1-4 8a3 3 0 0 0 5 3l2-10Zm-6 10-2 5m4 1-7-2M10 4l2 3 2-3"/>'
  };
  function svg(name, className = '') {
    if (!paths[name]) throw new Error('Unknown icon: ' + name);
    return '<svg class="icon ' + className.replace(/[^a-zA-Z0-9 _-]/g, '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + paths[name] + '</svg>';
  }
  const icons = Object.freeze({ svg });
  if (typeof window !== 'undefined') window.InviteIcons = icons;
  if (typeof module !== 'undefined' && module.exports) module.exports = icons;
})();
