/* =========================================================================
   DOC.SUGO'S ORTHO CARE — QUICK HELP ASSISTANT
   A simple, rule-based FAQ helper (NOT a live agent, NOT AI diagnosis).
   It answers common logistics questions and always offers a fast path
   to a real human via WhatsApp or phone. Extend CHATBOT_QA below to add
   more answers — no coding knowledge needed beyond copying the pattern.
   ========================================================================= */

const CHATBOT_QA = [
  { keys: ["hour", "time", "open", "close", "timing"],
    answer: "We're open Monday–Saturday, 9:00 AM to 8:00 PM, and Sunday 10:00 AM to 2:00 PM." },
  { keys: ["book", "appointment", "slot", "schedule"],
    answer: "You can book instantly on our Contact page — pick a day and time, then send it via WhatsApp or email. Want me to take you there?", link: { text: "Go to Booking", href: "contact.html" } },
  { keys: ["location", "address", "where", "clinic", "reach", "direction"],
    answer: "We're located in Anna Nagar, Chennai. You'll find the map and exact directions on our Contact page." , link: { text: "View Map", href: "contact.html#book" } },
  { keys: ["cost", "price", "fee", "charge", "consultation fee"],
    answer: "Consultation fees vary by service — our team can share exact pricing over a quick call or WhatsApp message." },
  { keys: ["knee"], answer: "We treat knee pain, stiffness and injuries — from arthritis to sports injuries. Check our Knee & Joint Pain service for details.", link: { text: "Knee & Joint Care", href: "services.html" } },
  { keys: ["back", "spine"], answer: "We treat lower back pain, upper back pain and spine-related issues, usually without surgery. See our Back & Spine Care service.", link: { text: "Back & Spine Care", href: "services.html" } },
  { keys: ["sport", "sprain", "injury"], answer: "We handle sports injuries like sprains, strains and ligament tears, with a clear return-to-play plan.", link: { text: "Sports Injury Care", href: "services.html" } },
  { keys: ["knee replacement", "replace my knee", "artificial knee", "robotic"], answer: "We perform robotic and conventional knee replacement surgery, including revision surgery for previous implants.", link: { text: "Knee Replacement", href: "services.html" } },
  { keys: ["acl", "ligament", "torn ligament"], answer: "We offer ACL and ligament reconstruction for sports and twisting injuries, with a full return-to-activity rehab plan.", link: { text: "ACL Reconstruction", href: "services.html" } },
  { keys: ["child", "kid", "pediatric", "paediatric"], answer: "We treat fractures in children with extra care for growing bones and growth plates.", link: { text: "Pediatric Fractures", href: "services.html" } },
  { keys: ["osteoporosis", "bone density", "weak bones", "brittle bones"], answer: "We offer bone-density assessment and treatment to strengthen bones and reduce fracture risk.", link: { text: "Osteoporosis Care", href: "services.html" } },
  { keys: ["surgery", "operation", "post surgery", "after surgery"], answer: "We provide step-by-step physiotherapy to help you recover safely after any bone or joint surgery.", link: { text: "After Surgery Rehab", href: "services.html" } },
  { keys: ["elder", "old age", "senior", "grandmother", "grandfather", "fall"], answer: "We offer gentle rehabilitation for older adults recovering from falls, fractures or joint replacement.", link: { text: "Care For Elders", href: "services.html" } },
  { keys: ["doctor", "dr", "qualification", "specialist"], answer: "You can read about our doctor's qualifications, experience and awards on the About page.", link: { text: "Meet the Doctor", href: "about.html" } },
  { keys: ["review", "rating", "feedback"], answer: "We're rated 4.9★ by our patients on Google. You can read real reviews on our Reviews page.", link: { text: "Read Reviews", href: "reviews.html" } },
  { keys: ["whatsapp", "chat", "talk to someone", "human", "real person", "call"], answer: "Of course — tap below to message our team directly on WhatsApp.", whatsapp: true },
  { keys: ["emergency", "urgent", "severe pain", "accident"], answer: "If this is a medical emergency, please call us immediately or go to your nearest hospital — this chat isn't monitored in real time." },
  { keys: ["language", "tamil", "hindi"], answer: "Our team speaks Tamil, English and Hindi — come in and speak whichever you're comfortable with." },
  { keys: ["free", "cost of booking", "app", "download"], answer: "Booking is completely free — no app to download. Just WhatsApp, call, or use our booking form." }
];

