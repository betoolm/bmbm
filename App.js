import React, { useState, useEffect, useRef } from 'react';

const CONFIG = {
  BACKEND_URL: process.env.REACT_APP_BACKEND_URL || 'http://localhost:3001',
  OPENROUTER_KEY: process.env.REACT_APP_OPENROUTER_KEY || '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',
  GEMINI_KEY: process.env.REACT_APP_GEMINI_KEY || 'AIzaSyD8j6OwH2sj33Hp9Tcrji4fJV2ssuOKEuM',
  USER_ID: 'user_' + Math.random().toString(36).substr(2, 9),
};

const PARTS = {
  microcontrollers: [
    { id: 'arduino-uno', name: 'Arduino Uno R3', price: 27.60, color: '#0066CC' },
    { id: 'arduino-nano', name: 'Arduino Nano', price: 24.90, color: '#0055AA' },
    { id: 'esp32', name: 'ESP32 DevKit', price: 9.99, color: '#E74C3C' },
    { id: 'esp8266', name: 'ESP8266 NodeMCU', price: 6.99, color: '#2C3E50' },
    { id: 'rpi-pico', name: 'Raspberry Pi Pico', price: 4.00, color: '#75A928' },
  ],
  sensors: [
    { id: 'hc-sr04', name: 'HC-SR04 Ultrasonic', price: 3.95, color: '#00BCD4' },
    { id: 'ir-line', name: 'IR Line Sensor', price: 1.50, color: '#333333' },
    { id: 'dht11', name: 'DHT11 Temp/Humidity', price: 4.95, color: '#2196F3' },
    { id: 'dht22', name: 'DHT22 Temp/Humidity', price: 9.95, color: '#E0E0E0' },
    { id: 'bme280', name: 'BME280 Environment', price: 14.95, color: '#9C27B0' },
    { id: 'mpu6050', name: 'MPU6050 IMU', price: 6.95, color: '#673AB7' },
    { id: 'pir', name: 'PIR Motion Sensor', price: 3.95, color: '#4CAF50' },
    { id: 'soil', name: 'Soil Moisture Sensor', price: 2.95, color: '#795548' },
  ],
  actuators: [
    { id: 'dc-motor', name: 'DC Motor 3-6V', price: 1.95, color: '#9E9E9E' },
    { id: 'servo-sg90', name: 'SG90 Micro Servo', price: 3.95, color: '#1976D2' },
    { id: 'servo-mg996', name: 'MG996R Servo', price: 12.95, color: '#37474F' },
    { id: 'stepper', name: '28BYJ-48 Stepper', price: 4.95, color: '#03A9F4' },
    { id: 'led-5mm', name: 'LED 5mm Pack', price: 2.00, color: '#F44336' },
    { id: 'ws2812b', name: 'WS2812B LED Strip', price: 9.95, color: '#E91E63' },
    { id: 'buzzer', name: 'Piezo Buzzer', price: 1.50, color: '#424242' },
    { id: 'relay', name: 'Relay Module', price: 3.95, color: '#1565C0' },
    { id: 'pump', name: 'Mini Water Pump', price: 2.95, color: '#00ACC1' },
  ],
  drivers: [
    { id: 'l298n', name: 'L298N Motor Driver', price: 6.95, color: '#D32F2F' },
    { id: 'l293d', name: 'L293D Shield', price: 14.95, color: '#1976D2' },
    { id: 'uln2003', name: 'ULN2003 Stepper Driver', price: 2.95, color: '#0288D1' },
  ],
  displays: [
    { id: 'lcd1602', name: 'LCD 16x2 I2C', price: 8.95, color: '#388E3C' },
    { id: 'oled', name: 'OLED 0.96"', price: 7.95, color: '#212121' },
  ],
  communication: [
    { id: 'hc05', name: 'HC-05 Bluetooth', price: 7.95, color: '#1E88E5' },
    { id: 'nrf24', name: 'NRF24L01 RF', price: 3.95, color: '#43A047' },
  ],
  power: [
    { id: 'battery-9v', name: '9V Battery Clip', price: 1.50, color: '#FFC107' },
    { id: 'lipo', name: 'LiPo 3.7V 2000mAh', price: 12.50, color: '#FF5722' },
    { id: 'buck', name: 'Buck Converter', price: 4.95, color: '#1565C0' },
  ],
  prototyping: [
    { id: 'breadboard', name: 'Breadboard Full', price: 5.95, color: '#FAFAFA' },
    { id: 'jumpers-mm', name: 'Jumper Wires M-M', price: 3.95, color: '#FF9800' },
    { id: 'jumpers-mf', name: 'Jumper Wires M-F', price: 3.95, color: '#4CAF50' },
    { id: 'resistors', name: 'Resistor Kit 500pc', price: 7.95, color: '#8D6E63' },
  ],
  mechanical: [
    { id: 'chassis-2wd', name: '2WD Robot Chassis', price: 14.95, color: '#FFB300' },
    { id: 'chassis-4wd', name: '4WD Robot Chassis', price: 19.95, color: '#F57C00' },
    { id: 'wheels', name: 'Wheels 65mm Pair', price: 3.95, color: '#424242' },
  ],
};

const getAllParts = () => Object.values(PARTS).flat();
const getPartById = (id) => getAllParts().find(p => p.id === id);

const TEMPLATES = [
  { id: 'line-follower', name: 'Line Following Robot', icon: '🚗', diff: 'Beginner', time: '2-3h' },
  { id: 'obstacle-avoider', name: 'Obstacle Avoider', icon: '🤖', diff: 'Beginner', time: '2-3h' },
  { id: 'weather-station', name: 'Weather Station', icon: '🌤️', diff: 'Intermediate', time: '3-4h' },
  { id: 'smart-plant', name: 'Smart Plant Monitor', icon: '🌱', diff: 'Beginner', time: '2h' },
  { id: 'bluetooth-car', name: 'Bluetooth RC Car', icon: '🎮', diff: 'Intermediate', time: '3-4h' },
  { id: 'custom', name: 'Custom Project', icon: '💡', diff: 'Varies', time: 'Varies' },
];

const WIRE_COLORS = { VCC: '#EF4444', GND: '#374151', DIGITAL: '#3B82F6', ANALOG: '#10B981', PWM: '#F59E0B' };

let backendAvailable = false;

