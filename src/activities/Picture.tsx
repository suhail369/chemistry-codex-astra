import { packPictures } from "./packPictures";
import type { ReactNode } from "react";
const art: Record<string, ReactNode> = {
  Letters: (
    <g transform="rotate(-8 60 60)">
      <rect x="7" y="17" width="64" height="82" rx="12" fill="#ffda60" />
      <rect x="69" y="36" width="48" height="63" rx="9" fill="#9cdcf9" />
      <path
        d="M52 42C17 18 17 91 52 70M102 58V81M102 65C82 38 72 97 102 74"
        strokeWidth="7"
      />
    </g>
  ),
  Street: (
    <>
      {[4, 42, 80].map((x) => (
        <g key={x}>
          {[4, 42, 80].map((y) => (
            <rect
              key={y}
              x={x}
              y={y}
              width="32"
              height="32"
              rx="6"
              fill={x === 42 ? "#74ddb4" : "white"}
            />
          ))}
        </g>
      ))}
    </>
  ),
  Calendar: (
    <>
      <rect x="10" y="20" width="100" height="88" rx="12" fill="white" />
      <path d="M10 45V28Q10 20 20 20H100Q110 20 110 28V45Z" fill="#ff9780" />
      <path d="M34 9V31M86 9V31M38 73L54 88 84 58" strokeWidth="7" />
    </>
  ),
  Water: (
    <>
      <path
        fill="#50c3f2"
        d="M60 9C55 29 23 55 23 75a37 37 0 0 0 74 0C97 55 65 29 60 9Z"
      />
      <path stroke="white" strokeWidth="7" d="M37 77q0-10 8-19" />
    </>
  ),
  Pencil: (
    <g transform="rotate(38 60 60)">
      <rect x="43" y="7" width="34" height="82" rx="6" fill="#ff9080" />
      <path fill="#ffce49" d="M43 34H77V86L60 114 43 86Z" />
      <path d="M53 34V85M67 34V85M43 23H77M43 86H77" />
      <path fill="currentColor" d="M54 104H66L60 114Z" />
    </g>
  ),
  Air: (
    <>
      <path fill="#fff" d="M11 60Q7 33 30 35C33 2 85 3 87 39Q110 35 109 60Z" />
      <path
        stroke="#27789b"
        strokeWidth="6"
        d="M9 74H77Q103 74 95 89Q90 97 82 90M23 88H54Q66 88 61 102Q56 111 47 105"
      />
    </>
  ),
  Lungs: (
    <>
      <path
        d="M56 9V48L31 67L39 74L60 55L81 74L89 67L64 48V9Z"
        fill="#ffce84"
      />
      <path
        fill="#ff9384"
        d="M49 40C49 5 7 51 7 91Q5 117 46 96Q54 92 49 40ZM71 40C71 5 113 51 113 91Q115 117 74 96Q66 92 71 40Z"
      />
      <path d="M49 57L28 78M38 68L29 65M71 57L92 78M82 68L91 65" />
    </>
  ),
  Bones: (
    <g transform="rotate(40 60 60)">
      <path
        fill="#fffaf2"
        d="M60 16C37-6 18 31 47 42V78C18 89 37 126 60 104C83 126 102 89 73 78V42C102 31 83-6 60 16Z"
      />
      <path stroke="#bbcad7" d="M57 46V78" />
    </g>
  ),
  Gold: (
    <>
      <path fill="#ffcf45" d="M9 93L25 60H86L111 93Z" />
      <path fill="#ffaf31" d="M9 93L48 34H98L111 93H72L59 61H25ZM72 93L98 34" />
      <path d="M23 8V34M10 21H36M76 7V22M68 14H84" />
    </>
  ),
  Wire: (
    <>
      <path d="M24 74C80 154 142 32 74 29S8 98 67 90" strokeWidth="20" />
      <path
        d="M24 74C80 154 142 32 74 29S8 98 67 90"
        stroke="#ef935b"
        strokeWidth="12"
      />
      <path d="M22 74L10 55" strokeWidth="9" />
    </>
  ),
  Helium: (
    <>
      <path d="M55 82Q81 91 55 113" />
      <ellipse cx="60" cy="45" rx="34" ry="39" fill="#e3ceff" />
      <path d="M40 35L49 23" stroke="white" strokeWidth="8" />
      <path d="M60 84L50 91H70Z" fill="#a887db" />
    </>
  ),
  Spoon: (
    <g transform="rotate(42 60 60)">
      <path
        fill="#c8dbe9"
        d="M55 57C25 45 40 6 60 6S95 45 65 57L69 107Q60 119 51 107Z"
      />
      <path stroke="white" d="M51 33Q50 24 59 19" />
    </g>
  ),
};
export function Picture({ name }: { name: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      width="120"
      stroke="currentColor"
      fill="none"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {art[
        (
          {
            "Copper wire": "Wire",
            "Helium balloon": "Helium",
            "Pure gold": "Gold",
            "Pure copper": "Wire",
            "Pure water": "Water",
            "Pure helium": "Helium",
          } as Record<string, string>
        )[name] ?? name
      ] ??
        packPictures[name] ?? <circle cx="60" cy="60" r="40" fill="#ffda60" />}
    </svg>
  );
}
