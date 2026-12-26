import { people as t } from "../strings/en";
export function Avatar({ icon }: { icon: string }) {
  const i = Math.max(0, t.icons.indexOf(icon));
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 160"
      fill="none"
      stroke="#1a344b"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle
        cx="80"
        cy="80"
        r="77"
        fill={["#ffe198", "#9ee4ef", "#d5c5ff", "#a5e7c3"][i]}
      />
      <g stroke="none" fill="white">
        <path d="M24 56l3-9 3 9 8 3-8 3-3 9-3-9-8-3zM122 99l3-11 4 11 9 3-9 4-4 11-3-11-10-4z" />
        <circle cx="102" cy="28" r="4" />
        <circle cx="37" cy="116" r="4" />
      </g>
      {
        [
          <g>
            <path
              fill="#f77732"
              d="M35 84Q23 50 37 30Q57 33 67 50Q80 47 93 50Q104 33 126 30Q135 55 125 84L138 98L127 99L131 107Q111 124 80 134Q49 124 29 107L33 99L22 98Z"
            />
            <path
              stroke="none"
              fill="#923e38"
              d="M43 46L57 57 42 70ZM117 46L103 57 118 70Z"
            />
            <path
              fill="#fff6df"
              stroke="none"
              d="M34 105L38 98Q60 88 80 110Q100 88 122 98L126 105Q111 122 80 132Q49 122 34 105"
            />
            <path fill="#23354b" d="M71 105Q80 100 89 105L80 113Z" />
            <path d="M80 114q-4 6-9 3m9-3q4 6 9 3" />
            <g transform="rotate(-6 80 80)">
              <path d="M31 80H129" strokeWidth="10" />
              {[57, 103].map((x) => (
                <g key={x}>
                  <circle cx={x} cy="80" r="22" fill="#ffca46" />
                  <circle cx={x} cy="80" r="15" fill="#24617a" />
                  <path
                    d={`M${x - 9} 82l11-11m-4 17l10-10`}
                    stroke="#98eafa"
                    strokeWidth="5"
                  />
                </g>
              ))}
            </g>
          </g>,
          <g transform="rotate(37 80 80)">
            <path fill="#ffb122" d="M66 108Q65 130 80 146Q96 128 94 108Z" />
            <path stroke="none" fill="#fff9bc" d="M74 110L80 134 87 110Z" />
            <path
              fill="#ff684e"
              d="M56 71Q30 83 40 125L65 102H95L120 125Q130 83 104 71Z"
            />
            <path fill="#426583" d="M61 99H99V114H61Z" />
            <path fill="#fffdf2" d="M59 104Q38 56 80 15Q122 56 101 104Z" />
            <path fill="#ff684e" d="M60 44Q68 26 80 15Q93 27 100 44Z" />
            <circle cx="80" cy="70" r="17" fill="#ffd457" />
            <circle cx="80" cy="70" r="11" fill="#3386bb" />
            <path d="M75 70l5-5" stroke="white" />
          </g>,
          <g transform="rotate(-27 80 80)">
            <circle cx="80" cy="80" r="45" fill="#ff9364" />
            <path d="M50 56H92M73 111H102" stroke="#ffd88e" strokeWidth="10" />
            <path
              d="M37 70C-41 99 199 99 123 70L124 80C158 89 1 89 36 80Z"
              fill="#ffdd7a"
            />
          </g>,
          <g>
            <circle cx="109" cy="55" r="20" fill="#ffd649" />
            <path d="M17 114L55 52L74 78L94 42L144 114Z" fill="#417e9b" />
            <path
              fill="white"
              d="M39 78L55 52L73 77L57 72L52 81ZM74 78L94 42L118 77L100 71L94 79L85 70Z"
            />
          </g>,
        ][i]
      }
    </svg>
  );
}