const API = {
  async checkBackend() {
    try {
      const res = await fetch(CONFIG.BACKEND_URL + '/api/health', { signal: AbortSignal.timeout(2000) });
      backendAvailable = res.ok;
    } catch { backendAvailable = false; }
    return backendAvailable;
  },
  async saveProject(project) {
    if (backendAvailable) {
      try {
        const res = await fetch(CONFIG.BACKEND_URL + '/api/projects', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...project, userId: CONFIG.USER_ID }),
        });
        return await res.json();
      } catch (e) { console.error(e); }
    }
    const projects = JSON.parse(localStorage.getItem('hw_projects') || '[]');
    const newProject = { ...project, _id: 'local_' + Date.now() };
    projects.push(newProject);
    localStorage.setItem('hw_projects', JSON.stringify(projects));
    return newProject;
  },
  async saveInventory(parts) {
    if (backendAvailable) {
      try {
        await fetch(CONFIG.BACKEND_URL + '/api/inventory/' + CONFIG.USER_ID, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ parts: parts.map(p => ({ partId: p.id, name: p.name, quantity: p.qty, price: p.price, color: p.color })) }),
        });
      } catch (e) { console.error(e); }
    }
    localStorage.setItem('hw_inventory', JSON.stringify(parts));
  },
  async getInventory() {
    if (backendAvailable) {
      try {
        const res = await fetch(CONFIG.BACKEND_URL + '/api/inventory/' + CONFIG.USER_ID);
        const data = await res.json();
        return data.parts?.map(p => ({ id: p.partId, name: p.name, qty: p.quantity, price: p.price, color: p.color })) || [];
      } catch (e) { console.error(e); }
    }
    return JSON.parse(localStorage.getItem('hw_inventory') || '[]');
  },
  async chat(prompt, system = '') {
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + CONFIG.OPENROUTER_KEY },
        body: JSON.stringify({ model: 'anthropic/claude-3.5-sonnet', messages: [...(system ? [{ role: 'system', content: system }] : []), { role: 'user', content: prompt }], max_tokens: 4000 }),
      });
      const data = await res.json();
      return data.choices?.[0]?.message?.content || '';
    } catch (e) { console.error(e); return ''; }
  },
  async analyzeImage(base64Image) {
    try {
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' + CONFIG.GEMINI_KEY;
      const partIds = getAllParts().map(p => p.id + ': ' + p.name).join(', ');
      const res = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ inline_data: { mime_type: 'image/jpeg', data: base64Image } }, { text: 'Identify components. Match to: ' + partIds + '. Return JSON: [{"id":"part-id","qty":1}]' }] }] }),
      });
      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
      const match = text.match(/\[[\s\S]*?\]/);
      return match ? JSON.parse(match[0]) : [];
    } catch (e) { console.error(e); return []; }
  },
  async generatePlan(inventory, goal, mode) {
    const invList = inventory.map(p => p.qty + 'x ' + p.name).join(', ') || 'No parts';
    const prompt = mode === 'forward'
      ? 'Build plan for "' + goal + '". Parts: ' + invList + '. Return JSON: {"projectName":"","summary":"","difficulty":"","estimatedTime":"","assemblySteps":[{"step":1,"title":"","instruction":"","components":[],"checkpoint":"","debugHint":""}],"wiring":[{"from":"","to":"","wireType":""}],"pinMap":{},"firmware":{"filename":"","libraries":[],"code":""},"testChecklist":[{"test":"","expected":"","ifFails":""}]}'
      : 'Shopping list for "' + goal + '". Return JSON: {"projectName":"","summary":"","totalCost":{"min":0,"recommended":0},"materials":{"essential":[{"name":"","qty":1,"price":0,"purpose":""}]}}';
    const text = await this.chat(prompt, 'Expert engineer. Return ONLY valid JSON.');
    try { const match = text.match(/\{[\s\S]*\}/); if (match) return JSON.parse(match[0]); } catch (e) { console.error(e); }
    return { projectName: goal, summary: 'Build plan', difficulty: 'Intermediate', estimatedTime: '3-4h', assemblySteps: [{ step: 1, title: 'Setup', instruction: 'Gather parts', components: [], checkpoint: 'Ready', debugHint: 'Check parts' }], wiring: [], pinMap: {}, firmware: { filename: 'sketch.ino', libraries: [], code: 'void setup() {}\nvoid loop() {}' }, testChecklist: [{ test: 'Power', expected: 'LED on', ifFails: 'Check wiring' }], totalCost: { min: 30, recommended: 50 }, materials: { essential: [] } };
  },
};

