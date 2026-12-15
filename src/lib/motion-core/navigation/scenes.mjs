// Trusted templates run at build time. The component assigns consumer text and media through DOM properties.
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  Search, ArrowRight, ArrowUpRight, ArrowUp, X, Plus, Moon, Sun, Paperclip,
  Heart, ShoppingBag, Headset, Landmark, UserRound, Orbit, ExternalLink, Bird,
} from 'lucide-react';

const icon = (glyph, size = 10) => renderToStaticMarkup(createElement(glyph, { size, strokeWidth: 1.6, 'aria-hidden': true }));
const photo = key => `<img data-media="${key}" alt="" draggable="false">`;
const action = (name, content, cls = '') =>
  `<button class="${cls}" data-action="${name}" aria-label="${name}">${content ?? `<span data-copy>${name}</span>`}</button>`;
const group = (items, cls = 'links') => `<div class="${cls}">${items.split('|').map((name, i) =>
  `<div class="row" style="--i:${i}">${action(name)}</div>`).join('')}</div>`;
const burger = '<i class="burger"></i>';
const triple = '<i class="burger triple"><b></b></i>';
const sight = '<i class="sight"></i>';
const toggle = (before, after, cls = '') => `<button class="toggle ${cls}" aria-controls="drawer" aria-expanded="false" aria-label="Open menu">${after == null
  ? `<span class="persistent">${before}</span>`
  : `<span class="closed">${before}</span><span class="opened">${after}</span>`}</button>`;
const socials = (facebook = false) => `<div class="socials">${action('LinkedIn','<b>in</b>')}${action('Instagram','<i class="camera"></i>')}${facebook ? action('Facebook','<b>f</b>') : ''}</div>`;
const imageCard = (name, key) => action(name, `${photo(key)}<span data-copy>${name}</span><i>${icon(ArrowRight)}</i>`, 'photo-card');
const cross = icon(X, 12);
const wall = (key, heading) => `${photo(key)}<h1>${heading}</h1>`;

