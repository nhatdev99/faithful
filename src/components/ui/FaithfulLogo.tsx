import React from "react";

interface FaithfulLogoProps {
  className?: string;
  size?: number;
}

/**
 * Biểu tượng Faithful — Trung Tín:
 * Thập Tự Giá tỏa sáng bình minh, mái nhà thờ ấm áp mở rộng cửa vòm và trang Kinh Thánh mở làm nền tảng.
 */
export function FaithfulLogo({ className, size = 40 }: FaithfulLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 512 512"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="webFlNavy" cx="50%" cy="40%" r="68%">
          <stop offset="0%" stopColor="#192569" />
          <stop offset="56%" stopColor="#0a113d" />
          <stop offset="100%" stopColor="#050824" />
        </radialGradient>
        <radialGradient id="webFlDawn" cx="50%" cy="44%" r="54%">
          <stop offset="0%" stopColor="#f7d787" stopOpacity="0.34" />
          <stop offset="46%" stopColor="#c99a3e" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#0a113d" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="webFlHalo" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#ffebb3" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#e5b858" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#e5b858" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="webFlGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fce3a2" />
          <stop offset="52%" stopColor="#e3b659" />
          <stop offset="100%" stopColor="#b88424" />
        </linearGradient>
        <linearGradient id="webFlIvory" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fffef9" />
          <stop offset="100%" stopColor="#efe8d2" />
        </linearGradient>
        <linearGradient id="webFlDoor" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#c68f2c" />
          <stop offset="48%" stopColor="#ebc26c" />
          <stop offset="100%" stopColor="#fae5ad" />
        </linearGradient>
        <radialGradient id="webFlDoorCore" cx="50%" cy="55%" r="60%">
          <stop offset="0%" stopColor="#fffbef" />
          <stop offset="100%" stopColor="#ebc26c" stopOpacity="0.12" />
        </radialGradient>
      </defs>

      <rect x="8" y="8" width="496" height="496" rx="116" fill="url(#webFlNavy)" />
      <circle cx="256" cy="232" r="220" fill="url(#webFlDawn)" />
      <rect
        x="24"
        y="24"
        width="464"
        height="464"
        rx="102"
        fill="none"
        stroke="url(#webFlGold)"
        strokeWidth="3"
        opacity="0.32"
      />

      <g transform="translate(256 258) scale(0.95) translate(-256 -256)">
        <circle cx="256" cy="148" r="108" fill="url(#webFlHalo)" />

        <g stroke="#f6d88b" strokeLinecap="round" strokeWidth="5" opacity="0.58">
          <line x1="256" y1="50" x2="256" y2="66" />
          <line x1="196" y1="72" x2="208" y2="84" />
          <line x1="316" y1="72" x2="304" y2="84" />
          <line x1="168" y1="120" x2="184" y2="124" />
          <line x1="344" y1="120" x2="328" y2="124" />
        </g>

        <g fill="url(#webFlGold)">
          <rect x="248" y="78" width="16" height="74" rx="8" />
          <rect x="226" y="100" width="60" height="15" rx="7.5" />
        </g>

        <path
          d="M 180 242 L 180 336 L 332 336 L 332 242 L 256 168 Z"
          fill="url(#webFlIvory)"
        />
        <path
          d="M 142 252 C 138 248 139 241 143 237 L 246 146 C 252 141 260 141 266 146 L 369 237 C 373 241 374 248 370 252 C 366 257 359 258 354 254 L 256 168 L 158 254 C 153 258 146 257 142 252 Z"
          fill="url(#webFlGold)"
        />

        <circle cx="256" cy="204" r="11" fill="url(#webFlDoor)" />
        <path
          d="M 220 336 L 220 276 C 220 252 236 235 256 235 C 276 235 292 252 292 276 L 292 336 Z"
          fill="url(#webFlDoor)"
        />
        <path
          d="M 232 336 L 232 282 C 232 264 243 252 256 252 C 269 252 280 264 280 282 L 280 336 Z"
          fill="url(#webFlDoorCore)"
          opacity="0.92"
        />

        <path
          d="M 252 346 C 212 335 162 337 116 356 C 112 358 110 362 112 366 L 120 381 C 122 384 126 385 130 384 C 172 368 214 368 250 380 C 252 381 254 379 254 377 L 254 350 C 254 348 253 347 252 346 Z"
          fill="url(#webFlIvory)"
        />
        <path
          d="M 260 346 C 300 335 350 337 396 356 C 400 358 402 362 400 366 L 392 381 C 390 384 386 385 382 384 C 340 368 298 368 262 380 C 260 381 258 379 258 377 L 258 350 C 258 348 259 347 260 346 Z"
          fill="url(#webFlIvory)"
        />
        <path
          d="M 116 395 C 165 377 214 378 256 396 C 298 378 347 377 396 395"
          fill="none"
          stroke="url(#webFlGold)"
          strokeWidth="8.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="256" cy="396" r="5.5" fill="#fffdf5" />
      </g>
    </svg>
  );
}