function App() {
  const [mode, setMode] = useState('forward');
  const [step, setStep] = useState(0);
  const [inventory, setInventory] = useState([]);
  const [template, setTemplate] = useState(null);
  const [customDesc, setCustomDesc] = useState('');
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ stage: '', pct: 0 });
  const [asmStep, setAsmStep] = useState(0);
  const [tab, setTab] = useState('assembly');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('microcontrollers');
  const [showAgent, setShowAgent] = useState(true);
  const [agentMsgs, setAgentMsgs] = useState([{ role: 'agent', text: 'Hi! I am your AI build assistant. What are we building today?', ts: Date.now() }]);
  const [agentInput, setAgentInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [show3D, setShow3D] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking');

  useEffect(() => {
    const init = async () => {
      const connected = await API.checkBackend();
      setBackendStatus(connected ? 'connected' : 'standalone');
      const saved = await API.getInventory();
      if (saved.length > 0) setInventory(saved);
    };
    init();
  }, []);

  useEffect(() => { if (inventory.length > 0) API.saveInventory(inventory); }, [inventory]);

  const addPart = (p) => setInventory(inv => {
    const exists = inv.find(x => x.id === p.id);
    return exists ? inv.map(x => x.id === p.id ? { ...x, qty: x.qty + 1 } : x) : [...inv, { ...p, qty: 1 }];
  });
  const removePart = (id) => setInventory(inv => {
    const p = inv.find(x => x.id === id);
    return p?.qty > 1 ? inv.map(x => x.id === id ? { ...x, qty: x.qty - 1 } : x) : inv.filter(x => x.id !== id);
  });

  const generate = async () => {
    setLoading(true); setStep(mode === 'forward' ? 2 : 1);
    const stages = ['Analyzing...', 'Planning...', 'Wiring...', 'Coding...', 'Testing...'];
    for (let i = 0; i < stages.length; i++) { setProgress({ stage: stages[i], pct: (i + 1) * 20 }); await new Promise(r => setTimeout(r, 400)); }
    const goal = template?.id === 'custom' ? customDesc : template?.name || customDesc;
    const result = await API.generatePlan(inventory, goal, mode);
    setPlan(result); setLoading(false);
    await API.saveProject({ name: result.projectName, mode, inventory, buildPlan: result });
    setAgentMsgs(m => [...m, { role: 'agent', text: 'Plan "' + result.projectName + '" ready! ' + (result.assemblySteps?.length || 0) + ' steps.', ts: Date.now() }]);
  };

  const sendAgent = async () => {
    if (!agentInput.trim()) return;
    setAgentMsgs(m => [...m, { role: 'user', text: agentInput, ts: Date.now() }]);
    const msg = agentInput; setAgentInput(''); setThinking(true);
    const ctx = 'Project: ' + (plan?.projectName || 'none') + '. Inventory: ' + (inventory.map(p => p.name).join(', ') || 'empty');
    const resp = await API.chat(msg, 'Hardware assistant. Context: ' + ctx);
    setAgentMsgs(m => [...m, { role: 'agent', text: resp || 'How can I help?', ts: Date.now() }]);
    setThinking(false);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]; if (!file) return;
    setShowUpload(false);
    setAgentMsgs(m => [...m, { role: 'agent', text: 'Analyzing image...', ts: Date.now() }]);
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const b64 = ev.target.result.split(',')[1];
      const detected = await API.analyzeImage(b64);
      if (detected.length > 0) {
        detected.forEach(d => { const part = getPartById(d.id); if (part) addPart(part); });
        setAgentMsgs(m => [...m, { role: 'agent', text: 'Found ' + detected.length + ' parts!', ts: Date.now() }]);
      } else { setAgentMsgs(m => [...m, { role: 'agent', text: 'Could not identify parts.', ts: Date.now() }]); }
    };
    reader.readAsDataURL(file);
  };

  const parts = search ? getAllParts().filter(p => p.name.toLowerCase().includes(search.toLowerCase())) : PARTS[category] || [];
  const steps = mode === 'forward' ? ['Inventory', 'Goal', 'Build Plan'] : ['Idea', 'Materials'];

  return (
    <div style={{ minHeight: '100vh', background: '#0B0F19', fontFamily: 'system-ui, sans-serif', color: '#E5E7EB', display: 'flex', flexDirection: 'column' }}>
      <div style={{ position: 'fixed', inset: 0, backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(59,130,246,0.03) 1px, transparent 0)', backgroundSize: '32px 32px', pointerEvents: 'none' }} />
      <header style={{ padding: '10px 20px', background: 'rgba(11,15,25,0.95)', borderBottom: '1px solid rgba(255,255,255,0.08)', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 1400, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>⚡</div>
            <div><div style={{ fontSize: 14, fontWeight: 700 }}>Hardware Builder Pro</div><div style={{ fontSize: 9, color: backendStatus === 'connected' ? '#10B981' : '#F59E0B' }}>● {backendStatus === 'connected' ? 'Cloud Sync' : 'Local Mode'}</div></div>
          </div>
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: 8, padding: 3 }}>
            <button onClick={() => { setMode('forward'); setStep(0); setPlan(null); }} style={{ padding: '7px 14px', background: mode === 'forward' ? 'linear-gradient(135deg, #3B82F6, #6366F1)' : 'transparent', border: 'none', borderRadius: 6, color: '#fff', cursor: 'pointer', fontSize: 11, fontWeight: mode === 'forward' ? 600 : 400 }}>Parts → Build</button>
            <button onClick={() => { setMode('reverse'); setStep(0); setPlan(null); }} style={{ padding: '7px 14px', background: mode === 'reverse' ? 'linear-gradient(135deg, #10B981, #06B6D4)' : 'transparent', border: 'none', borderRadius: 6, color: '#fff', cursor: 'pointer', fontSize: 11, fontWeight: mode === 'reverse' ? 600 : 400 }}>Idea → Shop</button>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            {steps.map((s, i) => (
              <button key={s} onClick={() => i < step && setStep(i)} style={{ padding: '7px 12px', background: i === step ? 'rgba(59,130,246,0.15)' : i < step ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.02)', border: i === step ? '1px solid rgba(59,130,246,0.3)' : '1px solid transparent', borderRadius: 6, color: i <= step ? '#fff' : '#6B7280', cursor: i <= step ? 'pointer' : 'default', fontSize: 11 }}>
                <span style={{ display: 'inline-flex', width: 16, height: 16, borderRadius: '50%', background: i < step ? '#10B981' : i === step ? '#3B82F6' : 'rgba(255,255,255,0.1)', marginRight: 5, alignItems: 'center', justifyContent: 'center', fontSize: 9 }}>{i < step ? '✓' : i + 1}</span>{s}
              </button>
            ))}
          </div>
        </div>
      </header>
      <main style={{ flex: 1, display: 'flex' }}>
        <div style={{ flex: 1, padding: 20, overflowY: 'auto', marginRight: showAgent ? 340 : 0, transition: 'margin 0.3s' }}>
          {mode === 'forward' && step === 0 && <InventoryPanel parts={parts} inventory={inventory} addPart={addPart} removePart={removePart} search={search} setSearch={setSearch} category={category} setCategory={setCategory} onNext={() => setStep(1)} setShowUpload={setShowUpload} />}
          {mode === 'forward' && step === 1 && <GoalPanel template={template} setTemplate={setTemplate} customDesc={customDesc} setCustomDesc={setCustomDesc} onBack={() => setStep(0)} onGenerate={generate} />}
          {mode === 'forward' && step === 2 && (loading ? <LoadingView progress={progress} /> : plan && <BuildPlanView plan={plan} asmStep={asmStep} setAsmStep={setAsmStep} tab={tab} setTab={setTab} show3D={show3D} setShow3D={setShow3D} onBack={() => setStep(1)} />)}
          {mode === 'reverse' && step === 0 && <IdeaPanel customDesc={customDesc} setCustomDesc={setCustomDesc} onGenerate={generate} />}
          {mode === 'reverse' && step >= 1 && (loading ? <LoadingView progress={progress} color="#10B981" /> : plan && <MaterialsView plan={plan} addPart={addPart} />)}
        </div>
        <AgentPanel show={showAgent} setShow={setShowAgent} msgs={agentMsgs} input={agentInput} setInput={setAgentInput} onSend={sendAgent} thinking={thinking} />
      </main>
      {showUpload && <Modal onClose={() => setShowUpload(false)}><h3 style={{ margin: '0 0 10px', fontSize: 16 }}>Scan Components</h3><p style={{ color: '#9CA3AF', fontSize: 12, marginBottom: 16 }}>Upload a photo</p><input type="file" accept="image/*" onChange={handleUpload} /></Modal>}
    </div>
  );
}

function LoadingView({ progress, color = '#3B82F6' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
      <div style={{ width: 56, height: 56, border: '3px solid rgba(59,130,246,0.2)', borderTopColor: color, borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: 20 }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ fontSize: 14, color: color, marginBottom: 6 }}>{progress.stage}</div>
      <div style={{ width: 180, height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2 }}><div style={{ width: progress.pct + '%', height: '100%', background: color, borderRadius: 2, transition: 'width 0.3s' }} /></div>
    </div>
  );
}

