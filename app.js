/* Du_duu Foods — customer website with basket ordering.
   Orders go to the kitchen on WhatsApp (0813 909 8989), basket pre-filled.
   No online payment or accounts: pay on collection or delivery. */
(function () {
'use strict';
var WA_NUM = '2348139098989';
var MENU = [
  ['be','Bread, eggs, sausages and cheese','Best seller',3000],
  ['pa','Stir-fry pasta + chicken','Best seller',3500],
  ['no','Stir-fry noodles + chicken','Best seller',4000],
  ['rc','Native rice + chicken','Best seller',3800],
  ['pc','Spicy penne pasta + chicken','Best seller',4500],
  ['sc','Chicken shawarma','Shawarma',3000],
  ['sb','Beef shawarma','Shawarma',2800],
  ['sx','Chicken and beef shawarma','Shawarma',3500],
  ['rn','Native rice','Signature meals',3800],
  ['pn','Spicy penne pasta','Signature meals',4500],
  ['nf','Nigerian fried rice','Signature meals',3800],
  ['fw','French fries + wings','Fries + wings combo',4000],
  ['yw','Yam fries + wings','Fries + wings combo',4000],
  ['pw','Potato wedges + wings','Fries + wings combo',4000]
];
var M = {}; MENU.forEach(function (r) { M[r[0]] = { id: r[0], n: r[1], c: r[2], p: r[3] }; });
/* Owner edits from /admin (same device/browser): price + sold-out overrides. */
try {
  var ov = JSON.parse(localStorage.getItem('duduu-menu-overrides') || '{}');
  Object.keys(ov).forEach(function (id) {
    if (M[id]) { if (ov[id].p > 0) M[id].p = ov[id].p; M[id].off = !!ov[id].off; }
  });
} catch (e) {}
var GROUPS = [['Best seller','Best sellers'],['Shawarma','Shawarma'],['Signature meals','Signature meals'],['Fries + wings combo','Fries + wings']];
var STANDS = {
  s1: { n: 'Asherifa Estate', addr: 'Opposite Dynamic Christian Assembly, Asherifa Estate, Ile-Ife' },
  s2: { n: 'OAU Students Union', addr: 'Students Union Building, Obafemi Awolowo University, Ile-Ife' }
};
var CARDS = [
  { pic: 'pasta', h: 'Stir-fry noodles + chicken', p: 'The one people come back for. Saucy, peppery, loaded.', pr: 4000, ids: ['no'] },
  { pic: 'rice', h: 'Smokey jollof & native rice', p: 'Village-style native rice + chicken, and party jollof by the tray.', pr: 3800, ids: ['rc','rn'] },
  { pic: 'wings', h: 'Fries + wings combo', p: 'French fries, yam fries or potato wedges — always with wings.', pr: 4000, ids: ['fw','yw','pw'] }
];
var S = { cat: 'Best seller', bk: {}, stand: 's1', how: 'pickup', when: 'soon',
          name: '', phone: '', addr: '', sheet: null, bulk: null };
try {
  var saved = JSON.parse(localStorage.getItem('duduu-basket') || 'null');
  if (saved && saved.bk) { S.bk = saved.bk; S.stand = saved.stand || 's1'; }
} catch (e) {}
function save() { try { localStorage.setItem('duduu-basket', JSON.stringify({ bk: S.bk, stand: S.stand })); } catch (e) {} }
function N(v) { return '₦' + Math.round(v).toLocaleString('en-US'); }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
function cnt(o) { var c = 0; for (var k in o) c += o[k]; return c; }
function tot(o) { var t = 0; for (var k in o) t += o[k] * M[k].p; return t; }
function lines(o) { var a = []; MENU.forEach(function (r) { if (o[r[0]]) a.push([r[0], o[r[0]]]); }); return a; }
function wa(text) { return 'https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(text); }
var WA_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3c-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 1.8.8 2.5.8 3.4.7.6-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.4-.3z"/></svg>';
var BAG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/></svg>';
var tt;
function toast(t) {
  var e = document.getElementById('toast'); if (!e) return;
  e.textContent = t; e.classList.add('show');
  clearTimeout(tt); tt = setTimeout(function () { e.classList.remove('show'); }, 2600);
}
var PIC = { pa: 'pasta', no: 'pasta', pc: 'pasta', pn: 'pasta', rc: 'rice', rn: 'rice',
  nf: 'friedrice', sc: 'shawarma', sb: 'shawarma', sx: 'shawarma',
  fw: 'wings', yw: 'wings', pw: 'wings' };
function rows() {
  return '<div class="w-grid">' + MENU.filter(function (r) { return r[2] === S.cat && !M[r[0]].off; }).map(function (r) {
    var i = M[r[0]], q = S.bk[i.id] || 0, k = PIC[i.id];
    var pic = k ? '<span class="pic" style="background-image:url(/assets/' + k + '.svg)" role="img" aria-label=""></span>'
      : '<span class="pic nopic" role="img" aria-label="Photo to come"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 3c-2 0-3 3-3 6s1 4 3 4v8"/></svg></span>';
    return '<button class="w-tile' + (q ? ' in' : '') + '" data-a="badd" data-id="' + i.id +
      '" aria-label="Add ' + esc(i.n) + ', ' + N(i.p) + ', to your basket">' + pic +
      '<span class="tx"><b>' + esc(i.n) + '</b><span class="money">' + N(i.p) + '</span></span>' +
      (q ? '<span class="q">' + q + '</span>' : '') + '</button>';
  }).join('') + '</div>';
}
function bkLines() {
  return lines(S.bk).map(function (l) {
    var i = M[l[0]];
    return '<div class="lrow"><span class="nm">' + i.n + '<span class="sub">' + N(i.p) + ' each</span></span>' +
      '<div class="step"><button data-a="bq" data-id="' + i.id + '" data-v="-1" aria-label="One less ' + esc(i.n) + '">−</button>' +
      '<span>' + l[1] + '</span>' +
      '<button data-a="bq" data-id="' + i.id + '" data-v="1" aria-label="One more ' + esc(i.n) + '">+</button></div></div>';
  }).join('');
}
function orderText() {
  var ls = lines(S.bk).map(function (l) {
    var i = M[l[0]];
    return '• ' + l[1] + ' × ' + i.n + ' — ' + N(i.p * l[1]);
  });
  var t = 'Hello Du_duu Foods, I want to place an order:\n\n' + ls.join('\n') +
    '\n\nTotal: ' + N(tot(S.bk));
  if (S.how === 'delivery') {
    t += '\nDelivery to: ' + (S.addr || '(address to confirm)') +
      '\nPlease confirm the delivery fee and time.';
  } else {
    t += '\nPickup: ' + STANDS[S.stand].n + ' (' + STANDS[S.stand].addr + ')' +
      '\nWhen: ' + (S.when === 'soon' ? 'as soon as possible' : 'later today — I will confirm the time');
  }
  if (S.name) t += '\nName: ' + S.name;
  if (S.phone) t += '\nPhone: ' + S.phone;
  t += '\nI will pay on ' + (S.how === 'delivery' ? 'delivery' : 'collection') + '. Thank you!';
  return t;
}
function bkSheet() {
  if (!cnt(S.bk)) return '<h3>Your basket</h3><p style="color:var(--mut);padding:8px 0 4px">Your basket is empty. Tap + next to any dish on the menu.</p>';
  var h = '<h3>Your basket</h3>' + bkLines() +
    '<div class="tot"><span>Total</span><b>' + N(tot(S.bk)) + '</b></div>' +
    '<p class="sh-l">How do you want it?</p><div class="chs">' +
    '<button class="' + (S.how === 'pickup' ? 'on' : '') + '" data-a="how" data-k="pickup">Pickup</button>' +
    '<button class="' + (S.how === 'delivery' ? 'on' : '') + '" data-a="how" data-k="delivery">Delivery</button></div>';
  if (S.how === 'pickup') {
    h += '<p class="sh-l">Pick up at</p><div class="chs">' + ['s1','s2'].map(function (k) {
      return '<button class="' + (S.stand === k ? 'on' : '') + '" data-a="pick" data-k="' + k + '">' + STANDS[k].n + '</button>';
    }).join('') + '</div><p class="sh-l">When</p><div class="chs">' +
      '<button class="' + (S.when === 'soon' ? 'on' : '') + '" data-a="when" data-k="soon">As soon as possible</button>' +
      '<button class="' + (S.when === 'later' ? 'on' : '') + '" data-a="when" data-k="later">Later today</button></div>';
  } else {
    h += '<label class="fld"><span>Delivery address (Ile-Ife and environs)</span>' +
      '<textarea id="f_addr" placeholder="Street, area, landmark">' + esc(S.addr) + '</textarea></label>' +
      '<p style="font-size:13.5px;color:var(--mut)">Delivery terms and fee apply — Du_duu confirms them with you on WhatsApp before cooking.</p>';
  }
  h += '<label class="fld"><span>Your name</span><input id="f_name" value="' + esc(S.name) + '" autocomplete="name" placeholder="Who is collecting?"></label>' +
    '<label class="fld"><span>Phone number</span><input id="f_phone" value="' + esc(S.phone) + '" inputmode="tel" autocomplete="tel" placeholder="So the stand can reach you"></label>' +
    '<p style="font-size:13.5px;color:var(--mut);margin:4px 0 14px">Both stands open Monday to Saturday. No online payment — pay when you collect or on delivery: cash, card or transfer. Your order opens in WhatsApp, ready to send.</p>' +
    '<a class="w-cta" style="display:flex;justify-content:center;text-decoration:none" href="' + wa(orderText()) + '" target="_blank" rel="noopener" data-a="sendorder">Send order on WhatsApp · ' + N(tot(S.bk)) + '</a>';
  return h;
}
var BULKD = ['rc','nf','pa','sc'];
function bulkText() {
  var b = S.bulk, i = M[b.dish];
  var how = b.how === 'del' ? 'Delivery (please confirm terms)' : 'Collect at ' + STANDS[b.how].n;
  var t = 'Hello Du_duu Foods, I want to ' + (b.kind === 'cater' ? 'book catering' : 'ask about a bulk order') + '.\n\n' +
    'For: ' + b.for + '\nMain dish: ' + i.n + '\nPacks: ' + b.packs +
    '\nDate: ' + (b.date || 'to confirm') + '\n' + how;
  if (b.kind === 'cater' && b.ex.length) t += '\nExtras: ' + b.ex.join(', ');
  t += '\nFood estimate at menu price: ' + N(b.packs * i.p) + '. Please confirm the final price. Thank you!';
  return t;
}
function bulkSheet() {
  var b = S.bulk, i = M[b.dish], est = b.packs * i.p;
  return '<h3>' + (b.kind === 'cater' ? 'Book catering' : 'Ask about a bulk order') + '</h3>' +
    '<p style="color:var(--mut);font-size:14px">Tell Du_duu what you need. They confirm the price and date with you on WhatsApp.</p>' +
    '<p class="sh-l">What it’s for</p><div class="chs">' +
    ['Event','Class','Office','Induction or convocation'].map(function (t) {
      return '<button class="' + (b.for === t ? 'on' : '') + '" data-a="bfor" data-k="' + t + '">' + t + '</button>';
    }).join('') + '</div><p class="sh-l">Main dish</p><div class="chs">' +
    BULKD.map(function (id) {
      return '<button class="' + (b.dish === id ? 'on' : '') + '" data-a="bdish" data-k="' + id + '">' + M[id].n + '</button>';
    }).join('') + '</div>' +
    '<div class="lrow" style="border:0"><span class="nm">How many packs</span><div class="step">' +
    '<button data-a="bpk" data-v="-10" aria-label="Ten fewer packs">−</button><span style="min-width:40px">' + b.packs + '</span>' +
    '<button data-a="bpk" data-v="10" aria-label="Ten more packs">+</button></div></div>' +
    '<label class="fld"><span>Date</span><input id="b_dt" value="' + esc(b.date) + '" placeholder="e.g. Saturday 10 January" autocomplete="off"></label>' +
    '<p class="sh-l">Collect or deliver</p><div class="chs">' +
    [['s1','Collect at Asherifa Estate'],['s2','Collect at OAU Students Union'],['del','Deliver (delivery terms apply)']].map(function (t) {
      return '<button class="' + (b.how === t[0] ? 'on' : '') + '" data-a="bhow" data-k="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div>' +
    (b.kind === 'cater' ? '<p class="sh-l">Extras</p><div class="chs">' +
      ['Venue setup','Live cooking','Souvenirs','Event coordination'].map(function (t) {
        return '<button class="' + (b.ex.indexOf(t) >= 0 ? 'on' : '') + '" data-a="bex" data-k="' + t + '">' + t + '</button>';
      }).join('') + '</div>' : '') +
    '<div class="sumbox">Food estimate: <b>' + b.packs + ' × ' + N(i.p) + ' = ' + N(est) + '</b>. Menu price before any bulk discount; Du_duu confirms the final price.</div>' +
    '<a class="w-cta" style="display:flex;justify-content:center;text-decoration:none" href="' + wa(bulkText()) + '" target="_blank" rel="noopener">Send request on WhatsApp</a>';
}
function cardSheet(k) {
  var c = CARDS[k];
  return '<h3>' + c.h + '</h3><p style="color:var(--mut);font-size:14px;margin-bottom:6px">Pick the dish to add.</p>' +
    c.ids.filter(function (id) { return !M[id].off; }).map(function (id) {
      var i = M[id], q = S.bk[id] || 0;
      return '<div class="lrow"><span class="nm">' + i.n + '<span class="sub">' + i.c + '</span></span>' +
        '<span class="w-pr" style="color:var(--wn)">' + N(i.p) + '</span>' +
        '<button class="add' + (q ? ' has' : '') + '" data-a="badd" data-id="' + id + '" aria-label="Add ' + esc(i.n) + '">' + (q || '+') + '</button></div>';
    }).join('') +
    '<button class="btnW" style="width:100%;margin-top:14px" data-a="' + (cnt(S.bk) ? 'bsheet' : 'shut') + '">' +
    (cnt(S.bk) ? 'View basket · ' + N(tot(S.bk)) : 'Close') + '</button>';
}
function sheet(b) {
  return '<div class="sheetbg show" data-a="shut"></div>' +
    '<div class="sheet show" role="dialog" aria-modal="true">' +
    '<button class="close" data-a="shut" aria-label="Close">✕</button>' + b + '</div>';
}
function page() {
  var c = cnt(S.bk);
  var hdr = '<header class="w-hdr"><a class="logo" href="#top" aria-label="Du_duu Foods home"><img src="/assets/logo.svg" alt="Du_duu Foods"></a><span class="sp"></span>' +
    '<nav class="w-nav" aria-label="Main"><button data-a="go" data-k="best">Best sellers</button><button data-a="go" data-k="menu">Menu</button><button data-a="go" data-k="cater">Catering</button><button data-a="go" data-k="find">Find us</button></nav>' +
    '<button class="w-ic" data-a="bsheet" aria-label="Your basket, ' + c + ' items">' + BAG + (c ? '<b>' + c + '</b>' : '') + '</button>' +
    '<button class="w-cta" data-a="go" data-k="menu">Order now</button></header>';
  var hero = '<section class="w-hero"><div class="w-glow"></div><div>' +
    '<p class="w-eye rise">Ile-Ife · Asherifa Estate · OAU Students Union</p>' +
    '<h1 class="w-h1 rise d1">Buy.<span class="it">Eat.</span>Repeat.</h1>' +
    '<p class="w-lead rise d2">Asun, shawarma, pasta, smokey jollof and fries + wings — freshly made, best for your budget, and delivered across Ile-Ife and its environs.</p>' +
    '<div class="w-btns rise d2"><button class="w-cta" data-a="go" data-k="menu">Order now</button>' +
    '<a class="w-out" href="' + wa('Hello Du_duu Foods, I want to place an order.') + '" target="_blank" rel="noopener">Order on WhatsApp</a></div>' +
    '<ul class="w-facts rise d2"><li><strong>Mon–Sat</strong>Takeout & delivery</li><li><strong>From ₦2,800</strong>Beef shawarma</li><li><strong>Since 2023</strong>CAC registered</li></ul></div>' +
    '<div class="w-art rise d1"><svg class="w-ring" viewBox="0 0 130 130" aria-hidden="true"><defs><path id="rp" d="M65,65 m-48,0 a48,48 0 1,1 96,0 a48,48 0 1,1 -96,0"/></defs><text><textPath href="#rp">BUY · EAT · REPEAT ·</textPath></text></svg>' +
    '<div class="w-arch" style="background-image:url(/assets/hero.svg)" role="img" aria-label="Du_duu chicken shawarma with yam fries and pepper sauce"></div>' +
    '<div class="w-bdg r"><i></i>We are open<strong>Mon–Saturday</strong></div>' +
    '<div class="w-bdg l">Shawarma<strong>from ₦2,800</strong></div></div></section>';
  var t = 'Asun ✦ Shawarma ✦ Smokey jollof ✦ Village rice ✦ Pasta ✦ Fries + wings ✦ ';
  var band = '<div class="w-band" aria-hidden="true"><div>' + t + t + t + t + '</div></div>';
  var best = '<section class="w-sec" id="w-best"><p class="w-eye rv">Du_duu best sellers</p>' +
    '<h2 class="w-h2 rv">Hungry? <span class="it">Keep calm,</span><span class="bl">we are cooking.</span></h2><div class="w-cards">' +
    CARDS.map(function (cd, k) {
      var q = 0; cd.ids.forEach(function (id) { q += S.bk[id] || 0; });
      return '<article class="w-card rv"><div class="pic" style="background-image:url(/assets/' + cd.pic + '.svg)" role="img" aria-label="' + esc(cd.h) + '"></div>' +
        '<div class="bd"><h3>' + cd.h + '</h3><p>' + cd.p + '</p><div class="row"><span class="w-pr">' + N(cd.pr) + '</span>' +
        '<button class="w-add' + (q ? ' has' : '') + '" data-a="card" data-k="' + k + '">' + (q ? q + ' in basket' : 'Add to basket +') + '</button></div></div></article>';
    }).join('') + '</div></section>';
  var menu = '<section class="w-menu wnb rv" id="w-menu"><div class="top"><div><p class="eye">The menu</p>' +
    '<h2 class="w-h2 h2">Simple prices.<span class="it bl">No long talk.</span></h2></div>' +
    '<p>Tap + to add a dish to your basket, then send your order on WhatsApp for pickup or delivery. Delivery terms apply within Ile-Ife and its environs.</p></div>' +
    '<div class="w-tabs" role="tablist" aria-label="Menu categories">' +
    GROUPS.map(function (g) {
      return '<button class="w-tab' + (S.cat === g[0] ? ' on' : '') + '" role="tab" aria-selected="' + (S.cat === g[0]) + '" data-a="cat" data-c="' + g[0] + '">' + g[1] + '</button>';
    }).join('') + '</div><div role="tabpanel">' + rows() + '</div></section>';
  var bulk = '<section class="w-sec"><div class="w-split">' +
    '<div class="pic rv" style="background-image:url(/assets/bulk.svg)" role="img" aria-label="Rows of freshly packed Du_duu rice meals with coleslaw"></div>' +
    '<div class="rv"><p class="w-eye">Freshly made, every day</p><h2 class="w-h2">One plate or<span class="it bl">fifty packs.</span></h2>' +
    '<p class="tx">From a single shawarma run to bulk packs for your class, office or event — everything is cooked fresh and packed hot. Thanks for your patronage; Du_duu Foods is at your service.</p>' +
    '<ul class="w-checks"><li><i></i>Bulk & tray orders for events</li><li><i></i>Takeout and delivery, Monday–Saturday</li><li><i></i>Best for your budget, every time</li></ul>' +
    '<button class="w-cta" data-a="bulk" data-k="bulk">Ask about bulk orders</button></div></div></section>';
  var asun = '<section class="w-asun rv"><div class="bowl" style="background-image:url(/assets/asun.svg)" role="img" aria-label="Bowl of Du_duu asun"></div>' +
    '<div><h2 class="w-h2 h2">We deliver<span class="bl"><span class="pe">ASUN</span> as possible.</span></h2>' +
    '<p>Call or WhatsApp <b>0813 909 8989</b> — delivery terms apply in Ile-Ife and its environs.</p></div>' +
    '<a class="w-wbtn" href="' + wa('Hello Du_duu Foods, please deliver asun as possible.') + '" target="_blank" rel="noopener">Order delivery</a></section>';
  var cater = '<section class="w-sec" id="w-cater"><div class="w-split"><div class="rv">' +
    '<p class="w-eye">Induction & convocation</p><h2 class="w-h2">You celebrate.<span class="it bl">We handle the rest.</span></h2>' +
    '<p class="tx">Planning an induction or convocation party? You don’t have to plan it alone.</p>' +
    '<ul class="w-checks"><li><i></i>Venue setup — canopy, chairs rental & location</li><li><i></i>Live cooking & bulk orders</li><li><i></i>Souvenir sourcing & customisation</li><li><i></i>Event coordination</li></ul>' +
    '<div class="w-btns" style="margin-top:0"><button class="w-cta" data-a="bulk" data-k="cater">Book catering</button>' +
    '<a class="w-out" href="tel:+2348104201571">Call 0810 420 1571</a></div></div>' +
    '<div class="pic rv" style="background-image:url(/assets/friedrice.svg)" role="img" aria-label="Tray of Nigerian fried rice with peppered turkey"></div></div></section>';
  var find = '<section class="w-sec" id="w-find" style="padding-top:20px"><p class="w-eye rv">Find us</p>' +
    '<h2 class="w-h2 rv">Two spots,<span class="it bl">one taste.</span></h2><div class="w-find">' +
    [['s1','Asherifa Estate','Opposite Dynamic Christian Assembly,<br>Asherifa Estate, Ile-Ife'],
     ['s2','OAU Students Union','Students Union Building,<br>Obafemi Awolowo University, Ile-Ife']].map(function (f) {
      return '<article class="w-fc rv"><h3>' + f[1] + '</h3><p>' + f[2] + '</p>' +
        '<p class="tg">Takeout & delivery · Monday–Saturday</p>' +
        '<button class="pk' + (S.stand === f[0] ? ' on' : '') + '" data-a="pick" data-k="' + f[0] + '">' +
        (S.stand === f[0] ? '✓ Your pickup point' : 'Pick up here') + '</button></article>';
    }).join('') +
    '<article class="w-fc rv"><h3>Talk to us</h3><p><a class="lk" href="tel:+2348139098989">0813 909 8989</a>' +
    '<a class="lk" href="mailto:duduyemitomisin@gmail.com">duduyemitomisin@gmail.com</a></p>' +
    '<p class="tg">Call / WhatsApp to order</p></article></div></section>';
  var foot = '<footer class="w-foot"><img src="/assets/logo.svg" alt="Du_duu Foods">' +
    '<p class="sl">BUY · EAT · REPEAT</p>' +
    '<p>Foods by Du_Duu · CAC Reg. No. 7134329 · Ile-Ife, Osun State · © ' + new Date().getFullYear() + '</p></footer>';
  var html = '<div class="w" id="top">' + hdr + hero + band + best + menu + bulk + asun + cater + find + foot + '</div>';
  var ov = '<div class="w-bar">' + (c
    ? '<button class="bk" data-a="bsheet"><span class="ct">' + c + '</span><span class="t">View basket</span><span class="money">' + N(tot(S.bk)) + '</span></button>' +
      '<a class="wa sm" href="' + wa('Hello Du_duu Foods, I want to place an order.') + '" target="_blank" rel="noopener" aria-label="Order on WhatsApp">' + WA_ICON + '</a>'
    : '<a class="wa" href="' + wa('Hello Du_duu Foods, I want to place an order.') + '" target="_blank" rel="noopener">Order on WhatsApp · 0813 909 8989</a>') + '</div>';
  if (S.sheet === 'bk') ov += sheet(bkSheet());
  if (S.sheet === 'bulk') ov += sheet(bulkSheet());
  if (S.sheet && S.sheet.indexOf('card') === 0) ov += sheet(cardSheet(+S.sheet.slice(4)));
  return html + ov + '<div class="toast" id="toast" role="status"></div>';
}
function reveal() {
  var els = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.1 });
  els.forEach(function (e) { if (!e.classList.contains('in')) io.observe(e); });
}
function draw(keepScroll) {
  var y = window.scrollY;
  document.getElementById('app').innerHTML = page();
  if (keepScroll) window.scrollTo(0, y);
  document.body.style.overflow = S.sheet ? 'hidden' : '';
  reveal(); save();
}
function readForm() {
  var n = document.getElementById('f_name'), p = document.getElementById('f_phone'),
      a = document.getElementById('f_addr'), d = document.getElementById('b_dt');
  if (n) S.name = n.value.trim();
  if (p) S.phone = p.value.trim();
  if (a) S.addr = a.value.trim();
  if (d && S.bulk) S.bulk.date = d.value.trim();
}
document.addEventListener('input', function (e) {
  if (['f_name','f_phone','f_addr','b_dt'].indexOf(e.target.id) >= 0) {
    readForm();
    var link = document.querySelector('.sheet a.w-cta');
    if (link) link.href = wa(S.sheet === 'bulk' ? bulkText() : orderText());
  }
});
document.addEventListener('click', function (ev) {
  var b = ev.target.closest('[data-a]'); if (!b) return;
  var a = b.getAttribute('data-a'), id = b.getAttribute('data-id');
  if (a === 'cat') { S.cat = b.getAttribute('data-c'); draw(1); }
  else if (a === 'badd') { S.bk[id] = (S.bk[id] || 0) + 1; draw(1); if (!S.sheet) toast(M[id].n + ' is in your basket.'); }
  else if (a === 'bq') {
    S.bk[id] = (S.bk[id] || 0) + (+b.getAttribute('data-v'));
    if (S.bk[id] <= 0) delete S.bk[id];
    draw(1);
  }
  else if (a === 'bsheet') { S.sheet = 'bk'; draw(1); }
  else if (a === 'card') {
    var cd = CARDS[+b.getAttribute('data-k')];
    if (cd.ids.length === 1) { S.bk[cd.ids[0]] = (S.bk[cd.ids[0]] || 0) + 1; draw(1); toast(M[cd.ids[0]].n + ' is in your basket.'); }
    else { S.sheet = 'card' + b.getAttribute('data-k'); draw(1); }
  }
  else if (a === 'pick') { readForm(); S.stand = b.getAttribute('data-k'); S.how = 'pickup'; draw(1); if (!S.sheet) toast('Your pickup point is ' + STANDS[S.stand].n + '.'); }
  else if (a === 'how') { readForm(); S.how = b.getAttribute('data-k'); draw(1); }
  else if (a === 'when') { readForm(); S.when = b.getAttribute('data-k'); draw(1); }
  else if (a === 'shut') { readForm(); S.sheet = null; draw(1); }
  else if (a === 'sendorder') {
    readForm(); b.href = wa(orderText());
    try {
      var ords = JSON.parse(localStorage.getItem('duduu-orders') || '[]');
      ords.unshift({ id: Date.now(), ts: Date.now(), status: 'new', how: S.how,
        stand: STANDS[S.stand].n, addr: S.addr, name: S.name, phone: S.phone,
        items: lines(S.bk).map(function (l) { return { n: M[l[0]].n, q: l[1], p: M[l[0]].p }; }),
        total: tot(S.bk) });
      localStorage.setItem('duduu-orders', JSON.stringify(ords.slice(0, 200)));
    } catch (e) {}
  }
  else if (a === 'go') {
    var t = document.getElementById('w-' + b.getAttribute('data-k'));
    if (t) t.scrollIntoView({ behavior: 'smooth' });
  }
  else if (a === 'bulk') {
    S.bulk = { kind: b.getAttribute('data-k'),
      for: b.getAttribute('data-k') === 'cater' ? 'Induction or convocation' : 'Event',
      dish: 'rc', packs: 50, date: '', how: 's1', ex: [] };
    S.sheet = 'bulk'; draw(1);
  }
  else if (a === 'bfor') { readForm(); S.bulk.for = b.getAttribute('data-k'); draw(1); }
  else if (a === 'bdish') { readForm(); S.bulk.dish = b.getAttribute('data-k'); draw(1); }
  else if (a === 'bpk') { readForm(); S.bulk.packs = Math.max(10, S.bulk.packs + (+b.getAttribute('data-v'))); draw(1); }
  else if (a === 'bhow') { readForm(); S.bulk.how = b.getAttribute('data-k'); draw(1); }
  else if (a === 'bex') {
    readForm();
    var e = b.getAttribute('data-k'), ix = S.bulk.ex.indexOf(e);
    if (ix >= 0) S.bulk.ex.splice(ix, 1); else S.bulk.ex.push(e);
    draw(1);
  }
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && S.sheet) { readForm(); S.sheet = null; draw(1); }
});
draw();
})();
