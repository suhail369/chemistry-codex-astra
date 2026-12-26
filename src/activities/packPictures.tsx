import type { ReactNode } from "react";

export const packPictures: Record<string, ReactNode> = {
  "Salt shaker": <image href="/salt.svg" width="120" height="120" />,
  Pool: (
    <>
      <rect x="8" y="22" width="104" height="76" rx="16" fill="#92ddf9" />
      <path d="M14 52q12-10 24 0t24 0t24 0t21 0M14 75q12-10 24 0t24 0t24 0t21 0" />
      <path d="M32 57V20q0-12 9-12t9 12v37M32 32h18M32 44h18" stroke="#fff" />
    </>
  ),
  Banana: (
    <>
      <path
        fill="#ffcf47"
        d="M16 40Q41 89 89 26l9-12 11 8Q104 72 61 94 24 110 9 60Z"
      />
      <path d="M22 64q27 33 66-10M98 14l6-7 11 8-6 7" />
    </>
  ),
  Tawa: (
    <>
      <path d="m75 78 27 30 10-9-32-30" fill="#b5744d" />
      <circle cx="48" cy="49" r="41" fill="#526779" />
      <circle cx="48" cy="49" r="31" fill="#2c465d" />
      <path d="M26 41q5-15 19-17" stroke="#a3bcca" />
    </>
  ),
  Foil: (
    <>
      <path fill="#b9d5e8" d="M17 18h61l25 20-9 62H27Z" />
      <path
        d="m78 18 1 23 24-3M47 27l-15 38 13 11-5 18M79 50 61 71l14 19"
        stroke="#63849d"
      />
      <path d="m27 30 8 13m20 5 12-18M48 89l11-12" stroke="white" />
    </>
  ),
  "Silver anklet": (
    <>
      <ellipse
        cx="60"
        cy="54"
        rx="47"
        ry="31"
        stroke="#87acc2"
        strokeWidth="12"
      />
      <ellipse cx="60" cy="54" rx="47" ry="31" />
      <circle cx="41" cy="83" r="9" fill="#e7f3fc" />
      <circle cx="60" cy="89" r="9" fill="#b8d5e9" />
      <circle cx="80" cy="83" r="9" fill="#e7f3fc" />
    </>
  ),
  "Gold ring": (
    <>
      <circle cx="58" cy="68" r="34" fill="#ffce51" />
      <circle cx="58" cy="68" r="23" fill="#fff7dc" />
      <path fill="#f8b47d" d="m38 35 7-15h28l9 15-23 20Z" />
      <path d="M94 21v19m-9-9h18" stroke="#b97624" />
    </>
  ),
  "Steel bucket": (
    <>
      <path d="M25 44Q26 8 60 9q33 0 35 35" stroke="#66849a" strokeWidth="6" />
      <path fill="#acd9ed" d="m17 38 13 63q30 16 60 0l13-63" />
      <ellipse cx="60" cy="38" rx="43" ry="13" fill="#537992" />
      <path d="m35 57 7 37m36-37-7 37" stroke="#fff" />
    </>
  ),
  "Tin can": (
    <>
      <path fill="#a8cadc" d="M27 25h66v73c0 21-66 21-66 0Z" />
      <path fill="#f8ad72" d="M27 45q32 14 66 0v36q-34 14-66 0Z" />
      <ellipse cx="60" cy="25" rx="33" ry="12" fill="#dae9f2" />
      <path d="m45 24 26-3m-14 42h10" />
    </>
  ),
  "Glowing sign": (
    <>
      <rect x="10" y="32" width="100" height="62" rx="12" fill="#263f59" />
      <path
        d="M28 76V51l20 25V51m41 0H66v25h23M66 64h16"
        stroke="#ff9877"
        strokeWidth="5"
      />
      <path d="M27 20V9m66 11V9" stroke="#8e5957" />
    </>
  ),
  "Old light bulb": (
    <>
      <path
        fill="#ffe28a"
        d="M40 84v-8Q25 63 25 44a35 35 0 1 1 70 0q0 19-15 32v8"
      />
      <path d="M51 81 45 49l15 10 15-10-6 32" />
      <path fill="#a7c4d8" d="M40 83h40v22H40Zm10 22v7h20v-7M42 94h36" />
    </>
  ),
  "White fireworks": (
    <>
      <path
        d="M61 9v21M60 81v28M10 62h23m51 0h26M25 24l15 16m40 42 15 16m0-74L80 40M40 82 25 98"
        stroke="#e4a338"
        strokeWidth="5"
      />
      <path d="m60 33 8 17 18 10-18 8-8 19-8-19-18-8 18-10Z" fill="white" />
    </>
  ),
  Phone: (
    <>
      <rect x="31" y="8" width="58" height="104" rx="12" fill="#436d8b" />
      <rect x="37" y="20" width="46" height="72" rx="4" fill="#b4e4f8" />
      <path d="m64 32-17 26h12l-3 18 17-26H61Z" fill="#ffcf50" />
      <path stroke="white" d="M56 101h8" />
    </>
  ),
  Sand: (
    <>
      <path d="M5 104Q27 52 48 61q22-39 44 11l20 32Z" fill="#ffe39b" />
      <path d="M21 91q23 9 49 0m-21-9 3-1m11-9 4 1m22 22 3-1" />
      <circle cx="26" cy="32" r="15" fill="#ffbd51" />
    </>
  ),
  Matchbox: (
    <g transform="rotate(-12 60 60)">
      <rect x="20" y="34" width="87" height="57" rx="6" fill="#e68b57" />
      <rect x="11" y="25" width="87" height="55" rx="6" fill="#ffe3a3" />
      <path d="M98 35h9v55H98Z" fill="#a56952" />
      <path d="M23 36h59v33H23Z" fill="#fa9e81" />
      <path d="M34 60h34m-16-15h10" />
    </g>
  ),
  "Yellow crystals": (
    <>
      <path
        d="m10 100 4-39 14-22 22 33 2 28Zm35 0L55 43l20-25 19 29 4 53Zm47 0 5-34 11-9 9 15v28Z"
        fill="#ffdb51"
      />
      <path d="m75 18 1 43-18 39m18-39 18-14M28 39v61m0-39-14 4" />
    </>
  ),
  "Steel plate": (
    <>
      <circle cx="60" cy="60" r="48" fill="#a5cfe3" />
      <circle cx="60" cy="60" r="33" fill="#d8edf7" />
      <path stroke="white" strokeWidth="6" d="M23 60q3-27 25-35m30 58 8-9" />
    </>
  ),
  "Iodised salt": (
    <>
      <path d="m22 13 76 0-4 25 10 68H16l10-68Z" fill="#d9e8ff" />
      <path d="M24 26h72M20 92h80M22 48h76v33H22Z" fill="#9fc5f5" />
      <path d="M52 55h16m-8 0v18m-8 0h16" strokeWidth="5" />
    </>
  ),
  Toothpaste: (
    <g transform="rotate(32 60 60)">
      <path d="M30 12h60l-9 75H39Z" fill="#80e0bd" />
      <path
        d="M30 20h60M44 47q9-13 16 0 6-13 16 0l-8 17-8-8-8 9Z"
        fill="#fff"
      />
      <rect x="41" y="86" width="38" height="19" rx="4" fill="#aecde8" />
    </g>
  ),
  "Glass bowl": (
    <>
      <path d="M15 48q6 51 45 54 39-3 45-54" fill="#c3efec" />
      <ellipse cx="60" cy="48" rx="45" ry="15" fill="#e4fbf6" />
      <path d="M26 65q6 18 19 24" stroke="white" strokeWidth="6" />
    </>
  ),
  "Webb telescope": (
    <>
      <path d="m8 87 26-15 79 13-11 18-79 11Z" fill="#c1b5de" />
      {[
        [61, 23],
        [40, 35],
        [82, 35],
        [61, 47],
        [40, 59],
        [82, 59],
        [61, 71],
      ].map(([x, y]) => (
        <path
          key={x + ":" + y}
          transform={`translate(${x} ${y})`}
          d="m0-11 10 5v12l-10 5-10-5V-6Z"
          fill="#ffd758"
          strokeWidth="2"
        />
      ))}
    </>
  ),
  "Old thermometer": (
    <g transform="rotate(33 60 60)">
      <path
        d="M48 81V16a12 12 0 0 1 24 0v65a19 19 0 1 1-24 0Z"
        fill="#d6f2ff"
      />
      <path stroke="#8b9fae" strokeWidth="7" d="M60 36v58" />
      <circle cx="60" cy="95" r="7" fill="#8b9fae" />
      <path d="M50 22h8m-8 12h8m-8 12h6m-6 12h8" />
    </g>
  ),
  "Car battery": (
    <>
      <path d="M20 34V21h15v13m49 0V21h15v13" fill="#c5d8e8" />
      <rect x="8" y="32" width="104" height="68" rx="9" fill="#435a73" />
      <rect x="15" y="49" width="90" height="43" rx="6" fill="#ffe07d" />
      <path d="M29 70h15m-8-8v16m41-8h15" />
    </>
  ),
  "Pure carbon": (
    <path fill="#5d7185" d="m14 76 16-36 45-21 29 36-6 35-47 13Z" />
  ),
};