function InventoryPanel({ parts, inventory, addPart, removePart, search, setSearch, category, setCategory, onNext, setShowUpload }) {
  const total = inventory.reduce((s, p) => s + p.price * p.qty, 0);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20, maxWidth: 1200, margin: '0 auto' }}>
      <div>
        <h2 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 4px' }}>Parts Library</h2>
        <p style={{ color: '#9CA3AF', margin: '0 0 14px', fontSize: 13 }}>{getAllParts().length} components</p>
        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} style={{ flex: 1, padding: '9px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#fff', fontSize: 12 }} />
          <button onClick={() => setShowUpload(true)} style={{ padding: '9px 14px', background: 'linear-gradient(135deg, #10B981, #06B6D4)', border: 'none', borderRadius: 8, color: '#fff', cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>Scan</button>
        </div>
        {!search && <div style={{ display: 'flex', gap: 4, marginBottom: 14, flexWrap: 'wrap' }}>{Object.keys(PARTS).map(cat => <button key={cat} onClick={() => setCategory(cat)} style={{ padding: '5px 10px', background: category === cat ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.02)', border: category === cat ? '1px solid rgba(59,130,246,0.3)' : '1px solid transparent', borderRadius: 5, color: category === cat ? '#60A5FA' : '#9CA3AF', cursor: 'pointer', fontSize: 10, textTransform: 'capitalize' }}>{cat}</button>)}</div>}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8, maxHeight: 460, overflowY: 'auto' }}>
          {parts.map(p => { const inInv = inventory.find(x => x.id === p.id); return (
            <button key={p.id} onClick={() => addPart(p)} style={{ padding: 12, background: inInv ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.02)', border: inInv ? '1px solid rgba(16,185,129,0.3)' : '1px solid rgba(255,255,255,0.06)', borderRadius: 8, cursor: 'pointer', textAlign: 'left', position: 'relative' }}>
              <div style={{ width: 24, height: 24, borderRadius: 5, background: p.color, marginBottom: 6 }} />
              <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 2 }}>{p.name}</div>
              <div style={{ fontSize: 10, color: '#10B981' }}>${p.price.toFixed(2)}</div>
              {inInv && <span style={{ position: 'absolute', top: 6, right: 6, background: '#10B981', color: '#fff', padding: '1px 5px', borderRadius: 4, fontSize: 9 }}>x{inInv.qty}</span>}
            </button>
          ); })}
        </div>
      </div>
      <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.06)', padding: 16, height: 'fit-content', position: 'sticky', top: 80 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, margin: '0 0 12px' }}>Inventory ({inventory.reduce((s, p) => s + p.qty, 0)})</h3>
        {inventory.length === 0 ? <div style={{ textAlign: 'center', padding: '28px 14px', color: '#6B7280' }}><div style={{ fontSize: 36, marginBottom: 10, opacity: 0.5 }}>📭</div><p style={{ margin: 0, fontSize: 12 }}>Click parts to add</p></div> : (
          <React.Fragment>
            <div style={{ maxHeight: 260, overflowY: 'auto', marginBottom: 14 }}>
              {inventory.map(p => (
                <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8, background: 'rgba(255,255,255,0.02)', borderRadius: 6, marginBottom: 4 }}>
                  <div style={{ width: 20, height: 20, borderRadius: 4, background: p.color }} />
                  <div style={{ flex: 1 }}><div style={{ fontSize: 11, fontWeight: 500 }}>{p.name}</div><div style={{ fontSize: 9, color: '#6B7280' }}>x{p.qty} · ${(p.price * p.qty).toFixed(2)}</div></div>
                  <button onClick={() => removePart(p.id)} style={{ width: 20, height: 20, background: 'rgba(239,68,68,0.15)', border: 'none', borderRadius: 4, color: '#EF4444', cursor: 'pointer' }}>-</button>
                  <button onClick={() => addPart(p)} style={{ width: 20, height: 20, background: 'rgba(16,185,129,0.15)', border: 'none', borderRadius: 4, color: '#10B981', cursor: 'pointer' }}>+</button>
                </div>
              ))}
            </div>
            <div style={{ padding: 12, background: 'rgba(59,130,246,0.1)', borderRadius: 6, marginBottom: 14 }}><div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontSize: 11, color: '#9CA3AF' }}>Total</span><span style={{ fontSize: 13, fontWeight: 700, color: '#10B981' }}>${total.toFixed(2)}</span></div></div>
          </React.Fragment>
        )}
        <button onClick={onNext} disabled={!inventory.length} style={{ width: '100%', padding: 12, background: inventory.length ? 'linear-gradient(135deg, #3B82F6, #6366F1)' : 'rgba(255,255,255,0.05)', border: 'none', borderRadius: 8, color: '#fff', fontSize: 12, fontWeight: 600, cursor: inventory.length ? 'pointer' : 'not-allowed' }}>Continue</button>
      </div>
    </div>
  );
}

function GoalPanel({ template, setTemplate, customDesc, setCustomDesc, onBack, onGenerate }) {
  const ok = template && (template.id !== 'custom' || customDesc.trim());
  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <h2 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 4px' }}>What Are You Building?</h2>
      <p style={{ color: '#9CA3AF', margin: '0 0 16px', fontSize: 13 }}>Select template or describe project</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10, marginBottom: 20 }}>
        {TEMPLATES.map(t => <button key={t.id} onClick={() => setTemplate(t)} style={{ padding: 14, background: template?.id === t.id ? 'rgba(59,130,246,0.12)' : 'rgba(255,255,255,0.02)', border: template?.id === t.id ? '2px solid rgba(59,130,246,0.4)' : '1px solid rgba(255,255,255,0.06)', borderRadius: 10, cursor: 'pointer', textAlign: 'left' }}><div style={{ fontSize: 24, marginBottom: 6 }}>{t.icon}</div><div style={{ fontSize: 12, fontWeight: 600, marginBottom: 2 }}>{t.name}</div><div style={{ fontSize: 9, color: '#6B7280' }}>{t.diff} · {t.time}</div></button>)}
      </div>
      {template?.id === 'custom' && <textarea value={customDesc} onChange={e => setCustomDesc(e.target.value)} placeholder="Describe your project..." style={{ width: '100%', height: 90, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: 12, color: '#fff', fontSize: 12, resize: 'none', marginBottom: 16 }} />}
      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={onBack} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, color: '#fff', cursor: 'pointer', fontSize: 12 }}>Back</button>
        <button onClick={onGenerate} disabled={!ok} style={{ flex: 1, padding: 12, background: ok ? 'linear-gradient(135deg, #3B82F6, #8B5CF6)' : 'rgba(255,255,255,0.05)', border: 'none', borderRadius: 8, color: '#fff', fontSize: 13, fontWeight: 700, cursor: ok ? 'pointer' : 'not-allowed' }}>Generate Plan</button>
      </div>
    </div>
  );
}

