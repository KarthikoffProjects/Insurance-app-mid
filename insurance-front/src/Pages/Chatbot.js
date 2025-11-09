import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Styles/Chatbot.css';

const messagesData = {
  en: {
    greeting: "Hi! Ask me about life, travel, or motor insurance.",
    fallback: "I can assist with life, travel, or motor insurance. Which one do you need?",
    plans: {
      life: "Our Life Insurance plan offers your loved ones financial support with flexible premium options.",
      travel: "Travel Insurance covers unexpected events like medical emergencies, trip cancellations, or lost baggage.",
      motor: "Motor Insurance protects your vehicle from accidents, damage, and third-party liabilities."
    },
    continuePrompt: (plan) => `Would you like to continue to ${plan} insurance? (yes/no)`,
    pleaseLogin: "Please log in to continue.",
    navigating: (plan) => `Navigating to ${plan} insurance...`,
    alright: "Alright! Let me know if you want help with something else.",
    quickReplies: ["Life", "Travel", "Motor"]
  },
  es: {
    greeting: "¡Hola! Pregúntame sobre seguros de vida, viaje o motor.",
    fallback: "Puedo ayudarte con seguros de vida, viaje o motor. ¿Cuál necesitas?",
    plans: {
      life: "Nuestro seguro de vida ofrece apoyo financiero a tus seres queridos con opciones flexibles de primas.",
      travel: "El seguro de viaje cubre eventos inesperados como emergencias médicas, cancelaciones de viaje o pérdida de equipaje.",
      motor: "El seguro de motor protege tu vehículo contra accidentes, daños y responsabilidades a terceros."
    },
    continuePrompt: (plan) => `¿Te gustaría continuar con el seguro de ${plan}? (sí/no)`,
    pleaseLogin: "Por favor inicia sesión para continuar.",
    navigating: (plan) => `Navegando al seguro de ${plan}...`,
    alright: "¡Está bien! Avísame si necesitas ayuda con otra cosa.",
    quickReplies: ["Vida", "Viaje", "Motor"]
  },
  ta: {
    greeting: "வணக்கம்! வாழ்க்கை, பயணம், அல்லது மோட்டார் காப்பீட்டைப் பற்றி கேளுங்கள்.",
    fallback: "நான் வாழ்க்கை, பயணம் அல்லது மோட்டார் காப்பீட்டில் உதவலாம். நீங்கள் எந்த காப்பீட்டை தேடுகிறீர்கள்?",
    plans: {
      life: "எங்கள் வாழ்க்கை காப்பீடு உங்கள் குடும்பத்திற்கு நிதி பாதுகாப்பை வழங்குகிறது.",
      travel: "பயணக் காப்பீடு மருத்துவ அவசரங்கள் மற்றும் பயண ரத்து போன்றவற்றை காப்பாற்றுகிறது.",
      motor: "மோட்டார் காப்பீடு உங்கள் வாகனத்தைக் காப்பாற்றுகிறது."
    },
    continuePrompt: (plan) => `${plan} காப்பீட்டுக்கு தொடர விரும்புகிறீர்களா? (ஆம்/இல்லை)`,
    pleaseLogin: "தொடர நீங்கள் புகுபதிகை செய்யவும்.",
    navigating: (plan) => `${plan} காப்பீட்டுக்குச் செல்லப்படுகிறது...`,
    alright: "சரி! வேறு உதவிக்கு சொல்லுங்கள்.",
    quickReplies: ["வாழ்க்கை", "பயணம்", "மோட்டார்"]
  },
  hi: {
    greeting: "नमस्ते! जीवन, यात्रा, या मोटर बीमा के बारे में पूछें।",
    fallback: "मैं जीवन, यात्रा या मोटर बीमा में मदद कर सकता हूँ। आपको कौन सा चाहिए?",
    plans: {
      life: "हमारा जीवन बीमा आपके परिवार को वित्तीय सुरक्षा देता है।",
      travel: "यात्रा बीमा चिकित्सा आपातकालीन और यात्रा रद्दीकरण को कवर करता है।",
      motor: "मोटर बीमा आपके वाहन को सुरक्षा प्रदान करता है।"
    },
    continuePrompt: (plan) => `${plan} बीमा पर आगे बढ़ना चाहते हैं? (हाँ/नहीं)`,
    pleaseLogin: "कृपया आगे बढ़ने के लिए लॉग इन करें।",
    navigating: (plan) => `${plan} बीमा पेज पर जा रहे हैं...`,
    alright: "ठीक है! किसी और मदद के लिए बताएं।",
    quickReplies: ["जीवन", "यात्रा", "मोटर"]
  },
  si_my :{
  greeting: "Hai! Sila tanya tentang insurans hayat, perjalanan, atau motor kami.",
  fallback: "Saya boleh membantu dengan insurans hayat, perjalanan, atau motor. Apa yang anda mahu?",
  plans: {
    life: "Insurans hayat kami memberikan perlindungan kewangan untuk keluarga anda.",
    travel: "Insurans perjalanan kami melindungi kecemasan perubatan dan pembatalan perjalanan.",
    motor: "Insurans motor kami melindungi kenderaan anda daripada kerosakan."
  },
  continuePrompt: (plan) => `Adakah anda ingin meneruskan dengan pelan ${plan}? (Ya/Tidak)`,
  pleaseLogin: "Sila log masuk untuk meneruskan.",
  navigating: (plan) => `Mengarahkan anda ke halaman insurans ${plan}...`,
  alright: "Baiklah! Beritahu saya jika anda perlukan bantuan lain.",
  quickReplies: ["Hayat", "Perjalanan", "Motor"]
},
si_zh :{
  greeting: "您好！请问有关我们的寿险、旅游险或汽车险。",
  fallback: "我可以帮您了解寿险、旅游险或汽车险。您需要哪种？",
  plans: {
    life: "我们的寿险为您的家人提供财务保障。",
    travel: "我们的旅游险涵盖医疗紧急情况和旅行取消。",
    motor: "我们的汽车险保护您的车辆免受损坏。"
  },
  continuePrompt: (plan) => `您想继续了解${plan}保险吗？（是/否）`,
  pleaseLogin: "请登录后继续。",
  navigating: (plan) => `正在跳转到${plan}保险页面...`,
  alright: "好的！如果需要其他帮助，请告诉我。",
  quickReplies: ["寿险", "旅游险", "汽车险"]
}

};