const CHATBOT_QUICK_REPLIES = [
  { label: "📅 Book an appointment", query: "book appointment" },
  { label: "🕐 Clinic timings", query: "hours" },
  { label: "📍 Where are you located?", query: "location" },
  { label: "🦵 What do you treat?", query: "services" }
];

document.addEventListener('DOMContentLoaded', () => {
  const fab = document.getElementById('chatFab');
  const panel = document.getElementById('chatPanel');
  if (!fab || !panel) return;

  const body = document.getElementById('chatBody');
  const quickWrap = document.getElementById('chatQuick');
  const input = document.getElementById('chatInput');
  const sendBtn = document.getElementById('chatSend');
  const closeBtn = document.getElementById('chatClose');

  let opened = false;

  function toggle(){
    opened = !opened;
    panel.classList.toggle('open', opened);
    if (opened && !body.dataset.greeted) {
      body.dataset.greeted = '1';
      addBotMessage("Hi! I'm the Doc.Sugo Quick Help Assistant 👋 I can help with hours, booking, services and directions. I can't give medical advice — for that, our team is one WhatsApp message away.");
      renderQuickReplies();
    }
  }

  fab.addEventListener('click', toggle);
  closeBtn.addEventListener('click', toggle);

  function scrollToBottom(){ body.scrollTop = body.scrollHeight; }

  function addUserMessage(text){
    const div = document.createElement('div');
    div.className = 'chat-msg user';
    div.textContent = text;
    body.appendChild(div);
    scrollToBottom();
  }

  function addBotMessage(text, link){
    const div = document.createElement('div');
    div.className = 'chat-msg bot';
    div.textContent = text;
    body.appendChild(div);
    if (link) {
      const a = document.createElement('a');
      a.href = link.href;
      a.textContent = link.text + ' →';
      a.style.cssText = 'display:inline-block;margin-top:8px;font-weight:800;color:var(--call);text-decoration:none;';
      div.appendChild(document.createElement('br'));
      div.appendChild(a);
    }
    body.appendChild(div);
    scrollToBottom();
  }

  function addWhatsappPrompt(){
    const div = document.createElement('div');
    div.className = 'chat-msg bot';
    const a = document.createElement('a');
    const num = (typeof SITE_CONFIG !== 'undefined') ? SITE_CONFIG.WHATSAPP_NUMBER : '919876543210';
    a.href = `https://wa.me/${num}?text=${encodeURIComponent("Hi, I have a question for Doc.Sugo's Ortho Care.")}`;
    a.target = '_blank'; a.rel = 'noopener';
    a.textContent = '💬 Open WhatsApp Chat →';
    a.style.cssText = 'display:inline-block;font-weight:800;color:var(--whatsapp);text-decoration:none;';
    div.appendChild(a);
    body.appendChild(div);
    scrollToBottom();
  }

  function showTyping(cb){
    const typing = document.createElement('div');
    typing.className = 'chat-typing';
    typing.innerHTML = '<span></span><span></span><span></span>';
    body.appendChild(typing);
    scrollToBottom();
    setTimeout(() => { typing.remove(); cb(); }, 550);
  }

  function respond(query){
    const q = query.toLowerCase();
    const match = CHATBOT_QA.find(item => item.keys.some(k => q.includes(k)));
    showTyping(() => {
      if (match) {
        addBotMessage(match.answer, match.link);
        if (match.whatsapp) addWhatsappPrompt();
      } else {
        addBotMessage("I'm not sure about that one — but our team can help directly. Want to ask them on WhatsApp?");
        addWhatsappPrompt();
      }
    });
  }

  function renderQuickReplies(){
    quickWrap.innerHTML = '';
    CHATBOT_QUICK_REPLIES.forEach(qr => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = qr.label;
      btn.addEventListener('click', () => {
        addUserMessage(qr.label);
        respond(qr.query);
      });
      quickWrap.appendChild(btn);
    });
  }

  function handleSend(){
    const val = input.value.trim();
    if (!val) return;
    addUserMessage(val);
    input.value = '';
    respond(val);
  }

  sendBtn.addEventListener('click', handleSend);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') handleSend(); });
});
