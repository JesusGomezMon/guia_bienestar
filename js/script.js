// -- SCROLL ANIMATIONS --
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.08 });
document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

// -- STRESS CHECK --
function toggleStress(el) {
  el.classList.toggle('checked');
  const count = document.querySelectorAll('.stress-item.checked').length;
  const res = document.getElementById('stressResult');
  const lv = document.getElementById('stressLevel');
  const msg = document.getElementById('stressMsg');
  if (count === 0) { res.classList.remove('visible'); return; }
  res.classList.add('visible');
  if (count <= 2) {
    lv.textContent = `${count} de 7 síntomas · Estrés puntual`;
    msg.textContent = 'Lo que describes suena a estrés normal. Practicar las herramientas de esta guía puede ayudarte a manejarlo mejor.';
  } else if (count <= 4) {
    lv.textContent = `${count} de 7 síntomas · Estrés sostenido`;
    msg.textContent = 'Hay varios síntomas presentes. Vale la pena hablar de esto con un profesional y empezar a cuidarte con las herramientas de esta guía.';
  } else {
    lv.textContent = `${count} de 7 síntomas · Podría ser algo más`;
    msg.textContent = 'Lo que describes merece atención. Te invitamos a hablar con un profesional de salud mental. No estás solo/a.';
  }
}

// -- BREATHING --
const techs = {
  '478':       { phases: [['Inhala',4],['Retén',7],['Exhala',8]], desc: 'Inhala 4s → Retén 7s → Exhala 8s · Ideal para ansiedad aguda' },
  'box':       { phases: [['Inhala',4],['Retén',4],['Exhala',4],['Retén',4]], desc: 'Inhala 4s → Retén 4s → Exhala 4s → Retén 4s · Calma bajo presión' },
  'coherente': { phases: [['Inhala',5],['Exhala',5]], desc: 'Inhala 5s → Exhala 5s · Sincroniza corazón y cerebro' },
  'abdominal': { phases: [['Inhala (abdomen)',4],['Exhala lento',6]], desc: 'Inhala 4s → Exhala 6s · Activa el nervio vago' }
};
let currentTech = '478', breathRunning = false, breathInterval = null;
let phaseIdx = 0, timeLeft = 0;