function IdeaPanel({ customDesc, setCustomDesc, onGenerate }) {
  return (
    <div style={{ maxWidth: 550, margin: '0 auto' }}>
      <h2 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 4px' }}>Describe Your Project</h2>
      <p style={{ color: '#9CA3AF', margin: '0 0 16px', fontSize: 13 }}>Get a shopping list with prices</p>
      <textarea value={customDesc} onChange={e => setCustomDesc(e.target.value)} placeholder="Example: Automatic plant watering system..." style={{ width: '100%', height: 120, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, padding: 14, color: '#fff', fontSize: 13, resize: 'none', marginBottom: 14 }} />
      <button onClick={onGenerate} disabled={!customDesc.trim()} style={{ width: '100%', padding: 14, background: customDesc.trim() ? 'linear-gradient(135deg, #10B981, #06B6D4)' : 'rgba(255,255,255,0.05)', border: 'none', borderRadius: 8, color: '#fff', fontSize: 13, fontWeight: 700, cursor: customDesc.trim() ? 'pointer' : 'not-allowed' }}>Generate Shopping List</button>
    </div>
  );
}

function BuildPlanView({ plan, asmStep, setAsmStep, tab, setTab, show3D, setShow3D, onBack }) {
  return (
    <div style={{ maxWidth: 1050, margin: '0 auto' }}>
      <div style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(139,92,246,0.1))', borderRadius: 14, padding: 20, marginBottom: 20, border: '1px solid rgba(59,130,246,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <span style={{ display: 'inline-block', padding: '3px 8px', background: 'rgba(16,185,129,0.15)', borderRadius: 10, fontSize: 10, color: '#10B981', fontWeight: 600, marginBottom: 10 }}>Ready</span>
            <h2 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 6px' }}>{plan.projectName}</h2>
            <p style={{ color: '#9CA3AF', margin: 0, fontSize: 13 }}>{plan.summary}</p>
            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <span style={{ padding: '3px 10px', background: 'rgba(255,255,255,0.05)', borderRadius: 5, fontSize: 11 }}>{plan.difficulty}</span>
              <span style={{ padding: '3px 10px', background: 'rgba(255,255,255,0.05)', borderRadius: 5, fontSize: 11 }}>{plan.estimatedTime}</span>
              <span style={{ padding: '3px 10px', background: 'rgba(255,255,255,0.05)', borderRadius: 5, fontSize: 11 }}>{plan.assemblySteps?.length || 0} steps</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={() => setShow3D(!show3D)} style={{ padding: '6px 12px', background: show3D ? 'linear-gradient(135deg, #3B82F6, #8B5CF6)' : 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, color: '#fff', cursor: 'pointer', fontSize: 11 }}>3D View</button>
            <button onClick={onBack} style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, color: '#fff', cursor: 'pointer', fontSize: 11 }}>Edit</button>
          </div>
        </div>
      </div>
      {show3D && <Viewer3D step={asmStep} data={plan.assemblySteps?.[asmStep]} />}
      <div style={{ display: 'flex', gap: 5, marginBottom: 16 }}>
        {[{ id: 'assembly', icon: '🔧', label: 'Assembly' }, { id: 'wiring', icon: '⚡', label: 'Wiring' }, { id: 'code', icon: '💻', label: 'Code' }, { id: 'tests', icon: '✅', label: 'Tests' }].map(t => <button key={t.id} onClick={() => setTab(t.id)} style={{ padding: '8px 14px', background: tab === t.id ? 'rgba(59,130,246,0.15)' : 'transparent', border: tab === t.id ? '1px solid rgba(59,130,246,0.3)' : '1px solid transparent', borderRadius: 6, color: tab === t.id ? '#60A5FA' : '#9CA3AF', cursor: 'pointer', fontSize: 11, fontWeight: tab === t.id ? 600 : 400 }}>{t.icon} {t.label}</button>)}
      </div>
      {tab === 'assembly' && <AssemblyTab steps={plan.assemblySteps || []} curr={asmStep} setCurr={setAsmStep} />}
      {tab === 'wiring' && <WiringTab wiring={plan.wiring || []} pinMap={plan.pinMap || {}} />}
      {tab === 'code' && <CodeTab fw={plan.firmware || {}} />}
      {tab === 'tests' && <TestsTab tests={plan.testChecklist || []} />}
    </div>
  );
}

function MaterialsView({ plan, addPart }) {
  return (
    <div style={{ maxWidth: 850, margin: '0 auto' }}>
      <div style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.1), rgba(6,182,212,0.1))', borderRadius: 14, padding: 20, marginBottom: 20, border: '1px solid rgba(16,185,129,0.2)' }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 6px' }}>{plan.projectName}</h2>
        <p style={{ color: '#9CA3AF', margin: '0 0 14px', fontSize: 13 }}>{plan.summary}</p>
        <div style={{ display: 'flex', gap: 14 }}>
          <div style={{ padding: '10px 14px', background: 'rgba(0,0,0,0.2)', borderRadius: 8 }}><div style={{ fontSize: 9, color: '#6B7280' }}>Min</div><div style={{ fontSize: 18, fontWeight: 700, color: '#10B981' }}>${plan.totalCost?.min?.toFixed(2) || '--'}</div></div>
          <div style={{ padding: '10px 14px', background: 'rgba(0,0,0,0.2)', borderRadius: 8 }}><div style={{ fontSize: 9, color: '#6B7280' }}>Recommended</div><div style={{ fontSize: 18, fontWeight: 700, color: '#3B82F6' }}>${plan.totalCost?.recommended?.toFixed(2) || '--'}</div></div>
        </div>
      </div>
      <h3 style={{ fontSize: 14, fontWeight: 700, margin: '0 0 12px' }}>Shopping List</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {plan.materials?.essential?.length > 0 ? plan.materials.essential.map((m, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 14, background: 'rgba(255,255,255,0.02)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ flex: 1 }}><div style={{ fontSize: 13, fontWeight: 600 }}>{m.name}</div><div style={{ fontSize: 11, color: '#6B7280' }}>{m.purpose}</div></div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#10B981' }}>${m.price?.toFixed(2) || '--'}</div>
            <button onClick={() => addPart({ id: m.name.toLowerCase().replace(/\s+/g, '-'), name: m.name, price: m.price || 0, color: '#666', qty: 1 })} style={{ padding: '5px 10px', background: 'rgba(16,185,129,0.15)', border: 'none', borderRadius: 5, color: '#10B981', cursor: 'pointer', fontSize: 10 }}>+ Add</button>
          </div>
        )) : <div style={{ color: '#6B7280', textAlign: 'center', padding: 24 }}>No materials</div>}
      </div>
    </div>
  );
}