export const scenes = {
  'morphing-menu': () => `
    <main>
      <div class="machinery">${photo('top')}</div>
      <header>${action('Search',icon(Search,9))}<strong>pebblearc</strong></header>
      <h1>Material<br>Matters.</h1>
      <div class="teasers">${imageCard('About Pebblearc','hand')}${imageCard('Our Tanneries','factory')}</div>
      <footer>From raw hide<br>to fine leather.${action('Our Leathers')}</footer>
    </main>
    <div class="shade"></div><div class="stamp">pa</div>
    ${toggle('Menu<i><b class="dots"><span></span><span></span></b></i>', '<span>Close</span><i>'+cross+'</i>', 'round-toggle')}
    <nav id="drawer">
      <div class="primary">
        ${group('Leathers|Company|Sustainability|Highlights')}
        <div class="subline">${group('Education|Resources','minor')}${action('Locations')}${socials()}</div>
        ${imageCard('Contact','contact')}
      </div>
      <div class="secondary" id="collections" inert>
        <button class="back" aria-label="Back to menu">${cross}</button>
        ${imageCard('Leathers','leathers')}
        <div class="collections">${action('Collections')}${group('Spring-Summer 27 Collection|Fall-Winter 26 Collection','minor')}</div>
        ${imageCard('Emboss & Perforation','shoes')}
      </div>
    </nav>`,

  'bouncy-bar': () => `
    <main>
      <small>Your home companion<br>Meet the prototype</small><h1>Say hello to Pip</h1>
      <div class="film">${photo('robot')}<video data-media="memo" muted loop playsinline></video></div>
      ${action('Apply to the beta','Join the Founding Family <span>Apply to the beta →</span>','apply')}
    </main>
    <div class="shade"></div>
    <div class="bar">
      <header><i class="flower"></i><strong>SUNLOOP</strong>${toggle(burger, null, 'bars-toggle')}</header>
      <nav id="drawer">
        ${group('Technology|Company|Careers|Journal|Beta')}
        ${action('Our story',photo('team')+photo('story')+'<span>◉ &nbsp;Our story</span>','story')}
        <footer>Our robotics studio <span>Prototype studio</span>${action('Beta Application')}</footer>
      </nav>
    </div>`,

  'layered-drawer': () => `
    <main>${wall('wing','A new angle<br>on flight')}
      <p>Aircraft design<br>Cabin comfort<br>Electric propulsion</p>
      ${action('Explore')}
    </main>
    <div class="shade"></div>
    <header>${toggle(burger,'<i></i>Close')}<strong>${icon(Bird,20)}<span>Aven</span></strong>${action('Investors','Investors '+icon(ArrowUpRight,8))}</header>
    <nav id="drawer">
      <div class="bands"><i></i><i></i><i></i><i></i><i></i></div>
      ${group('Experience|Technology|Company|News|Careers')}
      ${group('Fly with us|Aven Shop|YouTube|Instagram|LinkedIn|X','connect')}
      ${group('Privacy Policy|Terms of Use|Impact Reporting|Health Plan Transparency|Safety Policy','legal')}
    </nav>`,

  'side-push': () => `
    <main>${wall('coast','From water<br>to workshop.')}<i></i>${action('Explore Origin',null,'chip')}</main>
    <header>RIVERLOOM${toggle('Menu'+sight, 'Close'+sight)}</header>
    <nav id="drawer">
      ${group('Origin|Team|Partners|Contact|Careers')}
      ${group('Instagram|LinkedIn','minor')}
      ${action('Riverloom Leathers',null,'chip')}
      <footer>©2025 RIVERLOOM <span>MIAMI, FL</span></footer>
    </nav>`,

  'bottom-bar': () => `
    <main>
      <h1>Dive into detailed analytics to precisely measure your growth, and customize your workspace with exclusive themes that match your flow.</h1>
      <div class="tiles">${action('Themes','Themes<small>Your focus tool should be an extension of you.</small>')}<div>Open Workspace</div>${action('Predefined Modes','Predefined Modes<small>Switch between tailored flows in one tap.</small>')}</div>
    </main>
    <div class="shade"></div>
    <div class="dock">
      <div class="compact" data-rest>${action('Home','<i class="flow"></i>')}${action('Download')}</div>
      <nav id="drawer"><i class="flow"></i>${group('Home|Features|Referral|Pricing')}
        <div class="meta">${group('Support|Terms of Use|Privacy Policy','minor')}${group('LinkedIn|Instagram','minor')}</div>${action('Download')}
      </nav>
    </div>${toggle(burger,cross)}`,

  'serif-drawer': () => `
    <main><div class="scenery">${photo('hill')}</div>
      <header><strong>${icon(Landmark,16)}CASA DI NEROLI</strong><div>${action('Support',icon(Headset))}${action('Favorites',icon(Heart))}${action('Bag',icon(ShoppingBag))}</div></header>
      <h1>Welcome</h1><p>Find a piece for a special occasion<br>or explore the new collection.</p>
      <form><button type="button" data-action="Add" aria-label="Add">${icon(Plus)}</button><input aria-label="Ask a question" placeholder="What should I wear for an aperitif?"><button aria-label="Send">${icon(ArrowUp)}</button></form>
      <footer>©2026 CASA DI NEROLI S.p.A.<span>ITALIA</span></footer>
    </main>
    <div class="shade"></div>${toggle(triple+'Menu',icon(X,10))}
    <nav id="drawer">
      ${group('Women|Men|Eyewear|Kids|Lifestyle|Fragrances|Gifts')}
      <div class="support">${action('Tutorial')}${action('Contact us','Contact us '+icon(ExternalLink,7))}
        ${action('Back to the classic Online Boutique','Back to the classic Online Boutique '+icon(ExternalLink,7))}
        <footer>${action('Privacy Policy')}${action('Terms and Conditions')}${action('Cookie Policy')}</footer>
      </div>
    </nav>`,

  'diagonal-slide': () => `
    <main>${wall('venice','Digital<br>Design<br>Atelier')}${icon(Orbit,21)}</main>
    ${toggle('Menu'+triple,'Close'+cross)}
    <nav id="drawer">
      <strong>via <em>forma</em></strong>
      <div class="reel">${photo('work')}${photo('studio')}${photo('award')}</div>
      ${group('Work|Studio|News|Contact')}
      ${group('Behance|Dribbble|LinkedIn|Instagram','minor')}
      <footer>${action('Play Reel')}${action('Our Story')}${action('Now Hiring!')}</footer>
    </nav>`,

  'expanding-pill': () => `
    <main>
      <header><strong>F</strong>${action('Account',icon(UserRound,9))}${action('Get started')}</header>
      <div class="catalog">
        <div class="orbit">${Array.from({length:8},(_,i)=>`<div style="--i:${i}">${photo('look'+i)}</div>`).join('')}</div>
        <button class="upload" aria-label="Choose a local image">${icon(Paperclip,12)}<span>Upload or drop your assets</span></button><input type="file" hidden accept="image/*">
      </div>
      ${group('UGC|Lifestyle shots|Ads|Stories|Street style|PDPs','styles')}
      <aside>W. <b>Site of the Day</b></aside>
      <h1>Your catalog,<br><span>instantly re-shot.</span></h1>
      <footer>©2026 ${action('Scroll down')}</footer>
    </main>
    <header class="capsule">${toggle(burger+'<span class="label"><span>Menu</span><span>Close</span></span>', null, 'bars-toggle')}<button class="theme" aria-label="Toggle theme" aria-pressed="false">${icon(Moon,9)}${icon(Sun,9)}</button>${action('Progress','0%')}</header>
    <nav id="drawer"><small>Main</small>${group("PDP's|Products|Videos|Our features")}
      <small>Other</small>${group('Privacy Policy|Terms of Service|Cookie Policy','minor')}
      <footer><small>Social media</small>${action('Instagram')}</footer>
    </nav>`,

  'page-drop': () => `
    <main>
      <header>${action('About')}<strong>+RIDGEVIEW</strong>${action('Contact')}</header>
      <div class="marquee"><h1>Elevating Life. Elevating Life. </h1>${photo('balcony')}</div>
      <p>Explore homes on the coast,<br>in the forest and in the city.</p>
      ${action('Browse homes',null,'price')}
      <footer>Ridgeview 2026</footer>
    </main>
    ${toggle('<b>Our Selection<i class="squares"></i></b><i>'+burger+'</i>','<span class="sr">Return</span>')}
    <nav id="drawer">${[
      ['By The Sea','Coastal, Marina &<br>Seafront properties','sea'],
      ['Evergreen','Golf Resorts, parks &<br>Forest Oasis','green'],
      ['Urban Living','City center & Old city<br>vibes and lifestyle','city'],
      ['Rare Gems','One of a kind & Unique<br>concept Properties','gems'],
    ].map(([title,text,key],i)=>`<button data-action="${title}" style="--i:${i}"><b>+R</b><span data-copy>${title}</span><small>${text}</small>${photo(key)}</button>`).join('')}</nav>`,

  'push-down-drawer': () => `
    <main>${wall('mine','Engineering for<br>underground mining')}
      <small>FIELD NOTES<br>THE TUNNEL PROJECT</small>
      <div class="teasers">${imageCard('Our Services','services')}${imageCard('Technology','tech')}</div>
    </main>
    <header><strong>◩ OREWAY</strong>${toggle('Menu<i>'+burger+'</i>', null, 'round-toggle bars-toggle')}</header>
    <nav id="drawer">
      ${group('Our Services|Technology|Safety')}
      ${group('About us|Blog|Contact')}
      <div class="join">${group('Join the Team')}<div class="langs"><button aria-pressed="true">En</button> <button aria-pressed="false">Es</button></div>${socials(true)}</div>
    </nav>`,
};