function selectTech(btn) {
  document.querySelectorAll('.breath-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentTech = btn.dataset.tech;
  document.getElementById('breathTechDesc').textContent = techs[currentTech].desc;
  if (breathRunning) stopBreath();
}

function toggleBreath() {
  if (breathRunning) stopBreath(); else startBreath();
}

function startBreath() {
  breathRunning = true;
  document.getElementById('breathStartBtn').textContent = 'Pausar';
  phaseIdx = 0;
  startPhase();
}

function stopBreath() {
  breathRunning = false;
  clearInterval(breathInterval);
  document.getElementById('breathStartBtn').textContent = 'Comenzar';
  document.getElementById('breathPhase').textContent = 'Listo para empezar';
  document.getElementById('breathTimer').textContent = '-';
  document.getElementById('breathInner').style.transform = 'scale(1)';
}

function startPhase() {
  if (!breathRunning) return;
  const phases = techs[currentTech].phases;
  const [name, secs] = phases[phaseIdx];
  timeLeft = secs;
  document.getElementById('breathPhase').textContent = name;
  document.getElementById('breathTimer').textContent = secs;

  const isInhale = name.toLowerCase().includes('inhala');
  const isHold = name.toLowerCase().includes('retén');
  const target = isInhale ? 1.6 : (isHold ? 1.6 : 0.85);
  document.getElementById('breathInner').style.transition = `transform ${secs}s ease-in-out`;
  document.getElementById('breathInner').style.transform = `scale(${target})`;

  clearInterval(breathInterval);
  breathInterval = setInterval(() => {
    timeLeft--;
    document.getElementById('breathTimer').textContent = timeLeft;
    if (timeLeft <= 0) {
      clearInterval(breathInterval);
      phaseIdx = (phaseIdx + 1) % phases.length;
      setTimeout(startPhase, 200);
    }
  }, 1000);
}

// -- THOUGHT QUESTIONER --
const questions = [
  { label: 'Veracidad', q: '¿Tienes evidencia real de que esto es verdad? ¿O es una interpretación?' },
  { label: 'Utilidad', q: '¿Te sirve seguir pensando esto? ¿Te acerca o te aleja de lo que quieres?' },
  { label: 'Perspectiva', q: '¿Qué le dirías a un amigo que tuviera este mismo pensamiento?' },
  { label: 'Alternativa', q: '¿Hay otra forma de ver la situación que sea igualmente válida?' },
  { label: 'Acción', q: 'Si este pensamiento no fuera verdad, ¿qué harías diferente hoy?' }
];

function questionThought() {
  const thought = document.getElementById('thoughtInput').value.trim();
  if (!thought) return;
  const container = document.getElementById('questionCards');
  container.innerHTML = '';
  questions.forEach((q, i) => {
    const card = document.createElement('div');
    card.className = 'question-card';
    card.innerHTML = `<div class="q-label">${q.label}</div><div class="q-text">${q.q}</div><textarea rows="2" placeholder="Tu respuesta..."></textarea>`;
    container.appendChild(card);
    setTimeout(() => card.classList.add('show'), i * 120);
  });
}

// -- EMOTION WHEEL --
const emotionData = {
  joy:      { subs: ['Gratitud','Euforia','Entusiasmo','Satisfacción','Alivio','Orgullo','Esperanza'] },
  sad:      { subs: ['Melancolía','Soledad','Desesperanza','Nostalgia','Duelo','Resignación','Decepción'] },
  fear:     { subs: ['Ansiedad','Pánico','Inseguridad','Preocupación','Horror','Timidez','Nerviosismo'] },
  anger:    { subs: ['Frustración','Rabia','Irritación','Resentimiento','Indignación','Impaciencia','Envidia'] },
  disgust:  { subs: ['Asco','Desprecio','Rechazo','Repulsión','Hastío','Indiferencia','Aversión'] },
  surprise: { subs: ['Asombro','Confusión','Admiración','Incredulidad','Impacto','Perplejidad','Emoción'] }
};
let selPrimary = null, selSecondary = null, selBody = [];

function selectEmotion(btn, type) {
  document.querySelectorAll('.em-btn').forEach(b => b.classList.remove('sel'));
  btn.classList.add('sel');
  selPrimary = type; selSecondary = null; selBody = [];
  const sec = emotionData[type].subs;
  document.getElementById('secondaryEmotions').innerHTML = sec.map(s =>
    `<button class="sec-btn" onclick="selectSecondary(this,'${s}')">${s}</button>`
  ).join('');
  document.querySelectorAll('.body-part').forEach(b => b.classList.remove('sel'));
  document.getElementById('secondaryArea').classList.add('visible');
  document.getElementById('emotionReflection').classList.remove('visible');
}

function selectSecondary(btn, name) {
  document.querySelectorAll('.sec-btn').forEach(b => b.classList.remove('sel'));
  btn.classList.add('sel');
  selSecondary = name;
  updateReflection();
}

function toggleBodyPart(el) {
  el.classList.toggle('sel');
  selBody = Array.from(document.querySelectorAll('.body-part.sel')).map(b => b.textContent);
  updateReflection();
}

function updateReflection() {
  if (!selSecondary) return;
  const ref = document.getElementById('emotionReflection');
  const bodyText = selBody.length ? `Lo sientes en: <strong>${selBody.join(', ')}</strong>.` : '';
  ref.innerHTML = `Estás sintiendo <strong>${selSecondary}</strong>. ${bodyText} Nombrar esta emoción con precisión ya es un acto de regulación. ¿Qué necesita esta emoción de ti ahora mismo?`;
  ref.classList.add('visible');
}

// -- GROUNDING --
let groundingStep = 0;
const groundingCount = [5,4,3,2,1];

function nextGrounding() {
  const input = document.getElementById('groundingInput');
  if (!input.value.trim()) return;
  document.getElementById(`gstep-${groundingStep}`).classList.remove('active');
  document.getElementById(`gstep-${groundingStep}`).classList.add('done');
  groundingStep++;
  input.value = '';
  if (groundingStep >= groundingCount.length) {
    input.style.display = 'none';
    document.querySelector('.grounding-next').style.display = 'none';
    document.getElementById('groundingComplete').style.display = 'block';
    return;
  }
  document.getElementById(`gstep-${groundingStep}`).classList.add('active');
  input.focus();
}

// -- JOURNAL --
function setPrompt(btn, text) {
  document.querySelectorAll('.journal-prompt').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('journalArea').placeholder = text;
  document.getElementById('journalArea').focus();
}

document.getElementById('journalArea').addEventListener('input', function() {
  const words = this.value.trim() ? this.value.trim().split(/\s+/).length : 0;
  document.getElementById('wordCount').textContent = `${words} palabra${words !== 1 ? 's' : ''}`;
});

function clearJournal() {
  document.getElementById('journalArea').value = '';
  document.getElementById('wordCount').textContent = '0 palabras';
  document.querySelectorAll('.journal-prompt').forEach(b => b.classList.remove('active'));
}
