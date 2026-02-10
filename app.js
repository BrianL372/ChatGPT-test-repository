const talkButton = document.getElementById('talkButton');
const speakButton = document.getElementById('speakButton');
const textForm = document.getElementById('textForm');
const textInput = document.getElementById('textInput');
const statusEl = document.getElementById('status');
const lastUserEl = document.getElementById('lastUser');
const lastBotEl = document.getElementById('lastBot');

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const supportsSpeechRecognition = Boolean(SpeechRecognition);
let latestBotMessage = '¡Hola! ¿Cómo estás hoy?';

const responses = [
  {
    pattern: /(hola|buenas)/i,
    answer: '¡Hola! ¿Qué tal tu día?'
  },
  {
    pattern: /(como estas|cómo estás|todo bien)/i,
    answer: 'Estoy muy bien, gracias. ¿En qué tema quieres practicar español?'
  },
  {
    pattern: /(me llamo|mi nombre es)/i,
    answer: '¡Mucho gusto! Encantado de hablar contigo.'
  },
  {
    pattern: /(adios|adiós|hasta luego)/i,
    answer: '¡Hasta luego! Fue un placer conversar contigo.'
  },
  {
    pattern: /(clima|tiempo)/i,
    answer: 'Hoy hace buen clima para practicar español. ¿Prefieres sol o lluvia?'
  }
];

function getSpanishResponse(userText) {
  const cleaned = userText.trim();
  if (!cleaned) {
    return 'No escuché nada. ¿Puedes repetirlo en español?';
  }

  for (const item of responses) {
    if (item.pattern.test(cleaned)) return item.answer;
  }

  return `Entiendo: "${cleaned}". Muy bien dicho. ¿Quieres seguir practicando?`;
}

function speakInSpanish(text) {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'es-ES';
  utterance.rate = 0.95;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

function handleUserMessage(message) {
  lastUserEl.textContent = `Tú: ${message}`;
  const reply = getSpanishResponse(message);
  latestBotMessage = reply;
  lastBotEl.textContent = `Bot: ${reply}`;
  speakInSpanish(reply);
}

if (supportsSpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.lang = 'es-ES';
  recognition.interimResults = false;
  recognition.continuous = false;

  talkButton.addEventListener('click', () => {
    statusEl.textContent = 'Escuchando... Habla en español.';
    recognition.start();
    talkButton.disabled = true;
  });

  recognition.addEventListener('result', (event) => {
    const transcript = event.results[0][0].transcript;
    statusEl.textContent = 'Procesando tu mensaje...';
    handleUserMessage(transcript);
  });

  recognition.addEventListener('speechend', () => {
    recognition.stop();
  });

  recognition.addEventListener('end', () => {
    talkButton.disabled = false;
    statusEl.textContent = 'Microphone idle.';
  });

  recognition.addEventListener('error', (event) => {
    talkButton.disabled = false;
    statusEl.textContent = `Speech error: ${event.error}. You can still type below.`;
  });
} else {
  talkButton.disabled = true;
  statusEl.textContent = 'Speech recognition not supported in this browser. Type below instead.';
}

speakButton.addEventListener('click', () => {
  speakInSpanish(latestBotMessage);
});

textForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const message = textInput.value;
  handleUserMessage(message);
  textInput.value = '';
  textInput.focus();
});
