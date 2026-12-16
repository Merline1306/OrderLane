// Original scalable illustration. Repaint the scooter and the thermal box for the selected app.
function courier(p){
const wheel=x=>`<g transform="translate(${x} 300)">
<circle r="47" fill="#152633"/><circle r="43" fill="url(#tyre)"/><circle r="37" fill="#132634"/><circle r="32" fill="#738390"/>
<circle r="29" fill="#263948" stroke="#c1d2d3" stroke-width="3"/>
${Array.from({length:7},(_,i)=>`<path transform="rotate(${i*360/7})" d="M-4-4L-7-28L2-28L5 0Z" fill="url(#steel)"/>`).join('')}
<circle r="16" fill="#a1b3b4" stroke="#485967" stroke-width="2"/><circle r="11" fill="#4d6070"/><circle r="5" fill="#deeced"/></g>`;
return `<svg class="bike" preserveAspectRatio="xMidYMax meet" viewBox="0 0 448 367" xmlns="http://www.w3.org/2000/svg" aria-label="${p.name} courier on a scooter" role="img" style="--paint:${p.brand}">
<defs>
<linearGradient id="bikepaint" x2=".23" y2="1"><stop stop-color="white" stop-opacity=".32"/><stop offset=".2" stop-color="white" stop-opacity="0"/><stop offset=".56" stop-color="#310519" stop-opacity=".06"/><stop offset="1" stop-color="#380824" stop-opacity=".44"/></linearGradient>
<linearGradient id="steel" x2="0" y2="1"><stop stop-color="#7f929b"/><stop offset=".33" stop-color="#fff"/><stop offset=".53" stop-color="#cfdee0"/><stop offset="1" stop-color="#697c85"/></linearGradient>
<linearGradient id="tyre" x2=".15" y2="1"><stop stop-color="#10212e"/><stop offset=".75" stop-color="#2e4050"/><stop offset="1" stop-color="#101f2a"/></linearGradient>
<linearGradient id="jeans" x2=".3" y2="1"><stop stop-color="#354b65"/><stop offset=".7" stop-color="#13273c"/><stop offset="1" stop-color="#0e2234"/></linearGradient>
<linearGradient id="skin" x2=".3" y2="1"><stop stop-color="#ffa666"/><stop offset=".76" stop-color="#d37441"/><stop offset="1" stop-color="#a34422"/></linearGradient>
<radialGradient id="round" cx=".33" cy=".23" r=".8"><stop stop-color="white" stop-opacity=".37"/><stop offset=".48" stop-color="white" stop-opacity="0"/><stop offset=".8" stop-color="#4c001a" stop-opacity=".13"/><stop offset="1" stop-color="#2e041f" stop-opacity=".48"/></radialGradient>
<path id="shield" d="M319 156Q341 196 335 224C329 251 304 283 291 302L211 302L204 280L275 280C290 270 301 238 303 209L294 164Z"/>
<path id="flank" d="M39 265C42 242 65 225 92 223L207 222Q225 238 215 262L204 291L155 291Q128 277 47 280Z"/>
<path id="fender" d="M303 282C314 241 378 221 407 273Q406 278 400 278Q349 265 306 293Z"/>
<path id="top" d="M146 193C140 176 153 118 162 103Q174 81 202 83L216 95Q224 104 213 133L207 177L216 187L208 198Z"/>
<path id="cap" d="M180 78C161 63 165 27 185 16C209 2 245 13 253 42L224 48L218 75Q207 86 180 78Z"/>
<path id="slv" d="M181 119Q174 99 192 94Q207 89 217 110L231 138L202 151Z"/>
</defs>
<ellipse cx="222" cy="348" rx="196" ry="8" fill="#123740" opacity=".16"/>
<g fill="#122833"><ellipse cx="114" cy="347" rx="41" ry="3" opacity=".4"/><ellipse cx="356" cy="347" rx="41" ry="3" opacity=".4"/></g>
<path d="M11 132H35M-5 151H25M10 169H34M4 261H24M17 272H29" stroke="var(--paint)" opacity=".52" stroke-width="4" stroke-linecap="round"/>
<path d="M50 270L35 302L63 304L81 282M151 246H202L215 308H147Z" fill="#172d3d"/>
${wheel(114)}${wheel(356)}
<path fill="#233847" d="M173 274L208 270L224 295H290L330 232L344 240L303 306Q296 312 278 312H210L176 305Z"/>
<path stroke="#334753" stroke-width="17" stroke-linecap="round" d="M327 229L356 300"/><path stroke="url(#steel)" stroke-width="9" d="M328 231L356 297"/>
<circle cx="356" cy="300" r="9" fill="#455864"/><circle cx="356" cy="300" r="4" fill="#bac7c9"/>
<use href="#fender" fill="var(--paint)"/><use href="#fender" fill="url(#bikepaint)"/>
<path d="M318 262Q356 234 391 258Q352 243 318 262Z" fill="#fff" opacity=".6"/>
<path d="M286 116L306 143M298 141L304 113L320 105" stroke="#354858" stroke-width="4" fill="none"/>
<ellipse cx="281" cy="108" rx="7" ry="12" transform="rotate(-33 281 108)" fill="#213645"/>
<path d="M220 194L248 200Q269 206 257 237L243 272L229 272L227 223L180 211Z" fill="#0f2233"/>
<path d="M293 160L307 204Q309 240 280 279H218V288H285Q332 239 316 154Z" fill="#263a49"/>
<use href="#shield" fill="var(--paint)"/><use href="#shield" fill="url(#bikepaint)"/>
<path d="M323 179Q348 221 309 264Q338 221 323 179Z" fill="#fff" opacity=".48"/>
<path d="M323 190Q333 195 333 215Q324 212 323 190Z" fill="#ffca5c" stroke="#eee" stroke-width="1.5"/>
<path d="M222 283H277" stroke="#243747" stroke-width="4" stroke-linecap="round"/>
<use href="#flank" fill="var(--paint)"/><use href="#flank" fill="url(#bikepaint)"/>
<path d="M48 261Q61 229 102 231H196Q213 231 206 250L192 279Q186 284 150 275L56 272Q43 271 48 261Z" fill="url(#round)" opacity=".8"/>
<path d="M61 249Q71 230 128 234L186 236L112 239Q81 239 61 249Z" fill="white" opacity=".56"/>
<path d="M149 252h29m-25 6h25m-21 6h21" stroke="#510827" stroke-opacity=".48" stroke-width="3" stroke-linecap="round"/>
<path d="M55 244H40L34 264L47 265Z" fill="#92222d" stroke="url(#steel)" stroke-width="3"/><path d="M41 251H47" stroke="#ff9c50" stroke-width="5"/>
<path d="M67 233Q48 232 45 216L67 216" stroke="#4b6272" stroke-width="6" stroke-linejoin="round" fill="none"/>
<rect x="59" y="207" width="162" height="19" rx="9.5" fill="url(#jeans)"/><path d="M72 211H209" stroke="#667987" stroke-width="2" opacity=".7"/>
<path d="M56 289L165 287Q188 288 192 307L186 316H63Q54 315 52 304Z" fill="#132836"/>
<path d="M59 294L163 292Q181 295 182 307L67 309Z" fill="url(#steel)"/><circle cx="76" cy="301" r="3" fill="#4e656e"/><circle cx="165" cy="300" r="3" fill="#4e656e"/>
<path d="M317 144L321 119L336 110" stroke="#354758" stroke-width="4" fill="none"/><ellipse cx="336" cy="106" rx="8" ry="13" transform="rotate(30 336 106)" fill="url(#tyre)"/>
<path d="M296 134Q308 126 333 135Q346 150 332 160L294 168L281 151Z" fill="var(--paint)"/><path d="M296 134Q308 126 333 135Q346 150 332 160L294 168L281 151Z" fill="url(#bikepaint)"/>
<ellipse cx="333" cy="147" rx="9" ry="14" transform="rotate(-10 333 147)" fill="#fff4cc" stroke="url(#steel)" stroke-width="4"/>
<path d="M226 253L249 254L249 269L229 272Z" fill="url(#skin)"/>
<path d="M223 262Q238 269 248 260L269 271Q273 277 267 279H224Q219 277 223 262Z" fill="#fff"/><path d="M222 276H270M240 268L233 273M248 268L242 273" stroke="#88999f" stroke-width="2.5"/>
<path d="M145 177L198 169L248 189Q268 196 261 219L251 258L218 258L225 219L163 214Q137 210 145 177Z" fill="url(#jeans)"/>
<path d="M157 192Q166 200 186 199L225 203Q241 204 236 223L224 254H218L225 219L163 214Q144 210 147 190Z" fill="#091f33" opacity=".6"/>
<path d="M218 251L253 253L252 259L216 258Z" fill="#3c5972"/>
<path d="M201 56L221 62L208 104L180 94Z" fill="url(#skin)"/>
<path d="M180 50Q176 65 191 79L201 71L205 50Z" fill="#172735"/>
<path d="M204 38L243 37L242 54L247 62L242 64L240 76Q237 87 223 84Q207 82 200 62Z" fill="url(#skin)"/>
<path d="M193 42L219 37L224 52L219 66L226 73L241 72Q245 89 229 89Q213 89 206 72L189 61Z" fill="#1c2531"/>
<path d="M230 51Q236 48 239 51" stroke="#34251f" stroke-width="2.6" stroke-linecap="round" fill="none"/><ellipse cx="236" cy="56" rx="1.9" ry="2.6" fill="#1c2630"/><path d="M234 67Q237 70 241 68" stroke="#6e2d18" stroke-width="1.7" fill="none"/>
<use href="#cap" fill="var(--paint)"/><use href="#cap" fill="url(#round)"/>
<path d="M175 40Q190 8 222 18Q199 15 175 40" fill="white" opacity=".8"/>
<path d="M183 78L214 78Q220 78 222 66L226 47L257 43Q259 39 253 38L222 41L216 69Q216 74 207 74H181Z" fill="#162937"/>
<path d="M204 74L214 88L220 86L211 73Z" fill="#27394a"/><circle cx="207" cy="56" r="8" fill="#66162b" opacity=".7"/><circle cx="207" cy="56" r="5" fill="#d4dfe1"/>
<path d="M168 20L195 28M156 43L177 46M158 65L180 63" fill="none" stroke="none"/>
<use href="#top" fill="var(--paint)"/><use href="#top" fill="url(#bikepaint)"/>
<path d="M181 85L184 79L211 91L211 100Z" fill="var(--paint)"/><path d="M185 83L209 95" stroke="#fff" opacity=".4" stroke-width="2"/>
<path d="M163 117L165 155L191 180L166 175L203 187H148Z" fill="#46112d" opacity=".19"/>
<path d="M174 91Q145 103 164 158L153 160L147 114Q156 91 174 91Z" fill="#182d3a"/>
<path d="M211 129L226 128L237 145L276 143L287 137Q302 133 306 143L304 152L295 152L288 150L276 154L232 164Q223 165 215 154L207 144Z" fill="url(#skin)"/>
<path d="M243 148L277 145" stroke="#ffba81" stroke-width="3" stroke-linecap="round" opacity=".75"/>
<use href="#slv" fill="var(--paint)"/><use href="#slv" fill="url(#round)"/>
<path d="M200 144L228 132" stroke="white" stroke-width="3.5" opacity=".92"/>
<circle cx="290" cy="149" r="5" fill="#193140"/><path d="M285 141L292 140Q299 140 301 145" stroke="#ed995a" stroke-width="5" stroke-linecap="round" fill="none"/>
<g transform="rotate(-2 99 154)">
<rect x="41" y="103" width="114" height="102" rx="11" fill="#182b38" opacity=".24"/>
<rect x="46" y="101" width="114" height="105" rx="10" fill="var(--paint)"/>
<rect x="46" y="101" width="114" height="105" rx="10" fill="url(#bikepaint)"/>
<path d="M145 104Q160 100 160 112V196Q160 206 146 205Z" fill="#26001a" opacity=".28"/>
<rect x="43" y="99" width="119" height="21" rx="7" fill="var(--paint)"/>
<rect x="43" y="99" width="119" height="21" rx="7" fill="url(#bikepaint)"/>
<path d="M49 120H157M48 197H157" stroke="#37192b" stroke-width="2.8" opacity=".52"/>
<path d="M53 104H142M51 126V175" stroke="white" opacity=".35" stroke-width="2" stroke-linecap="round"/>
<path d="M48 188H144" stroke="white" opacity=".86" stroke-width="5"/>
<path d="M145 188H159" stroke="#b9bfc4" stroke-width="5"/>
<text x="97" y="159" font-family="DM Sans, sans-serif" font-weight="700" font-style="${p.id===0?'italic':'normal'}" text-anchor="middle" fill="white" font-size="${p.id===0?24:22}" letter-spacing="-1" textLength="${p.id===1?78:86}" lengthAdjust="spacingAndGlyphs">${p.id===0?'zomato':p.id===1?'Swiggy':p.name.replace(' India','').split(' by ')[0]}</text>
</g></svg>`;
}