function Viewer3D({ step, data }) {
  const [rot, setRot] = useState({ x: -25, y: 35 });
  const [dragging, setDragging] = useState(false);
  const [lastPos, setLastPos] = useState({ x: 0, y: 0 });
  const project = (x, y, z) => { const rx = rot.x * Math.PI / 180, ry = rot.y * Math.PI / 180; const x1 = x * Math.cos(ry) - z * Math.sin(ry); const z1 = x * Math.sin(ry) + z * Math.cos(ry); const y1 = y * Math.cos(rx) - z1 * Math.sin(rx); return { x: 400 + x1 * 1.8, y: 200 + y1 * 1.8 }; };
  const toRgb = (hex, mult) => { const m = hex.match(/[A-Fa-f0-9]{2}/g); if (!m) return '#666'; return 'rgb(' + Math.round(parseInt(m[0], 16) * mult) + ',' + Math.round(parseInt(m[1], 16) * mult) + ',' + Math.round(parseInt(m[2], 16) * mult) + ')'; };
  const box = (cx, cy, cz, w, h, d, color, label, opacity) => { const v = [project(cx-w/2,cy-h/2,cz-d/2), project(cx+w/2,cy-h/2,cz-d/2), project(cx+w/2,cy+h/2,cz-d/2), project(cx-w/2,cy+h/2,cz-d/2), project(cx-w/2,cy-h/2,cz+d/2), project(cx+w/2,cy-h/2,cz+d/2), project(cx+w/2,cy+h/2,cz+d/2), project(cx-w/2,cy+h/2,cz+d/2)]; return (<g style={{ opacity: opacity || 1, transition: 'all 0.5s' }}><polygon points={v[4].x+','+v[4].y+' '+v[5].x+','+v[5].y+' '+v[6].x+','+v[6].y+' '+v[7].x+','+v[7].y} fill={toRgb(color, 1)} stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" /><polygon points={v[0].x+','+v[0].y+' '+v[1].x+','+v[1].y+' '+v[5].x+','+v[5].y+' '+v[4].x+','+v[4].y} fill={toRgb(color, 0.85)} stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" /><polygon points={v[1].x+','+v[1].y+' '+v[2].x+','+v[2].y+' '+v[6].x+','+v[6].y+' '+v[5].x+','+v[5].y} fill={toRgb(color, 0.7)} stroke="rgba(255,255,255,0.15)" strokeWidth="0.5" />{label && <text x={(v[4].x+v[6].x)/2} y={(v[4].y+v[6].y)/2} fill="#fff" fontSize="8" fontWeight="600" textAnchor="middle">{label}</text>}</g>); };
  return (
    <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: 10, padding: 16, marginBottom: 20, border: '1px solid rgba(255,255,255,0.06)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}><span style={{ fontSize: 13, fontWeight: 600 }}>3D Assembly</span><span style={{ fontSize: 10, color: '#6B7280' }}>Drag to rotate - Step {step + 1}</span></div>
      <svg width="100%" height="340" viewBox="0 0 800 380" style={{ cursor: dragging ? 'grabbing' : 'grab', background: 'radial-gradient(ellipse at center, #1E293B, #0B0F19)', borderRadius: 8 }} onMouseDown={e => { setDragging(true); setLastPos({ x: e.clientX, y: e.clientY }); }} onMouseMove={e => { if (dragging) { setRot(r => ({ x: Math.max(-60, Math.min(60, r.x + (e.clientY - lastPos.y) * 0.4)), y: r.y + (e.clientX - lastPos.x) * 0.4 })); setLastPos({ x: e.clientX, y: e.clientY }); }}} onMouseUp={() => setDragging(false)} onMouseLeave={() => setDragging(false)}>
        {box(0, 50, 0, 140, 8, 80, '#F5F5F0', '', 1)}
        {box(-55, 46, -35, 120, 3, 6, '#EF4444', '', 1)}
        {box(-55, 46, 35, 120, 3, 6, '#3B82F6', '', 1)}
        <g style={{ opacity: step >= 0 ? 1 : 0.2, transition: 'all 0.6s' }}>{box(-40, 18, 0, 55, 14, 38, '#0066CC', 'Arduino', 1)}{box(-40, 11, -14, 14, 7, 12, '#888888', '', 1)}</g>
        <g style={{ opacity: step >= 1 ? 1 : 0.2, transition: 'all 0.6s 0.2s' }}>{box(55, 22, 0, 40, 18, 22, '#00BCD4', 'Sensor', 1)}<circle cx={project(45, 16, 0).x} cy={project(45, 16, 0).y} r="8" fill="#333" stroke="#555" strokeWidth="1" /><circle cx={project(65, 16, 0).x} cy={project(65, 16, 0).y} r="8" fill="#333" stroke="#555" strokeWidth="1" /></g>
        <g style={{ opacity: step >= 2 ? 1 : 0.2, transition: 'all 0.6s 0.4s' }}>{box(0, 22, -50, 35, 20, 28, '#D32F2F', 'Driver', 1)}{box(0, 12, -50, 28, 10, 22, '#212121', '', 1)}</g>
        {step >= 1 && <g><line x1={project(-15, 18, -5).x} y1={project(-15, 18, -5).y} x2={project(35, 22, -5).x} y2={project(35, 22, -5).y} stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" /><line x1={project(-15, 18, 5).x} y1={project(-15, 18, 5).y} x2={project(35, 22, 5).x} y2={project(35, 22, 5).y} stroke="#374151" strokeWidth="2.5" strokeLinecap="round" /><line x1={project(-15, 18, 0).x} y1={project(-15, 18, 0).y} x2={project(35, 22, 0).x} y2={project(35, 22, 0).y} stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" /></g>}
        <text x="20" y="22" fill="#60A5FA" fontSize="11" fontWeight="600">Step {step + 1}</text><text x="20" y="38" fill="#9CA3AF" fontSize="10">{data?.title || 'Assembly'}</text>
      </svg>
    </div>
  );
}

function AssemblyTab({ steps, curr, setCurr }) {
  const s = steps[curr] || {};
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 16 }}>
      <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 10, padding: 12, border: '1px solid rgba(255,255,255,0.06)', maxHeight: 420, overflowY: 'auto' }}>
        {steps.map((st, i) => <button key={i} onClick={() => setCurr(i)} style={{ width: '100%', padding: 9, background: i === curr ? 'rgba(59,130,246,0.15)' : i < curr ? 'rgba(16,185,129,0.08)' : 'transparent', border: i === curr ? '1px solid rgba(59,130,246,0.3)' : '1px solid transparent', borderRadius: 6, cursor: 'pointer', textAlign: 'left', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ width: 20, height: 20, borderRadius: '50%', background: i < curr ? '#10B981' : i === curr ? '#3B82F6' : 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 700, color: '#fff' }}>{i < curr ? '✓' : i + 1}</span><span style={{ fontSize: 10, color: i <= curr ? '#F3F4F6' : '#6B7280' }}>{st.title}</span></button>)}
      </div>
      <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 10, padding: 20, border: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}><span style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>{curr + 1}</span><h3 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>{s.title}</h3></div>
        <p style={{ fontSize: 13, color: '#D1D5DB', lineHeight: 1.6, marginBottom: 16 }}>{s.instruction}</p>
        {s.components?.length > 0 && <div style={{ marginBottom: 14 }}><div style={{ fontSize: 9, color: '#6B7280', marginBottom: 5, textTransform: 'uppercase' }}>Components</div><div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>{s.components.map((c, i) => <span key={i} style={{ padding: '3px 8px', background: 'rgba(59,130,246,0.15)', borderRadius: 4, fontSize: 10, color: '#93C5FD' }}>{c}</span>)}</div></div>}
        {s.checkpoint && <div style={{ padding: 12, background: 'rgba(16,185,129,0.08)', borderRadius: 8, border: '1px solid rgba(16,185,129,0.2)', marginBottom: 10 }}><div style={{ fontSize: 9, color: '#10B981', fontWeight: 700, marginBottom: 3 }}>CHECKPOINT</div><div style={{ fontSize: 11, color: '#6EE7B7' }}>{s.checkpoint}</div></div>}
        {s.debugHint && <div style={{ padding: 12, background: 'rgba(245,158,11,0.08)', borderRadius: 8, border: '1px solid rgba(245,158,11,0.2)' }}><div style={{ fontSize: 9, color: '#F59E0B', fontWeight: 700, marginBottom: 3 }}>IF FAILS</div><div style={{ fontSize: 11, color: '#FCD34D' }}>{s.debugHint}</div></div>}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
          <button onClick={() => setCurr(Math.max(0, curr - 1))} disabled={curr === 0} style={{ padding: '8px 16px', background: curr > 0 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: curr > 0 ? '#fff' : '#6B7280', cursor: curr > 0 ? 'pointer' : 'not-allowed', fontSize: 11 }}>Prev</button>
          <button onClick={() => setCurr(Math.min(steps.length - 1, curr + 1))} disabled={curr >= steps.length - 1} style={{ padding: '8px 16px', background: curr < steps.length - 1 ? 'linear-gradient(135deg, #3B82F6, #6366F1)' : 'rgba(255,255,255,0.02)', border: 'none', borderRadius: 6, color: '#fff', cursor: curr < steps.length - 1 ? 'pointer' : 'not-allowed', fontSize: 11, fontWeight: 600 }}>Next</button>
        </div>
      </div>
    </div>
  );
}

