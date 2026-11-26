/**
 * Fundo decorativo da autenticação: apenas traços finos e geométricos.
 * Não recebe eventos e não depende de WebGL.
 */
export function TracosAuth() {
  return (
    <div className="auth-tracos" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" focusable="false">
        <defs>
          <linearGradient id="auth-traco-principal" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#0B1026" stopOpacity="0" />
            <stop offset="38%" stopColor="#009AFF" />
            <stop offset="78%" stopColor="#0074FF" />
            <stop offset="100%" stopColor="#FF7A00" />
          </linearGradient>
          <linearGradient id="auth-traco-suave" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#009AFF" stopOpacity="0" />
            <stop offset="55%" stopColor="#009AFF" />
            <stop offset="100%" stopColor="#0B1026" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g className="auth-tracos__grupo auth-tracos__grupo--um">
          <path
            className="auth-traco auth-traco--principal"
            d="M -60 720 C 180 660 310 520 520 470 S 860 390 1100 180"
          />
          <path
            className="auth-traco auth-traco--ligacao"
            d="M 520 470 C 620 430 700 360 760 260"
          />
        </g>

        <g className="auth-tracos__grupo auth-tracos__grupo--dois">
          <path className="auth-traco auth-traco--azul" d="M 980 -40 L 660 300" />
          <path className="auth-traco auth-traco--suave" d="M 40 110 C 220 160 340 220 480 190" />
        </g>

        <g className="auth-tracos__grupo auth-tracos__grupo--tres">
          <path className="auth-traco auth-traco--laranja" d="M 960 215 L 1045 165" />
          <path
            className="auth-traco auth-traco--suave"
            d="M 820 920 C 980 760 1160 730 1500 790"
          />
        </g>
      </svg>
    </div>
  );
}
