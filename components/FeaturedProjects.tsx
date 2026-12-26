type Project = {
  id: string;
  Artwork: () => React.JSX.Element;
  title: string;
  url: string | null;
  category: string;
  description: string;
  tags: string[];
  outcome: string;
  outcomeLabel: string;
  status: string;
};

export function projects(fa: boolean): Project[] {
  return [
    {
      id: "maya",
      Artwork: MayaArtwork,
      title: fa ? "مایا" : "Maya",
      url: null,
      category: fa ? "فروشگاه اشتراک هوش مصنوعی" : "AI subscriptions",
      description: fa
        ? "در مایا، فروشگاه فارسی اشتراک ابزارهای هوش مصنوعی، روی تجربهٔ اولین استفاده کار کردم. مسیر ورود، راهنمای شروع و نحوهٔ نمایش پیام‌ها در صفحهٔ گفت‌وگو را طراحی و پیاده‌سازی کردم."
        : "I worked on the first few minutes of using Maya, a Persian storefront for AI subscriptions. I built the sign-in flow, onboarding guide and message transitions in chat.",
      tags: ["Next.js", "TypeScript", "Tailwind CSS"],
      outcome: fa ? "رابط چت" : "Chat interface",
      outcomeLabel: fa ? "طراحی تعامل و حرکت پیام‌ها" : "Interaction and motion",
      status: fa ? "فرانت‌اند" : "Frontend",
    },
    {
      id: "tehroon-wood",
      Artwork: WoodArtwork,
      title: fa ? "طهروون وود" : "Tehroon Wood",
      url: null,
      category: fa ? "فروشگاه محصولات چوبی" : "Woodcraft commerce",
      description: fa
        ? "بک‌اند فروشگاه طهروون وود را توسعه دادم. بخش اصلی کارم این بود که مشتری بتواند حساب بسازد، سبد خریدش را برای بعد نگه دارد و همان سبد را به سفارش تبدیل کند."
        : "I built the backend for Tehroon Wood’s online shop, connecting customer accounts to saved carts so shoppers could return later and place an order.",
      tags: ["Next.js", "Prisma", "PostgreSQL"],
      outcome: fa ? "زیرساخت فروشگاه" : "Store infrastructure",
      outcomeLabel: fa ? "از سبد خرید تا سفارش" : "Cart and orders",
      status: fa ? "بک‌اند" : "Backend",
    },
    {
      id: "funtec",
      Artwork: SearchArtwork,
      title: "funtec.ir",
      url: "https://funtec.ir",
      category: fa ? "وب‌سایت شرکتی" : "Corporate platform",
      description: fa ? "وب‌سایت شرکتی فانتک را از ابتدا ساختم. بعد از انتشار، روی سئوی فنی سایت کار کردم تا موتورهای جست‌وجو بتوانند صفحات آن را راحت‌تر پیدا و فهرست کنند." : "I built Funtec’s corporate website from the ground up. After launch, I worked on technical SEO to make its pages easier for search engines to crawl and index.",
      tags: ["Next.js", "PostgreSQL", "SEO"],
      outcome: fa ? "صفحهٔ اول" : "First page",
      outcomeLabel: fa ? "نتایج جست‌وجو" : "search visibility",
      status: fa ? "آنلاین" : "Live website",
    },
    {
      id: "alishine",
      Artwork: CoffeeArtwork,
      title: "alishine.ir",
      url: "https://alishine.ir",
      category: fa ? "فروشگاه اینترنتی" : "E-commerce platform",
      description: fa ? "فروشگاه آنلاین قهوهٔ علی‌شاین را ساختم و روی سئوی صفحات محصول کار کردم تا مشتری با جست‌وجوی نام قهوه در گوگل، مستقیم به صفحهٔ خرید همان محصول برسد." : "I built AliShine’s coffee shop and worked on product page SEO so customers searching for a specific coffee could land directly on the page where they could buy it.",
      tags: ["Next.js", "PostgreSQL", "SEO"],
      outcome: fa ? "سئوی فروشگاه" : "Store SEO",
      outcomeLabel: fa ? "صفحات محصول" : "Product pages",
      status: fa ? "آنلاین" : "Live website",
    },
    {
      id: "bam",
      Artwork: CafeArtwork,
      title: fa ? "کافه بام" : "Bam. Cafe",
      url: null,
      category: fa ? "سامانهٔ مدیریت کافه" : "Cafe management system",
      description: fa ? "برای کافه بام، صندوق و نمایشگر آشپزخانه را به هم وصل کردم. سفارش به‌محض ثبت روی تبلت در آشپزخانه نمایش داده می‌شود و مدیر کافه می‌تواند سفارش‌های روز را در پنلی جداگانه پیگیری کند." : "I connected Bam Cafe’s counter tablets to the kitchen display. Orders appear in the kitchen as soon as staff enter them, and managers can track the day’s orders in a separate dashboard.",
      tags: ["Next.js", "WebSocket", "SQLite"],
      outcome: fa ? "ثبت آنی سفارش" : "Real-time",
      outcomeLabel: fa ? "از صندوق تا آشپزخانه" : "order flow",
      status: fa ? "در حال استفاده" : "In use",
    },
    {
      id: "charkhonak",
      Artwork: StudioArtwork,
      title: fa ? "استودیو چرخونک" : "Charkhonak Studio",
      url: null,
      category: fa ? "ابزار طراحی" : "Creative tooling",
      description: fa ? "ویرایشگر چرخونک را طراحی و پیاده‌سازی کردم. کاربر می‌تواند گردونهٔ شانس بسازد، ظاهرش را تغییر دهد و نتیجهٔ هر تغییر را همان‌جا ببیند." : "I designed and built Charkhonak’s visual editor. People can create a prize wheel, customize its appearance and see each change as they make it.",
      tags: ["Next.js", "PostgreSQL"],
      outcome: fa ? "از ایده تا اجرا" : "End-to-end",
      outcomeLabel: fa ? "طراحی و توسعهٔ محصول" : "product creation",
      status: fa ? "ساخت محصول" : "Product build",
    },
  ];
}

