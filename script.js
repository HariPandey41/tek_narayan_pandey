// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Shift clock — Melbourne time
const clockEl = document.getElementById('shiftClock');
function tickClock(){
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-AU', {
    timeZone: 'Australia/Melbourne', hour: '2-digit', minute: '2-digit', hour12: false
  }).formatToParts(now);
  const get = t => parts.find(p => p.type === t).value;
  clockEl.textContent = `${get('hour')}:${get('minute')} AEST`;
}
tickClock();
setInterval(tickClock, 1000 * 15);

// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
navToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
});
navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// Scroll reveal
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealItems = document.querySelectorAll('.reveal');
if (reduceMotion) {
  revealItems.forEach(el => el.classList.add('in-view'));
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('in-view'), i * 50);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealItems.forEach(el => io.observe(el));
}

// Count-up stats
const stats = document.querySelectorAll('.stat-num');
function animateCount(el){
  const target = parseInt(el.dataset.count, 10);
  if (reduceMotion) { el.textContent = target; return; }
  const duration = 1100;
  const start = performance.now();
  function step(now){
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(eased * target);
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
const statIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCount(entry.target);
      statIO.unobserve(entry.target);
    }
  });
}, { threshold: 0.6 });
stats.forEach(s => statIO.observe(s));

// ===========================================================
// Dynamic cover letter — field-specific, built from his own CV.
// Nothing here is invented: each version just leads with the
// most relevant part of his real experience.
// ===========================================================
const COVER_LETTERS = {
  healthcare: {
    tag: 'Healthcare',
    paragraphs: [
      `I am writing to express my interest in healthcare support and supervisory opportunities within your organisation. Currently, I work as a Supervisor / Leading Hand with NSW Government Healthshare, where I support daily operations, staff coordination, rostering and customer service within a hospital catering and cleaning environment.`,
      `In this role I regularly manage competing priorities, respond to urgent operational issues, and liaise directly with patients and staff to maintain high service standards and dietary compliance. Alongside this, I have coached and led team members in a fast-paced healthcare setting, keeping service reliable when things get busy.`,
      `My earlier experience with Service NSW and in hospitality leadership roles has given me strong communication skills, attention to detail, and the ability to stay calm under pressure — all of which carry directly into a healthcare support environment.`,
      `I am confident that my adaptable nature, positive attitude and commitment to outstanding service would make me a valuable addition to your team. I enjoy working collaboratively, supporting colleagues, and contributing to a productive, professional workplace.`
    ]
  },
  government: {
    tag: 'Government & Customer Service',
    paragraphs: [
      `I am writing to express my interest in customer service and administrative opportunities within your organisation. I bring hands-on experience from Service NSW, where I provided high-quality customer service across phone, digital and face-to-face channels, and resolved enquiries and complaints while maintaining privacy and compliance requirements.`,
      `That role sharpened my communication skills, attention to detail, and ability to work with confidential information professionally and empathetically — supporting customers through government systems, digital processes and administrative record-keeping.`,
      `I've since built on that foundation as a Supervisor / Leading Hand with NSW Government Healthshare, coordinating rosters and staff within a healthcare environment, and earlier through hospitality and retail leadership roles that developed my staff supervision, reporting and problem-solving skills.`,
      `I am confident that my adaptable nature, positive attitude and commitment to outstanding service would make me a valuable addition to your team. I welcome the opportunity to discuss how my experience aligns with your organisation's needs.`
    ]
  },
  hospitality: {
    tag: 'Hospitality',
    paragraphs: [
      `I am writing to express my interest in hospitality and operations opportunities within your organisation. I bring hands-on leadership experience as Head Chef at Corner Bakery Café, where I managed kitchen operations and staff supervision, created menus, managed inventory, and maintained food safety standards — alongside recruitment, training and payroll-related tasks.`,
      `I also worked Front of House at Goulburn Mulwaree Council (GPAC) across box office, ushering and bar service, handling POS transactions, cash reconciliation and stock rotation while delivering RSA-compliant customer service in a busy venue.`,
      `My government and healthcare experience — supervising rosters and coordinating teams at NSW Government Healthshare, and delivering service under compliance requirements at Service NSW — has only strengthened the organisational discipline I bring to a hospitality floor.`,
      `I am confident that my adaptable nature, positive attitude and commitment to outstanding service would make me a valuable addition to your team. I enjoy working collaboratively, supporting colleagues, and contributing to a productive, professional workplace.`
    ]
  },
  retail: {
    tag: 'Retail & Operations',
    paragraphs: [
      `I am writing to express my interest in retail and operations leadership opportunities within your organisation. I bring direct experience as Night Fill Team Leader / Duty Manager at Woolworths, where I managed team rosters, coordinated staff workloads, handled customer enquiries and complaints, and prepared reports supporting store management — while maintaining a positive team culture through staff training.`,
      `That leadership built on earlier retail experience as a Team Member at Coles, handling customer service, enquiries, returns and general store support — giving me a ground-level understanding of retail operations before I moved into supervising them.`,
      `Since then, I've supervised rosters and staff coordination at NSW Government Healthshare and handled cash reconciliation and POS operations at GPAC — experience that has kept my operational and people-management skills sharp across different retail-adjacent settings.`,
      `I am confident that my adaptable nature, positive attitude and commitment to outstanding service would make me a valuable addition to your team. I look forward to the opportunity to discuss how my experience aligns with your needs.`
    ]
  }
};

