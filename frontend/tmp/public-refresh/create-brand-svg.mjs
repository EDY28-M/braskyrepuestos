import fs from 'node:fs/promises';
const main={
 R:'M0 0H66Q100 0 100 34Q100 60 74 65L106 108H70L39 69H32V108H0ZM32 25V45H63Q70 45 70 35Q70 25 63 25Z',
 A:'M0 108L43 0H78L122 108H88L61 36L34 108Z',
 K:'M0 0H31V40L70 0H109L58 52L113 108H72L31 65V108H0Z',
 S:'M106 0H32C10 0 0 11 0 32S10 64 34 64H69Q78 64 78 74Q78 83 69 83H0V108H76C99 108 111 94 111 74S99 41 78 41H41Q32 41 32 32T41 24H106Z',
 Y:'M0 0H36L58 39L81 0H117L75 69V108H42V69Z'
};
const small={
 R:'M0 0H34Q50 0 50 16Q50 28 37 31L54 50H36L19 32H15V50H0ZM15 12V21H31Q35 21 35 16Q35 12 31 12Z',
 E:'M0 0H47V13H15V19H43V31H15V37H47V50H0Z',
 P:'M0 0H34Q50 0 50 17Q50 33 34 33H15V50H0ZM15 12V21H31Q35 21 35 17Q35 12 31 12Z',
 U:'M0 0H15V33Q15 38 23 38H27Q35 38 35 33V0H50V35Q50 50 33 50H17Q0 50 0 35Z',
 S:'M48 0H15Q0 0 0 15V18Q0 30 16 30H30Q35 30 35 34Q35 38 30 38H0V50H35Q50 50 50 35V32Q50 19 35 19H20Q15 19 15 15Q15 12 20 12H48Z',
 T:'M0 0H52V13H34V50H18V13H0Z',
 O:'M12 0H38Q50 0 50 12V38Q50 50 38 50H12Q0 50 0 38V12Q0 0 12 0ZM17 12Q15 12 15 15V35Q15 38 18 38H32Q35 38 35 35V15Q35 12 32 12Z'
};
const xs=[0,111,239,359,477];
const word=[...'RAKSY'].map((c,i)=>`<path d="${main[c]}" transform="translate(${xs[i]} 0)"/>`).join('\n');
const sub=[...'REPUESTOS'].map((c,i)=>`<path d="${small[c]}" transform="translate(${i*64} 0)"/>`).join('\n');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 872 270" role="img" aria-labelledby="brand-title brand-description">
<title id="brand-title">BRAKSY Repuestos</title>
<desc id="brand-description">Logotipo vectorial con una B de carretera azul y roja y el nombre BRAKSY Repuestos.</desc>
<defs>
 <linearGradient id="blue-metal" x1="0" y1="0" x2="0.18" y2="1"><stop stop-color="#125BC9"/><stop offset=".42" stop-color="#0B3D91"/><stop offset=".72" stop-color="#0B3D91"/><stop offset="1" stop-color="#125BC9"/></linearGradient>
 <linearGradient id="red-metal" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#D71920"/><stop offset=".62" stop-color="#B51218"/><stop offset="1" stop-color="#D71920"/></linearGradient>
 <linearGradient id="silver" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#FFFFFF"/><stop offset=".55" stop-color="#C9CDD1"/><stop offset="1" stop-color="#5E6066"/></linearGradient>
</defs>
<g stroke-linejoin="round">
 <path d="M17 17H147C193 17 226 45 226 83C226 115 205 134 172 148C148 158 144 167 162 177C204 195 222 213 209 234C196 254 155 255 111 255H8V178C8 153 30 136 65 115C88 101 100 88 92 78C83 65 48 59 17 55Z" fill="url(#blue-metal)" stroke="#C9CDD1" stroke-width="2"/>
 <path d="M169 145C207 151 236 168 234 198C232 229 210 254 170 255H40C85 229 142 225 178 201C186 194 171 185 156 178C139 169 142 159 169 145Z" fill="url(#red-metal)" stroke="#FFFFFF" stroke-width="3"/>
 <path d="M17 55C92 42 177 48 182 81C187 113 135 136 124 160C114 184 140 190 163 203C130 227 69 233 18 255" fill="none" stroke="url(#silver)" stroke-width="9"/>
 <path d="M17 55C88 45 171 50 175 81C180 108 127 134 117 159C106 185 132 192 152 202" fill="none" stroke="#FFFFFF" stroke-width="3"/>
 <g fill="#FFFFFF"><path d="M94 65L113 67L103 72L83 69Z"/><path d="M123 77L139 82L131 88L117 84Z"/><path d="M128 98L144 98L136 109L119 109Z"/><path d="M102 122L122 121L111 134L91 136Z"/><path d="M69 151L91 147L76 164L55 170Z"/><path d="M36 185L61 174L49 194L24 208Z"/></g>
</g>
<g fill="url(#blue-metal)" fill-rule="evenodd" transform="translate(263 55) scale(.96 1)">${word}</g>
<path d="M410 163L428 117L446 163Z" fill="#D71920"/>
<g fill="#5E6066" fill-rule="evenodd" transform="translate(263 185) scale(.96 .88)">${sub}</g>
<path d="M253 244H850L837 255H238Z" fill="url(#silver)"/>
<path d="M253 244H567L555 255H238Z" fill="#D71920"/>
</svg>`;
await fs.writeFile('public/brand/braksy-color.svg',svg+'\n');
console.log('Created genuine path-only SVG, no embedded raster or font dependency.');