export default function ChatBot({ isLoggedIn }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { sender: 'bot', text: messagesData.en.greeting }
  ]);
  const [lastIntent, setLastIntent] = useState(null);
  const [lang, setLang] = useState('en');
  const navigate = useNavigate();

  const t = messagesData[lang]; // shortcut for current language messages

  const sendBotMessage = (text, delay = 600) => {
    setTimeout(() => {
      setMessages(prev => [...prev, { sender: 'bot', text }]);
    }, delay);
  };

  const handleQuickReply = (option) => {
    setInput(option.toLowerCase());
    setTimeout(() => handleSend(), 100);
  };

  const handleSend = () => {
    if (!input.trim()) return;
    const lower = input.toLowerCase();
    const userMsg = { sender: 'user', text: input };
    let newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');

    if (lastIntent && ['yes', 'yeah', 'sure', 'ok', 's', 'sí', 'si'].includes(lower)) {
      if (isLoggedIn) {
        sendBotMessage(t.navigating(lastIntent));
        setLastIntent(null);
        setTimeout(() => navigate(`/${lastIntent}`), 1500);
      } else {
        sendBotMessage(t.pleaseLogin);
        setLastIntent(null);
      }
      return;
    }

    if (lastIntent && ['no', 'not now', 'nope', 'no', 'nah', 'no'].includes(lower)) {
      sendBotMessage(t.alright);
      setLastIntent(null);
      return;
    }

    const intent = Object.keys(t.plans).find(key => lower.includes(key));
    if (intent) {
      sendBotMessage(t.plans[intent]);
      setTimeout(() => {
        sendBotMessage(t.continuePrompt(intent));
        setLastIntent(intent);
      }, 1000);
      return;
    }

    sendBotMessage(t.fallback);
    setTimeout(() => {
      setMessages(prev => [...prev, {
        sender: 'bot',
        type: 'quick-replies',
        options: t.quickReplies
      }]);
    }, 1000);
    setLastIntent(null);
  };

  const startVoiceInput = () => {
    const recognition = new window.webkitSpeechRecognition();
    recognition.lang = lang === 'en' ? 'en-US' : 'es-ES';
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      setTimeout(() => handleSend(), 200);
    };
    recognition.start();
  };

  const handleLangChange = (e) => {
    setLang(e.target.value);
    // Reset chat with greeting in new language
    setMessages([{ sender: 'bot', text: messagesData[e.target.value].greeting }]);
    setLastIntent(null);
    setInput('');
  };

  return (
    <div className="chatbot-container">
      <div className="chatbot-toggle" onClick={() => setIsOpen(!isOpen)}>💬 Hi!I am here to help you!</div>
      {isOpen && (
        <div className="chatbot-box">
          <div className="chatbot-header">
            <div>Chat with us</div>
            <select value={lang} onChange={handleLangChange} aria-label="Select language">
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="si_my">Singapore-Malay</option>
              <option value="si_zh">Singapore-Chinese</option>
            </select>
          </div>
          <div className="chatbot-body">
            {messages.map((msg, idx) => (
              msg.type === 'quick-replies' ? (
                <div key={idx} className="quick-replies">
                  {msg.options.map((opt, i) => (
                    <button key={i} onClick={() => handleQuickReply(opt)}>{opt}</button>
                  ))}
                </div>
              ) : (
                <div key={idx} className={`chat-msg ${msg.sender}`}>{msg.text}</div>
              )
            ))}
          </div>
          <div className="chatbot-input">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Ask me Anything!"
            />
            <button onClick={handleSend}>Send</button>
            <button onClick={startVoiceInput}>🎙️</button>
          </div>
        </div>
      )}
    </div>
  );
}