function WiringTab({ wiring, pinMap }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
      <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 10, padding: 16, border: '1px solid rgba(255,255,255,0.06)' }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, margin: '0 0 12px' }}>Connections</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 320, overflowY: 'auto' }}>
          {wiring.length > 0 ? wiring.map((w, i) => <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 10, background: 'rgba(0,0,0,0.2)', borderRadius: 6, borderLeft: '4px solid ' + (WIRE_COLORS[w.wireType] || '#6B7280') }}><div style={{ flex: 1 }}><div style={{ fontSize: 11, fontWeight: 600 }}>{w.from}</div></div><div style={{ width: 24, height: 3, background: WIRE_COLORS[w.wireType] || '#6B7280', borderRadius: 2 }} /><div style={{ flex: 1, textAlign: 'right' }}><div style={{ fontSize: 11, fontWeight: 600 }}>{w.to}</div></div></div>) : <div style={{ color: '#6B7280', fontSize: 11, textAlign: 'center', padding: 16 }}>No wiring</div>}
        </div>
      </div>
      <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 10, padding: 16, border: '1px solid rgba(255,255,255,0.06)' }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, margin: '0 0 12px' }}>Pins</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 5 }}>
          {Object.entries(pinMap).length > 0 ? Object.entries(pinMap).map(([pin, desc]) => <div key={pin} style={{ padding: 8, background: 'rgba(59,130,246,0.08)', borderRadius: 6 }}><div style={{ fontSize: 12, fontWeight: 700, color: '#60A5FA' }}>{pin}</div><div style={{ fontSize: 9, color: '#9CA3AF' }}>{desc}</div></div>) : <div style={{ gridColumn: '1/-1', color: '#6B7280', fontSize: 11, textAlign: 'center', padding: 16 }}>No pins</div>}
        </div>
      </div>
    </div>
  );
}

function CodeTab({ fw }) {
  const [copied, setCopied] = useState(false);
  const copy = () => { navigator.clipboard.writeText(fw.code || ''); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const download = () => { const b = new Blob([fw.code || ''], { type: 'text/plain' }); const u = URL.createObjectURL(b); const a = document.createElement('a'); a.href = u; a.download = fw.filename || 'sketch.ino'; a.click(); URL.revokeObjectURL(u); };
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, margin: 0 }}>{fw.filename || 'sketch.ino'}</h3>
        <div style={{ display: 'flex', gap: 6 }}>
          <button onClick={copy} style={{ padding: '6px 12px', background: copied ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: copied ? '#10B981' : '#fff', cursor: 'pointer', fontSize: 10 }}>{copied ? 'Copied!' : 'Copy'}</button>
          <button onClick={download} style={{ padding: '6px 12px', background: 'linear-gradient(135deg, #3B82F6, #6366F1)', border: 'none', borderRadius: 6, color: '#fff', cursor: 'pointer', fontSize: 10, fontWeight: 600 }}>Download</button>
        </div>
      </div>
      {fw.libraries?.length > 0 && <div style={{ padding: 10, background: 'rgba(245,158,11,0.08)', borderRadius: 8, marginBottom: 12, border: '1px solid rgba(245,158,11,0.15)' }}><div style={{ fontSize: 9, color: '#F59E0B', fontWeight: 600, marginBottom: 4 }}>Libraries</div><div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{fw.libraries.map((l, i) => <span key={i} style={{ padding: '2px 6px', background: 'rgba(245,158,11,0.15)', borderRadius: 4, fontSize: 9, color: '#FCD34D' }}>{l}</span>)}</div></div>}
      <div style={{ background: '#0D1117', borderRadius: 8, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#EF4444' }} /><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#F59E0B' }} /><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#10B981' }} /></div>
        <pre style={{ margin: 0, padding: 14, fontSize: 11, lineHeight: 1.5, color: '#E6EDF3', overflow: 'auto', maxHeight: 360, fontFamily: 'monospace' }}><code>{fw.code || '// No code'}</code></pre>
      </div>
    </div>
  );
}