// Original editorial covers for the two private projects.
function MayaArtwork() {
  return <img loading="lazy" src="/projects/maya.webp" width="960" height="640" alt="" />;
}

function WoodArtwork() {
  return <img loading="lazy" src="/projects/tehroon-wood.webp" width="960" height="640" alt="" />;
}

function SearchArtwork() {
  return (
    <svg viewBox="0 0 720 480" aria-hidden="true">
      <defs>
        <radialGradient id="fn-sky" cx=".48" cy=".78" r=".84">
          <stop stopColor="#59ffce" /><stop offset=".42" stopColor="#008c89" />
          <stop offset=".72" stopColor="#083849" /><stop offset="1" stopColor="#041a26" />
        </radialGradient>
        <radialGradient id="fn-ocean" cx=".5" cy=".5" r=".5">
          <stop stopColor="#000b18" /><stop offset=".72" stopColor="#012234" />
          <stop offset=".94" stopColor="#026264" /><stop offset=".985" stopColor="#21eabd" />
          <stop offset="1" stopColor="#c4ffe4" />
        </radialGradient>
        <linearGradient id="fn-lens" x2=".08" y2="1">
          <stop stopColor="#174856" /><stop offset="1" stopColor="#05212e" />
        </linearGradient>
        <linearGradient id="fn-edge" x2=".84" y2="1">
          <stop stopColor="#edfffb" /><stop offset=".5" stopColor="#14918e" /><stop offset="1" stopColor="#7bffce" />
        </linearGradient>
        <pattern id="fn-stars" width="107" height="83" patternUnits="userSpaceOnUse">
          <path fill="#c7fffe" d="M2 19h1v1H2zm28 50h2v2h-2zm27-26h1v1h-1zm38-31h1v1h-1zm-3 54h1v1h-1z" />
        </pattern>
        <clipPath id="fn-earth"><circle r="442" /></clipPath>
      </defs>
      <rect width="720" height="480" fill="url(#fn-sky)" />
      <rect width="720" height="480" fill="url(#fn-stars)" opacity=".5" />
      <g transform="translate(388 612) rotate(-14)" clipPath="url(#fn-earth)">
        <circle r="442" fill="url(#fn-ocean)" />
        <g fill="none" stroke="#73ffed" strokeWidth=".95" opacity=".48">
          {Array.from({ length: 20 }, (_, i) => (
            <ellipse key={i} rx={442 * Math.sin((i+1)*.078)} ry="442" />
          ))}
          {Array.from({ length: 23 }, (_, i) => (
            <ellipse key={i} cy={-450 + i*18} rx="475" ry={65 + i*2.5} />
          ))}
        </g>
        <circle r="439" fill="url(#fn-stars)" />
      </g>
      <g fill="none" stroke="#aeffea">
        <path d="M-20 457Q371-175 720 414" strokeOpacity=".48" />
        <path d="M-18 395Q179 7 506 383M60 411Q448 88 772 371" strokeDasharray="4 6" opacity=".7" />
        <ellipse cx="349" cy="241" rx="435" ry="77" transform="rotate(-24 349 241)" strokeOpacity=".38" />
        {[[98,302],[484,155],[583,310],[172,386]].map(([x,y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <circle r="14" fill="#09ffb2" fillOpacity=".2" strokeOpacity=".5" /><circle r="5" fill="#eafffc" />
          </g>
        ))}
      </g>
      <g className="fp-art__object">
        <g transform="translate(359 219) rotate(-9)">
          <rect x="-223" y="-34" width="446" height="105" rx="53" fill="#00101b" opacity=".56" />
          <rect x="-223" y="-52" width="446" height="104" rx="52" fill="url(#fn-lens)" stroke="url(#fn-edge)" strokeWidth="3" />
          <circle cx="-163" r="18" fill="none" stroke="#aeffea" strokeWidth="5" />
          <path d="M-150 13l12 12" stroke="#aeffea" strokeWidth="5" strokeLinecap="round"/>
          <text x="-103" y="16" fontSize="51" fill="white" letterSpacing="-2" fontFamily="var(--font-display)">funtec.ir</text>
          <path d="M96 -23v49" stroke="#39ffad" strokeWidth="2" />
          <circle cx="169" r="39" fill="#53ffb2" />
          <path d="M151 0h34m-14-14 14 14-14 14" fill="none" stroke="#00241e" strokeWidth="5" strokeLinecap="round" />
        </g>
        <path d="M510 199l14 94 21-24 24 35 16-11-23-35 33-6Z" stroke="#042637" strokeWidth="5" strokeLinejoin="round" fill="#eafffa" />
      </g>
    </svg>
  );
}

function CoffeeArtwork() {
  return (
    <svg viewBox="0 0 720 480" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="ali-sky" cx=".28" cy=".16" r=".94">
          <stop stopColor="#ffdaa0" /><stop offset=".55" stopColor="#f99b54" /><stop offset="1" stopColor="#bd4523" />
        </radialGradient>
        <radialGradient id="ali-shadow">
          <stop stopColor="#491009" stopOpacity=".7" /><stop offset="1" stopColor="#641d0b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ali-foil" x2="1" y2=".15">
          <stop stopColor="#120e10" /><stop offset=".07" stopColor="#45332f" />
          <stop offset=".2" stopColor="#2b2020" /><stop offset=".74" stopColor="#1c1517" />
          <stop offset=".94" stopColor="#110e12" /><stop offset="1" stopColor="#34201d" />
        </linearGradient>
        <linearGradient id="ali-sun" x2="0" y2="1">
          <stop stopColor="#ffdb75" /><stop offset="1" stopColor="#ff673b" />
        </linearGradient>
        <radialGradient id="ali-roast" cx=".32" cy=".22" r=".77">
          <stop stopColor="#a25832" /><stop offset=".52" stopColor="#5f2c1b" /><stop offset="1" stopColor="#260e0c" />
        </radialGradient>
        <g id="ali-bean">
          <ellipse rx="23" ry="15" fill="url(#ali-roast)" />
          <path d="M-22 2C-6-10 4 9 22-2C6 14-1-5-22 2" fill="#230f0d" />
          <path d="M-17-6Q-9-14 1-11M-11 1C0 0 5 9 16 3" fill="none" stroke="#f89d68" strokeOpacity=".48" strokeWidth="1.5" strokeLinecap="round" />
        </g>
        <clipPath id="ali-front">
          <path d="M241 50H473L463 95Q491 248 465 396Q349 411 225 390Q248 317 236 226Q229 148 248 88Z" />
        </clipPath>
      </defs>
      <rect width="720" height="480" fill="url(#ali-sky)" />
      <ellipse cx="394" cy="432" rx="196" ry="29" fill="url(#ali-shadow)" />
      <use href="#ali-bean" transform="translate(149 132) rotate(-51) scale(.85)" />
      <use href="#ali-bean" transform="translate(556 90) rotate(33) scale(1.3)" />
      <use href="#ali-bean" transform="translate(600 293) rotate(-38) scale(.72)" />
      <g className="fp-art__object">
        <g transform="rotate(-9 360 230)">
          <path d="M472 50Q469 92 486 120Q513 246 497 362L506 385L464 397L435 275Z" fill="#130d0e" />
          <path d="M476 104Q500 204 491 334L466 395L480 281Z" fill="#3a2221" />
          <path d="M494 346L506 385L464 397Z" fill="#291919" />
          <g clipPath="url(#ali-front)">
            <rect x="218" y="46" width="266" height="369" fill="url(#ali-foil)" />
            {[54,58,62,68,83,87].map(y => <path key={y} d={`M232 ${y}q125 5 251 0`} fill="none" stroke="#ffc89f" strokeOpacity=".17" />)}
            <g fill="#ffe8c6" textAnchor="middle">
              <text x="354" y="157" fontFamily="Georgia,serif" fontSize="59" fontWeight="bold" fontStyle="italic" letterSpacing="-4" textLength="186" lengthAdjust="spacingAndGlyphs">Alishine</text>
              <text x="357" y="185" fontFamily="sans-serif" fontSize="11" letterSpacing="5">COFFEE</text>
            </g>
            <circle cx="359" cy="281" r="57" fill="url(#ali-sun)" />
            {Array.from({ length: 27 }, (_, i) => <path key={i} d="M359 218v-13" stroke="#ffca67" transform={`rotate(${(i-13)*7} 359 281)`} />)}
            <path d="M210 265Q265 239 323 290T489 251V381H210Z" fill="#ff7849" />
            <path d="M204 314C307 353 379 210 495 291V396H204Z" fill="#ac3127" />
            <path d="M209 287C310 254 357 398 503 301V421H209Z" fill="#241416" />
            {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M216 ${293+i*7}C307 ${249+i*11} 373 ${403-i*2} 487 ${305+i*7}`} stroke="#ffad57" strokeWidth="1.4" fill="none" />)}
            <path d="M246 77L261 101Q224 197 262 329L225 393Q251 290 217 186Z" fill="#ffdcbc" opacity=".1" />
            <path d="M464 76Q440 101 454 189T440 405L487 393L479 118Z" opacity=".23" />
            <path d="M227 390Q345 403 469 391" stroke="#ffb083" strokeOpacity=".38" fill="none" />
          </g>
        </g>
      </g>
      <use href="#ali-bean" transform="translate(152 337) rotate(32) scale(1.62)" />
      <use href="#ali-bean" transform="translate(540 387) rotate(-57) scale(.96)" />
    </svg>
  );
}

function CafeArtwork() {
  const drinks = ["Espresso", "Latte", "Cortado", "Cold brew", "Matcha", "Iced latte"];
  return (
    <svg viewBox="0 0 720 480" aria-hidden="true" fontFamily="var(--font-display), sans-serif">
      <defs>
        <linearGradient id="bam-sun" x2=".65" y2="1">
          <stop stopColor="#fff19a" /><stop offset=".55" stopColor="#ffd438" /><stop offset="1" stopColor="#ed9909" />
        </linearGradient>
        <linearGradient id="bam-edge" x2="1" y2=".2">
          <stop stopColor="#fff6cc" /><stop offset=".08" stopColor="#6e6450" /><stop offset=".76" stopColor="#272523" /><stop offset="1" stopColor="#b7a789" />
        </linearGradient>
        <radialGradient id="bam-shadow">
          <stop stopColor="#713200" stopOpacity=".65" /><stop offset="1" stopColor="#713200" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bam-paper" x2="0" y2="1">
          <stop stopColor="#fff" /><stop offset="1" stopColor="#fff0cc" />
        </linearGradient>
      </defs>
      <path fill="url(#bam-sun)" d="M0 0h720v480H0z" />
      <ellipse cx="379" cy="379" rx="317" ry="83" fill="url(#bam-shadow)" transform="rotate(-6 379 379)" />
      <g className="fp-art__object">
        <g transform="matrix(1 -.11 .16 .95 58 104)" fill="#fffaf0">
          <rect x="-3" y="6" width="546" height="340" rx="29" fill="#332d24" />
          <rect width="546" height="340" rx="29" fill="#090a0a" stroke="url(#bam-edge)" strokeWidth="4" />
          <rect x="14" y="14" width="518" height="312" rx="18" fill="#19191a" />
          <circle cx="273" cy="8" r="2.5" fill="#354148" />
          <text x="34" y="59" fontWeight="700" fontSize="30" letterSpacing="-1.5">Bam.<tspan fill="#ffdf45"> Cafe</tspan></text>
          <g transform="translate(291 44)" fill="none" stroke="#ddd" strokeWidth="2.5">
            <circle r="8" /><path d="m6 6 6 6m12-17h16m-16 6h16m-16 6h10" />
          </g>
          {drinks.map((name,i) => (
            <g key={name} transform={`translate(${82+i%3*106} ${132+Math.floor(i/3)*115})`}>
              <rect x="-48" y="-47" width="96" height="106" rx="13" fill="#2a2a2b" stroke={i===1?"#ffdf45":"#373737"} strokeWidth="1.5" />
              <ellipse cx="4" cy="18" rx="26" ry="9" fill="#181819" />
              {i<3 ? (
                <g transform={`rotate(${i*32-20})`}>
                  <rect x="17" y="-6" width="16" height="12" rx="6" fill="#f9eed8" />
                  <circle r="24" fill="#fff7e9" />
                  <circle r="20" fill={["#512716","#c47533","#975427"][i]} stroke="#e9be88" strokeWidth="2" />
                  {i===1 ? <path d="M0 14C-5 8-21-1-12-10Q-6-15 0-7Q7-15 12-10C21-1 5 8 0 14" /> :
                    <path d="M-14 2Q-15-12-2-14" fill="none" stroke="#ffe2a5" strokeWidth="3" strokeLinecap="round" />}
                </g>
              ) : (
                <g>
                  <path d="M2 0 10-30l11-5" stroke="#fff" strokeWidth="3" fill="none" />
                  <path d="M-18-19h36l-4 43h-28z" fill={["#9b4922","#91bc60","#d99250"][i-3]} stroke="#f4e3c3" strokeWidth="2" />
                  <path d="M-17-18h34v7h-34zM-12-6l8-2 2 8-8 2zM4 0l8 3-3 7-8-3zM-8 9h7v8h-7z" opacity=".65" />
                </g>
              )}
              <text y="46" textAnchor="middle" fontSize="13" fontWeight="600">{name}</text>
            </g>
          ))}
          <rect x="357" y="25" width="164" height="290" rx="13" fill="#242425" />
          <text x="373" y="58" fontSize="20" fontWeight="600">Current order</text>
          {["Latte","Espresso","Matcha"].map((name,i) => (
            <g key={name} transform={`translate(374 ${95+i*43})`}>
              <circle r="5" cx="5" cy="-4" fill="#ffdf45" />
              <text x="22" fontSize="14">{name}</text>
              <path d="M0 15h128" stroke="#414141" />
            </g>
          ))}
          <rect x="371" y="256" width="136" height="42" rx="10" fill="#ffdf45" />
          <text x="385" y="282" fill="#181818" fontSize="14" fontWeight="700">Send order</text>
        </g>
        <g transform="translate(530 230) rotate(13)" fill="#242322">
          <path d="M-7 12h146v178H-7z" opacity=".21" />
          <path d="M0 0h148v176l-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6Z" fill="url(#bam-paper)" />
          <text x="74" y="36" textAnchor="middle" fontSize="24" fontWeight="700">Bam.</text>
          <path d="M14 49h120M14 122h120" stroke="currentColor" color="#716852" strokeDasharray="4 3" />
          <path d="M17 67h61m32 0h20M17 85h78m15 0h20M17 103h46m47 0h20" stroke="#655946" strokeWidth="4" />
          <path d="M22 146h106" stroke="#242322" strokeWidth="19" strokeDasharray="2 3 4 1 2 4 1 2" />
        </g>
      </g>
    </svg>
  );
}

function StudioArtwork() {
  const colors = ["#353064","#cbbcff","#8861f2","#f6f2ff","#bdff81","#6040da"];
  return (
    <svg viewBox="0 0 720 480" aria-hidden="true">
      <defs>
        <radialGradient id="cs-back" cx=".33" cy=".16" r="1">
          <stop stopColor="#e7dfff" /><stop offset=".65" stopColor="#a892fb" /><stop offset="1" stopColor="#6847d8" />
        </radialGradient>
        <linearGradient id="cs-rim" x2=".6" y2="1">
          <stop stopColor="#fff" /><stop offset=".28" stopColor="#b4a8ee" /><stop offset=".58" stopColor="#f8f5ff" />
          <stop offset=".94" stopColor="#756297" /><stop offset="1" stopColor="#bcb0e8" />
        </linearGradient>
        <radialGradient id="cs-shadow"><stop stopColor="#341176" stopOpacity=".76" /><stop offset="1" stopColor="#3a1199" stopOpacity="0" /></radialGradient>
        <path id="cs-star" d="M0-25Q3-3 24 0Q3 4 0 25Q-4 3-24 0Q-3-4 0-25Z" />
      </defs>
      <rect width="720" height="480" fill="url(#cs-back)" />
      <ellipse cx="395" cy="427" rx="247" ry="34" fill="url(#cs-shadow)" />
      <g transform="translate(365 224) rotate(12) scale(1 .925)">
        <circle cy="17" r="200" fill="#44338b" />
        <circle cy="9" r="200" fill="url(#cs-rim)" stroke="#403379" />
        <circle r="200" fill="#211947" stroke="url(#cs-rim)" strokeWidth="5" />
        <g className="fp-wheel">
          {Array.from({length:12}, (_,i) => (
            <g key={i} transform={`rotate(${i*30-15})`}>
              <path d="M0 0V-175A175 175 0 0 1 87.5-151.55Z" fill={colors[i%6]} />
              <circle cy="-187" r="4" fill="#fff" />
              <g transform="rotate(15) translate(0 -133)" fill={i%6===0 || i%6===5 ? "#fff" : "#2a205c"}>
                {i%3===0 ? <use href="#cs-star" transform="scale(.76)" /> : i%3===1 ?
                  <path d="M0-18 14 0 0 18-14 0Z" /> : <circle r="12" fill="none" stroke={i%6===5 ? "#fff" : "#2a205c"} strokeWidth="6" />}
              </g>
            </g>
          ))}
        </g>
        <circle cy="5" r="48" fill="#37205e" />
        <circle r="47" fill="url(#cs-rim)" />
        <circle r="42" fill="#221a45" />
        <use href="#cs-star" fill="#c4ff8f" />
        <path d="M-23-203a23 23 0 0 1 46 0Q22-187 0-158Q-22-187-23-203Z" fill="#c6ff7d" stroke="#211947" strokeWidth="4" />
        <circle cy="-203" r="8" fill="#211947" />
      </g>
      <use href="#cs-star" fill="#fff" transform="translate(128 112) scale(1.36)" />
      <use href="#cs-star" fill="#c3ff83" transform="translate(579 366) rotate(14) scale(1.6)" />
      <use href="#cs-star" fill="#fff" transform="translate(614 326) scale(.56)" />
      <path d="M81 329q55-11 29 11t45 5M571 100q37-29 34 2t29-3" stroke="#5e37c4" strokeWidth="8" fill="none" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg className="fp__icon fp__external" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

function ProjectSpread({ project, fa, index }: { project: Project; fa: boolean; index: number }) {
  const { Artwork, url, title } = project;
  const link = url ? { href: url, target: "_blank", rel: "noopener noreferrer" } : null;

  return (
    <article className="fp__project" data-project={project.id} data-cat-perch="off" aria-labelledby={project.id}>
      <div className="fp__cover">
        {link ? (
          <a {...link} aria-label={fa ? `باز کردن سایت ${title}` : `Open ${title} website`} tabIndex={-1}><Artwork /></a>
        ) : <Artwork />}
      </div>
      <div className="fp__body">
        <p className="fp__category"><span>{(index + 1).toLocaleString(fa ? "fa-IR" : "en", { minimumIntegerDigits: 2 })}</span>{project.category}</p>
        <h3 id={project.id} data-cat-perch="off">
          {link ? <a {...link}>{title}</a> : title}
        </h3>
        <p className="fp__description">{project.description}</p>
        <ul className="fp__tags" aria-label={fa ? "فناوری‌ها" : "Technologies"}>
          {project.tags.map(tag => <li key={tag}>{tag}</li>)}
        </ul>
        <div className="fp__outcome">
          <p><strong>{project.outcome}</strong> {project.outcomeLabel}</p>
          {fa ? (
            <a className="fp__visit" href={`/work/${project.id}/`} aria-label={`شرح پروژهٔ ${title}`}>شرح پروژه</a>
          ) : link ? (
            <a {...link} aria-label={fa ? `مشاهدهٔ ${title}` : `Visit ${title}`} className="fp__visit">
              {fa ? "دیدن پروژه" : "View project"} <ExternalIcon />
            </a>
          ) : <span>{project.status}</span>}
        </div>
      </div>
    </article>
  );
}

export default function FeaturedProjects({ fa }: { fa: boolean }) {
  return (
    <section className="fp" id="projects" aria-labelledby="fp-heading">
      <div className="fp__inner">
        <header className="fp__header">
          <h2 id="fp-heading" data-cat-perch="off">{fa ? "پروژه‌های منتخب" : "Selected work"}<span aria-hidden="true" /></h2>
          <div className="fp__flight" aria-hidden="true">
            <svg viewBox="0 0 284 128" fill="none">
              <path d="M278 2C245 78 149 121 148 60C147 21 194 23 170 67C147 107 95 97 27 77"
                stroke="currentColor" strokeWidth="1.6" strokeDasharray="5 6" />
              <path d="M124 19v16m-8-8h16M217 84v10m-5-5h10" stroke="currentColor" strokeWidth="2" />
            </svg>
            <div data-entity-host=""><i /></div>
          </div>
          <a className="fp__github" href={fa ? "/work/" : "https://github.com/Taha-Zolfi"} target={fa ? undefined : "_blank"} rel="noopener noreferrer">
            {fa ? "نمونه‌کارها و تجربهٔ کاری" : "More on GitHub"} <ExternalIcon />
          </a>
        </header>
        <ol className="fp__list">
          {projects(fa).map((project, index) => (
            <li key={project.id}><ProjectSpread index={index} fa={fa} project={project} /></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
