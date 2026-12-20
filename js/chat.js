// AA EYEWEAR — help assistant. A simple question-and-answer helper (no server, no AI service).
// It matches keywords in English, French and Arabic (also Moroccan Darija written in Latin letters),
// and sends anything it cannot answer to WhatsApp.
//
// To change an answer: edit the texts in ANSWERS. To teach it a new question: add an entry to INTENTS.
(function () {
  'use strict';

  // ---- Facts used in the answers (keep in sync with js/app.js and the black bar at the top) ----
  var WHATSAPP_NUMBER = '212656405188';
  var WHATSAPP_DISPLAY = '+212 656 405 188';
  var INSTAGRAM = '@aa__lens';
  var PRICE = (typeof products !== 'undefined' && products.length) ? products[0].price : 80;
  var DELIVERY_OUTSIDE = 25;

  var ANSWERS = {
    greet: {
      en: 'Hello! Ask me about prices, delivery, payment or how to order.',
      fr: 'Bonjour ! Posez-moi vos questions sur les prix, la livraison, le paiement ou la commande.',
      ar: 'مرحبًا! اسألني عن الأسعار أو التوصيل أو الدفع أو طريقة الطلب.'
    },
    price: {
      en: 'Every frame is ' + PRICE + ' DH.',
      fr: 'Toutes les montures sont à ' + PRICE + ' DH.',
      ar: 'سعر كل نظارة ' + PRICE + ' درهمًا.'
    },
    delivery: {
      en: 'Delivery is free in Marrakech and ' + DELIVERY_OUTSIDE + ' DH everywhere else in Morocco, within 48 hours. Cash on delivery is available.',
      fr: 'La livraison est gratuite à Marrakech et à ' + DELIVERY_OUTSIDE + ' DH partout ailleurs au Maroc, sous 48 heures. Paiement à la livraison disponible.',
      ar: 'التوصيل مجاني داخل مراكش و' + DELIVERY_OUTSIDE + ' درهمًا في باقي مدن المغرب، خلال 48 ساعة. والدفع عند الاستلام متوفر.'
    },
    order: {
      en: 'Tap + on a frame to add it to your bag, choose your delivery (Marrakech or outside), then press "Order via WhatsApp". Your order is sent to us as a message.',
      fr: 'Appuyez sur + pour ajouter une monture au panier, choisissez la livraison (Marrakech ou hors Marrakech), puis appuyez sur « Order via WhatsApp ». Votre commande nous arrive par message.',
      ar: 'اضغط + على النظارة لإضافتها إلى الحقيبة، ثم اختر التوصيل (مراكش أو خارجها)، ثم اضغط "Order via WhatsApp". يصلنا طلبك كرسالة.'
    },
    payment: {
      en: 'You can pay cash on delivery or by bank payment. Ask us on WhatsApp for the bank details.',
      fr: 'Vous pouvez payer à la livraison ou par paiement bancaire. Demandez-nous les coordonnées bancaires sur WhatsApp.',
      ar: 'يمكنك الدفع عند الاستلام أو عبر البنك. اطلب منا المعلومات البنكية على واتساب.'
    },
    deliverytime: {
      en: 'Delivery takes 48 hours. It is free in Marrakech and ' + DELIVERY_OUTSIDE + ' DH elsewhere in Morocco.',
      fr: 'La livraison prend 48 heures. Elle est gratuite à Marrakech et à ' + DELIVERY_OUTSIDE + ' DH ailleurs au Maroc.',
      ar: 'مدة التوصيل 48 ساعة. وهو مجاني داخل مراكش و' + DELIVERY_OUTSIDE + ' درهمًا في باقي المغرب.'
    },
    returns: {
      en: 'Yes, you can return the product if you do not like it. Message us on WhatsApp and we will arrange it.',
      fr: 'Oui, vous pouvez retourner le produit s’il ne vous plaît pas. Écrivez-nous sur WhatsApp et nous nous en occupons.',
      ar: 'نعم، يمكنك إرجاع المنتج إذا لم يعجبك. راسلنا على واتساب وسنتكفل بالأمر.'
    },
    hours: {
      en: 'We reply 24 hours a day. Write to us on WhatsApp any time.',
      fr: 'Nous répondons 24h/24. Écrivez-nous sur WhatsApp à tout moment.',
      ar: 'نرد عليك 24 ساعة على 24. راسلنا على واتساب في أي وقت.'
    },
    prescription: {
      en: 'Sorry, we do not sell prescription (medical) glasses.',
      fr: 'Désolé, nous ne vendons pas de lunettes de vue (correctrices).',
      ar: 'عذرًا، لا نبيع النظارات الطبية.'
    },
    products: {
      en: 'We have frames for men and for women. Use the Men / Women buttons (or the menu) to see them, and Black / Clear / Metal to narrow the choice.',
      fr: 'Nous avons des montures pour hommes et pour femmes. Utilisez les boutons Men / Women (ou le menu), et Black / Clear / Metal pour affiner.',
      ar: 'عندنا نظارات للرجال وللنساء. استعمل زرّي Men / Women (أو القائمة) لمشاهدتها، وBlack / Clear / Metal لتضييق الاختيار.'
    },
    contact: {
      en: 'We are based in Marrakech. WhatsApp: ' + WHATSAPP_DISPLAY + ' · Instagram: ' + INSTAGRAM,
      fr: 'Nous sommes à Marrakech. WhatsApp : ' + WHATSAPP_DISPLAY + ' · Instagram : ' + INSTAGRAM,
      ar: 'نحن في مراكش. واتساب: ' + WHATSAPP_DISPLAY + ' · إنستغرام: ' + INSTAGRAM
    },
    thanks: {
      en: 'You are welcome!',
      fr: 'Avec plaisir !',
      ar: 'عفوًا، في خدمتك!'
    },
    ask: {
      en: 'I do not have that information here. Please ask us directly on WhatsApp and we will answer you.',
      fr: 'Je n’ai pas cette information ici. Posez la question directement sur WhatsApp et nous vous répondrons.',
      ar: 'ليست عندي هذه المعلومة هنا. اسألنا مباشرة على واتساب وسنجيبك.'
    },
    fallback: {
      en: 'I am not sure I understood. Pick a topic below, or ask us directly on WhatsApp.',
      fr: 'Je ne suis pas sûr d’avoir compris. Choisissez un sujet ci-dessous, ou écrivez-nous sur WhatsApp.',
      ar: 'لست متأكدًا أنني فهمت. اختر موضوعًا أدناه، أو اسألنا مباشرة على واتساب.'
    }
  };

  var WA_LABEL = { en: 'Ask on WhatsApp', fr: 'Écrire sur WhatsApp', ar: 'اسأل على واتساب' };
  var UI = {
    title: 'Ask AA EYEWEAR',
    open: 'Ask us',
    close: 'Close chat',
    placeholder: 'Type your question…',
    send: 'Send',
    note: 'Automated assistant'
  };
  var CHIPS = [
    { label: 'Prices', intent: 'price' },
    { label: 'Delivery', intent: 'delivery' },
    { label: 'How to order', intent: 'order' },
    { label: 'Payment', intent: 'payment' },
    { label: 'Returns', intent: 'returns' },
    { label: 'Contact', intent: 'contact' }
  ];

  // Keywords (already lower-case, no accents). The longest match wins.
  var INTENTS = [
    { id: 'ask', words: ['warranty', 'guarantee', 'stock', 'available', 'availability', 'size', 'garantie', 'disponible', 'taille', 'wach kayn', 'ضمان', 'مقاس', 'متوفر', 'متوفرة', 'موجود'] },
    { id: 'returns', bonus: 6, words: ['return', 'exchange', 'refund', 'retour', 'echange', 'rembours', 'استرجاع', 'ارجاع', 'ارجع', 'تبديل', 'تغيير'] },
    { id: 'prescription', bonus: 6, words: ['prescription', 'lens power', 'medical', 'optical', 'ordonnance', 'correction', 'de vue', 'correctrice', 'وصفة', 'طبية', 'طبيه', 'نظر'] },
    { id: 'hours', bonus: 4, words: ['opening', 'hours', 'open', 'available now', 'horaire', 'ouvert', 'ساعات', 'مواعيد', 'اوقات', 'وقت الرد', 'تردو', 'مفتوح', 'you reply', 'you respond', 'vous repondez', 'repondre', 'ترد'] },
    { id: 'deliverytime', bonus: 6, words: ['how long', 'delivery time', 'how fast', 'arrive', 'when will', 'delai', 'quand', 'combien de temps', 'mata', 'كم يوم', 'متى', 'مدة', 'مدة التوصيل', 'وقتاش', 'مدت'] },
    { id: 'price', bonus: 4, words: ['price', 'cost', 'how much', 'prix', 'combien', 'taman', 'chhal', 'bchhal', 'tarif', 'سعر', 'اسعار', 'ثمن', 'بكم', 'بشحال', 'شحال', 'كم ثمن', 'كم سعر'] },
    { id: 'delivery', bonus: 4, words: ['deliver', 'shipping', 'ship', 'livraison', 'livrer', 'expedition', 'tawsil', 'توصيل', 'التوصيل', 'شحن', 'وصل', 'ارسال', 'how much is delivery', 'how much is shipping', 'how much for delivery', 'delivery price', 'delivery cost', 'shipping cost', 'shipping price', 'delivery fee', 'frais de livraison', 'prix de livraison', 'prix livraison', 'combien la livraison', 'combien pour la livraison', 'سعر التوصيل', 'ثمن التوصيل', 'بكم التوصيل'] },
    { id: 'order', bonus: 4, words: ['how to order', 'order', 'buy', 'purchase', 'commande', 'commander', 'acheter', 'kifach nchri', 'طلب', 'اطلب', 'اطلبها', 'نطلب', 'شراء', 'اشتري', 'نشري', 'نشتري'] },
    { id: 'payment', bonus: 4, words: ['payment', 'pay', 'cash', 'card', 'paiement', 'payer', 'especes', 'carte', 'cod', 'دفع', 'الدفع', 'ادفع', 'كاش', 'بطاقة', 'استلام', 'نخلص', 'خلاص', 'virement', 'nkhles'] },
    { id: 'products', words: ['product', 'frame', 'glasses', 'sunglasses', 'collection', 'model', 'men', 'women', 'man', 'woman', 'lunettes', 'monture', 'homme', 'femme', 'نظارات', 'نظارة', 'رجال', 'نساء', 'موديل', 'موديلات', 'كوليكشن', 'رجالي', 'نسائي'] },
    { id: 'contact', words: ['where', 'address', 'location', 'shop', 'store', 'contact', 'whatsapp', 'phone', 'number', 'instagram', 'adresse', 'localisation', 'telephone', 'numero', 'fin kayn', 'فين', 'اين', 'عنوان', 'موقع', 'رقم', 'تواصل', 'واتساب', 'واتس', 'انستغرام', 'انستا', 'هاتف'] },
    { id: 'thanks', words: ['thank', 'thanks', 'merci', 'shukran', 'شكرا', 'شكراً', 'بارك الله', 'مشكور'] },
    { id: 'greet', words: ['hello', 'hi', 'hey', 'salam', 'salut', 'bonjour', 'bonsoir', 'cc', 'سلام', 'السلام', 'مرحبا', 'اهلا', 'أهلا', 'صباح', 'مساء'] }
  ];

  function normalize(text) {
    return String(text).toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0640]/g, '')   // accents and Arabic marks
      .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[^a-z0-9\u0600-\u06ff ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function detectLanguage(raw, norm) {
    if (/[\u0600-\u06ff]/.test(raw)) return 'ar';
    var french = /\b(bonjour|bonsoir|salut|merci|prix|combien|livraison|livrer|commande|commander|acheter|paiement|payer|lunettes|monture|homme|femme|adresse|ou|est|quel|quelle|quand|je|vous|votre|svp|taman|chhal|bchhal|kifach|fin|wach|mata|tawsil|shukran)\b/;
    return french.test(norm) ? 'fr' : 'en';
  }

  function matchIntent(norm) {
    var padded = ' ' + norm + ' ';
    var best = null, bestScore = 0;
    INTENTS.forEach(function (intent) {
      var score = 0;
      intent.words.forEach(function (w) {
        var word = normalize(w);
        if (!word) return;
        // short words must match as whole words; longer ones may match inside a word (plurals, prefixes)
        var hit = word.length <= 3 ? padded.indexOf(' ' + word + ' ') !== -1 : padded.indexOf(word) !== -1;
        if (hit) score = Math.max(score, word.length);
      });
      if (score) score += intent.bonus || 0;
      if (score > bestScore) { best = intent.id; bestScore = score; }
    });
    return best;
  }

  // ---- Interface ----
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  var root = document.getElementById('chat');
  if (!root) return;
  var openButton = document.getElementById('chat-open');
  var closeButton = root.querySelector('.chat-close');
  var log = root.querySelector('.chat-log');
  var form = root.querySelector('.chat-form');
  var input = root.querySelector('.chat-input');
  var started = false;

  function addMessage(who, text, link, lang) {
    var bubble = el('div', 'chat-msg chat-' + who);
    bubble.setAttribute('dir', 'auto');
    bubble.appendChild(el('span', '', text));
    if (link) {
      var a = el('a', 'chat-link', link.label);
      a.href = link.href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', link.label + ' (opens in a new tab)');
      bubble.appendChild(a);
    }
    log.appendChild(bubble);
    log.scrollTop = log.scrollHeight;
  }

  function whatsappLink(question, lang) {
    var message = 'Hello AA EYEWEAR' + (question ? ' — ' + question : '');
    return { label: WA_LABEL[lang], href: 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message) };
  }

  function reply(intentId, lang, question) {
    var answer = ANSWERS[intentId] || ANSWERS.fallback;
    var needsWhatsapp = ['ask', 'fallback', 'payment', 'contact', 'returns'].indexOf(intentId) !== -1;
    addMessage('bot', answer[lang], needsWhatsapp ? whatsappLink(intentId === 'ask' || intentId === 'fallback' ? question : '', lang) : null);
  }

  function ask(question) {
    var norm = normalize(question);
    if (!norm) return;
    var lang = detectLanguage(question, norm);
    addMessage('user', question);
    reply(matchIntent(norm) || 'fallback', lang, question);
  }

  function start() {
    if (started) return;
    started = true;
    addMessage('bot', ANSWERS.greet.en);
    var chips = root.querySelector('.chat-chips');
    CHIPS.forEach(function (chip) {
      var b = el('button', 'chat-chip', chip.label);
      b.type = 'button';
      b.addEventListener('click', function () {
        addMessage('user', chip.label);
        reply(chip.intent, 'en', chip.label);
      });
      chips.appendChild(b);
    });
  }

  function open() {
    root.hidden = false;
    openButton.setAttribute('aria-expanded', 'true');
    start();
    input.focus();
  }
  function close() {
    root.hidden = true;
    openButton.setAttribute('aria-expanded', 'false');
    openButton.focus();
  }

  openButton.addEventListener('click', function () { if (root.hidden) open(); else close(); });
  closeButton.addEventListener('click', close);
  root.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = input.value.trim();
    input.value = '';
    if (q) ask(q);
    input.focus();
  });
})();
