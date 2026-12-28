// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>.
// The page's geometry is the platform's layout kit (app/frame.css); the site's
// look is this recipe and the styles its engineer writes. Rules that fetch,
// execute or cover the page are not allowed in it.
export const recipeStyles: string = ":root{--background:#1a1218;--surface:#2a1c24;--text:#f6efe8;--accent:#ff5b86;--on-accent:#2a1018;--secondary:#f0b429;--heading-font:'Fraunces',Georgia,serif;--font:'Source Sans 3',sans-serif;}html,body{background:var(--background);color:var(--text);}button.ss-primary{background:var(--accent);color:var(--on-accent);min-height:48px;border-radius:10px;}button.ss-primary:hover{background:#e23d6b;}button.ss-primary:focus-visible{outline:3px solid var(--secondary);}button.ss-primary:active{background:#c42d58;}button.ss-primary[aria-disabled=true]{opacity:.55;}";