function TestsTab({ tests }) {
  const [done, setDone] = useState({});
  const toggle = i => setDone(d => ({ ...d, [i]: !d[i] }));
  const pct = tests.length ? Object.values(done).filter(Boolean).length / tests.length * 100 : 0;
  return (
    <div>
      <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: 10, padding: 14, marginBottom: 14, border: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}><h3 style={{ fontSize: 13, fontWeight: 700, margin: 0 }}>Checklist</h3><span style={{ padding: '3px 8px', background: pct === 100 ? 'rgba(16,185,129,0.15)' : 'rgba(59,130,246,0.15)', borderRadius: 8, fontSize: 10, color: pct === 100 ? '#10B981' : '#60A5FA', fontWeight: 600 }}>{Object.values(done).filter(Boolean).length}/{tests.length}</span></div>
        <div style={{ height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2 }}><div style={{ width: pct + '%', height: '100%', background: pct === 100 ? '#10B981' : 'linear-gradient(90deg, #3B82F6, #8B5CF6)', transition: 'width 0.3s' }} /></div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {tests.length > 0 ? tests.map((t, i) => <div key={i} onClick={() => toggle(i)} style={{ padding: 14, background: done[i] ? 'rgba(16,185,129,0.08)' : 'rgba(255,255,255,0.02)', borderRadius: 8, border: done[i] ? '1px solid rgba(16,185,129,0.2)' : '1px solid rgba(255,255,255,0.06)', cursor: 'pointer' }}><div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}><div style={{ width: 20, height: 20, borderRadius: '50%', background: done[i] ? '#10B981' : 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#fff' }}>{done[i] ? '✓' : i + 1}</div><div style={{ flex: 1 }}><div style={{ fontSize: 12, fontWeight: 600, marginBottom: 3, textDecoration: done[i] ? 'line-through' : 'none', opacity: done[i] ? 0.7 : 1 }}>{t.test}</div><div style={{ fontSize: 10, color: '#10B981', marginBottom: 5 }}>Expected: {t.expected}</div><div style={{ padding: '5px 8px', background: 'rgba(239,68,68,0.08)', borderRadius: 4, fontSize: 9, color: '#FCA5A5' }}>If fails: {t.ifFails}</div></div></div></div>) : <div style={{ color: '#6B7280', textAlign: 'center', padding: 24 }}>No tests</div>}
      </div>
      {pct === 100 && <div style={{ marginTop: 14, padding: 18, background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(59,130,246,0.15))', borderRadius: 10, textAlign: 'center', border: '1px solid rgba(16,185,129,0.2)' }}><div style={{ fontSize: 32, marginBottom: 6 }}>🎉</div><h3 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>All Tests Passed!</h3></div>}
    </div>
  );
}

function AgentPanel({ show, setShow, msgs, input, setInput, onSend, thinking }) {
  const bottomRef = useRef(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);
  return (
    <React.Fragment>
      <button onClick={() => setShow(!show)} style={{ position: 'fixed', right: show ? 350 : 14, bottom: 14, width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 18, boxShadow: '0 4px 16px rgba(59,130,246,0.4)', zIndex: 101, transition: 'right 0.3s' }}>{show ? '→' : '🤖'}</button>
      <div style={{ position: 'fixed', right: 0, top: 0, bottom: 0, width: 340, background: 'rgba(11,15,25,0.98)', borderLeft: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', zIndex: 100, transform: show ? 'translateX(0)' : 'translateX(100%)', transition: 'transform 0.3s' }}>
        <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: 10 }}><div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🤖</div><div><div style={{ fontSize: 13, fontWeight: 700 }}>Build Assistant</div><div style={{ fontSize: 10, color: '#10B981' }}>AI Powered</div></div></div>
        <div style={{ flex: 1, overflowY: 'auto', padding: 14 }}>
          {msgs.map((m, i) => <div key={i} style={{ marginBottom: 10, display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}><div style={{ maxWidth: '85%', padding: 10, borderRadius: 10, background: m.role === 'user' ? 'linear-gradient(135deg, #3B82F6, #6366F1)' : 'rgba(255,255,255,0.05)', borderBottomRightRadius: m.role === 'user' ? 4 : 10, borderBottomLeftRadius: m.role === 'user' ? 10 : 4 }}><div style={{ fontSize: 12, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{m.text}</div></div></div>)}
          {thinking && <div style={{ display: 'flex', gap: 4, padding: 10 }}><span style={{ width: 7, height: 7, borderRadius: '50%', background: '#3B82F6', animation: 'pulse 1s infinite' }} /><span style={{ width: 7, height: 7, borderRadius: '50%', background: '#3B82F6', animation: 'pulse 1s infinite 0.2s' }} /><span style={{ width: 7, height: 7, borderRadius: '50%', background: '#3B82F6', animation: 'pulse 1s infinite 0.4s' }} /><style>{`@keyframes pulse { 0%, 100% { opacity: 0.3; } 50% { opacity: 1; } }`}</style></div>}
          <div ref={bottomRef} />
        </div>
        <div style={{ padding: 14, borderTop: '1px solid rgba(255,255,255,0.06)' }}><div style={{ display: 'flex', gap: 6 }}><input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && onSend()} placeholder="Ask anything..." style={{ flex: 1, padding: 10, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, color: '#fff', fontSize: 12 }} /><button onClick={onSend} style={{ padding: '10px 14px', background: 'linear-gradient(135deg, #3B82F6, #6366F1)', border: 'none', borderRadius: 8, color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>↑</button></div></div>
      </div>
    </React.Fragment>
  );
}

function Modal({ onClose, children }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }} onClick={onClose}>
      <div style={{ background: '#1F2937', borderRadius: 14, padding: 24, width: 400, maxWidth: '90%', border: '1px solid rgba(255,255,255,0.1)' }} onClick={e => e.stopPropagation()}>
        {children}
        <button onClick={onClose} style={{ width: '100%', marginTop: 14, padding: 10, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6, color: '#fff', cursor: 'pointer', fontSize: 12 }}>Close</button>
      </div>
    </div>
  );
}

export default App;