const clFieldPicker = document.getElementById('clFieldPicker');
const clPlaceholder = document.getElementById('clPlaceholder');
const clLetter = document.getElementById('clLetter');
const clLetterTag = document.getElementById('clLetterTag');
const clLetterBody = document.getElementById('clLetterBody');
const clCopyBtn = document.getElementById('clCopyBtn');
const clDownloadBtn = document.getElementById('clDownloadBtn');

let activeFieldKey = null;

function renderCoverLetter(fieldKey){
  const data = COVER_LETTERS[fieldKey];
  if (!data) return;
  activeFieldKey = fieldKey;

  clFieldPicker.querySelectorAll('.cl-field-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.field === fieldKey);
  });

  clLetterTag.textContent = data.tag;

  const today = new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });

  let html = '';
  html += `<p>Tek Narayan Pandey<br>9 Wedgebill Circuit<br>Werribee VIC 3030<br>Mobile: +61 433 726 770<br>Email: tekpandey@yahoo.com</p>`;
  html += `<p>${today}</p>`;
  html += `<p>Dear Hiring Manager,</p>`;
  data.paragraphs.forEach(p => { html += `<p>${p}</p>`; });
  html += `<p>Thank you for considering my application. I welcome the opportunity to discuss how my skills and experience align with your organisation's needs. I look forward to hearing from you.</p>`;
  html += `<p class="cl-signoff">Yours sincerely,<br>Tek Narayan Pandey</p>`;

  clLetterBody.innerHTML = html;
  clPlaceholder.hidden = true;
  clLetter.hidden = false;
}

clFieldPicker.addEventListener('click', (e) => {
  const btn = e.target.closest('.cl-field-btn');
  if (!btn) return;
  renderCoverLetter(btn.dataset.field);
  clLetter.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
});

clCopyBtn.addEventListener('click', () => {
  const text = clLetterBody.innerText;
  navigator.clipboard.writeText(text).then(() => {
    const original = clCopyBtn.textContent;
    clCopyBtn.textContent = 'Copied!';
    setTimeout(() => { clCopyBtn.textContent = original; }, 1500);
  }).catch(() => {
    alert('Could not copy automatically — please select and copy the text manually.');
  });
});

// One-click PDF download, built with jsPDF — no print dialog, no
// server, saves straight to the visitor's device.
clDownloadBtn.addEventListener('click', () => {
  if (!activeFieldKey) return;
  const data = COVER_LETTERS[activeFieldKey];
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  const marginX = 56;
  let y = 64;
  const lineHeight = 16;
  const maxWidth = 595 - marginX * 2; // A4 width in pt minus margins

  const today = new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);

  function writeBlock(text, opts = {}){
    const lines = doc.splitTextToSize(text, maxWidth);
    lines.forEach(line => {
      if (y > 780) { doc.addPage(); y = 64; }
      doc.text(line, marginX, y);
      y += lineHeight;
    });
    y += opts.gap ?? 12;
  }

  writeBlock('Tek Narayan Pandey\n9 Wedgebill Circuit\nWerribee VIC 3030\nMobile: +61 433 726 770\nEmail: tekpandey@yahoo.com');
  writeBlock(today);
  writeBlock('Dear Hiring Manager,');
  data.paragraphs.forEach(p => writeBlock(p));
  writeBlock(`Thank you for considering my application. I welcome the opportunity to discuss how my skills and experience align with your organisation's needs. I look forward to hearing from you.`);
  writeBlock('Yours sincerely,\nTek Narayan Pandey', { gap: 0 });

  const filename = `Tek_Pandey_Cover_Letter_${data.tag.replace(/[^a-zA-Z]+/g, '_')}.pdf`;
  doc.save(filename);
});
