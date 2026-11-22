"use client";

import type { CSSProperties, PointerEvent } from "react";

function followPointer(event: PointerEvent<HTMLSpanElement>) {
  if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const bounds = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--logo-tilt", `${((event.clientX - bounds.left) / bounds.width - 0.5) * 10}deg`);
  event.currentTarget.style.setProperty("--logo-rise", `${((event.clientY - bounds.top) / bounds.height - 0.5) * 3}px`);
}

function resetPointer(event: PointerEvent<HTMLSpanElement>) {
  event.currentTarget.style.removeProperty("--logo-tilt");
  event.currentTarget.style.removeProperty("--logo-rise");
}

/** Original vector geometry used by the marketing site's brand lockup. */
export function DuskerMark({ size = 25 }: { size?: number }) {
  return (
    <svg className="platform-mark" viewBox="0 0 301.476746 330.985094" fill="currentColor" aria-hidden="true" focusable="false"
      style={{ width: size * 23 / 25, height: size, flexShrink: 0 }}>
      <g transform="translate(-2 333) scale(.1 -.1)">
        <path d="M30 3318 c0 -24 238 -473 251 -475 15 -3 322 438 327 469 3 17 -14 18 -287 18 -226 0 -291 -3 -291 -12z" />
        <path d="M900 3321 c0 -20 262 -411 276 -411 16 0 294 344 294 364 0 26 -134 44 -382 53 -140 4 -188 3 -188 -6z" />
        <path d="M1753 3211 c-11 -11 -60 -70 -109 -133 -49 -62 -118 -149 -153 -193 -77 -96 -116 -154 -109 -160 3 -3 45 -10 94 -16 189 -21 355 -79 495 -170 219 -144 357 -347 410 -604 24 -113 26 -390 5 -511 -89 -503 -475 -816 -1038 -841 -70 -3 -132 -9 -139 -14 -9 -5 6 -50 61 -173 40 -92 70 -169 66 -173 -8 -8 -91 25 -210 84 -74 37 -91 42 -102 31 -42 -42 -234 -294 -231 -303 6 -16 648 -13 772 4 248 33 488 107 672 207 261 142 510 404 633 667 128 273 183 593 159 922 -18 244 -64 418 -160 605 -175 340 -534 617 -999 769 -78 26 -91 26 -117 2z" />
        <path d="M737 3038 c-24 -35 -81 -116 -126 -181 -49 -70 -81 -124 -77 -132 4 -13 43 -15 245 -15 132 0 242 4 245 9 3 5 -34 71 -82 147 -48 77 -101 160 -117 186 -17 27 -33 48 -37 48 -4 0 -27 -28 -51 -62z" />
        <path d="M264 2480 c-81 -109 -184 -264 -184 -275 0 -10 196 -200 276 -268 20 -17 22 -16 87 50 37 38 67 75 67 84 0 17 -57 148 -152 349 l-54 114 -40 -54z" />
        <path d="M547 2513 c-4 -3 -7 -14 -7 -24 0 -25 148 -319 160 -319 6 0 45 53 87 118 41 64 89 137 105 161 47 70 44 71 -160 71 -98 0 -182 -3 -185 -7z" />
        <path d="M553 1789 c-57 -50 -103 -97 -103 -106 0 -8 26 -42 58 -76 32 -34 78 -84 104 -111 26 -28 50 -46 57 -42 17 11 16 426 -1 426 -7 0 -59 -41 -115 -91z" />
        <path d="M77 1863 c-10 -10 -8 -353 2 -353 10 0 171 187 171 198 0 7 -65 72 -136 135 -17 15 -33 24 -37 20z" />
        <path d="M207 1332 c-70 -70 -127 -134 -127 -142 0 -23 210 -281 222 -274 12 8 188 367 188 385 0 16 -129 159 -144 159 -6 0 -69 -57 -139 -128z" />
        <path d="M565 976 c-41 -86 -75 -162 -75 -169 0 -17 87 -27 227 -27 102 0 123 5 122 29 -1 22 -172 314 -187 319 -8 2 -40 -54 -87 -152z" />
        <path d="M487 582 c-4 -5 8 -32 27 -58 117 -171 154 -219 168 -222 18 -3 218 238 218 263 0 12 -18 15 -98 15 -55 0 -146 3 -204 6 -69 5 -107 3 -111 -4z" />
        <path d="M205 545 c-60 -143 -185 -487 -185 -512 0 -10 51 -13 253 -13 138 0 259 4 267 10 19 12 13 25 -153 295 -179 290 -161 269 -182 220z" />
      </g>
    </svg>
  );
}

export function DuskerBrand({ name = "Dusker AI", markSize = 25 }: { name?: string; markSize?: number }) {
  return (
    <span className="platform-brand" onPointerMove={followPointer} onPointerLeave={resetPointer} onPointerCancel={resetPointer} style={{ "--brand-mark-size": `${markSize}px` } as CSSProperties}>
      <span className="sr-only">{name === "Dusker" ? "Dusker AI" : name}</span>
      <DuskerMark size={markSize} />
      <span aria-hidden="true" className="platform-wordmark">usker AI</span>
    </span>
  );
}
