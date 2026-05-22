// =============================================
// MediScan AI — Health Triage Assistant
// App Logic — Multi-Agent Pipeline Demo
// =============================================

// ---- Drag & Drop Upload ----
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const previewImage = document.getElementById('previewImage');
const uploadContent = document.getElementById('uploadContent');

['dragenter', 'dragover'].forEach(evt => {
    uploadArea.addEventListener(evt, e => { e.preventDefault(); uploadArea.classList.add('dragover'); });
});
['dragleave', 'drop'].forEach(evt => {
    uploadArea.addEventListener(evt, e => { e.preventDefault(); uploadArea.classList.remove('dragover'); });
});
uploadArea.addEventListener('drop', e => {
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        fileInput.files = e.dataTransfer.files;
        showPreview(file);
    }
});

function handleImageUpload(event) {
    const file = event.target.files[0];
    if (file) showPreview(file);
}

function showPreview(file) {
    const reader = new FileReader();
    reader.onload = e => {
        previewImage.src = e.target.result;
        previewImage.classList.remove('hidden');
        uploadContent.classList.add('hidden');
        uploadArea.classList.add('has-image');
    };
    reader.readAsDataURL(file);
}

// ---- Mobile Menu ----
function toggleMenu() {
    document.querySelector('.nav-links').classList.toggle('active');
}

// ---- Sample Data for Demo ----
const sampleConditions = [
    {
        image: null,
        symptoms: "Red, itchy rash on inner forearm for 3 days. Slightly raised bumps, no fever, no known allergies. Worsening slightly.",
        age: 32, gender: "female", duration: "days",
        vision: {
            findings: [
                "Erythematous papular rash on ventral forearm",
                "Multiple small (2-4mm) raised papules with surrounding erythema",
                "Distribution: clustered, linear pattern suggesting contact dermatitis",
                "No vesicles, pustules, or excoriation marks observed",
                "Skin appears mildly edematous in affected area"
            ],
            affectedArea: "Left inner forearm, ~8cm x 5cm area",
            characteristics: "Papular, erythematous, non-vesicular"
        },
        diagnoses: [
            { name: "Allergic Contact Dermatitis", detail: "Reaction to allergen (jewelry, soap, plant)", confidence: 72 },
            { name: "Irritant Contact Dermatitis", detail: "Chemical or physical irritant exposure", confidence: 18 },
            { name: "Atopic Dermatitis (Eczema)", detail: "Chronic inflammatory skin condition flare", confidence: 7 },
            { name: "Nummular Dermatitis", detail: "Coin-shaped eczema patches", confidence: 3 }
        ],
        triage: {
            urgency: "non-urgent",
            specialty: "Dermatologist",
            nextSteps: [
                "Apply cold compress to reduce inflammation",
                "Avoid suspected irritant/allergen",
                "OTC hydrocortisone 1% cream twice daily for 7 days",
                "Oral antihistamine (cetirizine 10mg) for itching",
                "See dermatologist if no improvement in 5-7 days"
            ],
            redFlags: "Seek immediate care if: rapid spreading, fever, blistering, difficulty breathing"
        },
        briefing: "Based on visual analysis of the affected area and symptom correlation, the most likely diagnosis is allergic contact dermatitis with 72% confidence. The papular, erythematous rash in a clustered, linear distribution on the inner forearm is highly consistent with an allergic reaction to a topical irritant. This is classified as non-urgent. Recommended actions include avoiding the suspected allergen, applying over-the-counter hydrocortisone cream, and taking an oral antihistamine for itch relief. If symptoms do not improve within 5 to 7 days, a dermatologist consultation is recommended."
    },
    {
        image: null,
        symptoms: "Persistent dry cough for 2 weeks, mild chest tightness, no fever, slight fatigue. Non-smoker.",
        age: 45, gender: "male", duration: "weeks",
        vision: {
            findings: [
                "No visible external abnormalities detected",
                "Patient appears well-nourished, normal body habitus",
                "No visible respiratory distress at rest",
                "No cyanosis or pallor observed",
                "Mild periorbital dark circles suggesting fatigue"
            ],
            affectedArea: "Respiratory system (internal, not visible)",
            characteristics: "Non-visual complaint requiring auscultation/imaging"
        },
        diagnoses: [
            { name: "Post-viral Cough", detail: "Lingering cough after respiratory infection", confidence: 45 },
            { name: "Allergic Asthma", detail: "Airway inflammation from allergen exposure", confidence: 25 },
            { name: "Gastroesophageal Reflux", detail: "Acid reflux triggering cough reflex", confidence: 15 },
            { name: "Bronchitis", detail: "Inflammation of bronchial tubes", confidence: 10 },
            { name: "Early-stage Pneumonia", detail: "Lung infection requiring imaging to rule out", confidence: 5 }
        ],
        triage: {
            urgency: "urgent",
            specialty: "Pulmonologist / General Practitioner",
            nextSteps: [
                "Chest X-ray to rule out pneumonia or structural issues",
                "Spirometry test if asthma suspected",
                "Trial of proton pump inhibitor if GERD suspected",
                "Keep symptom diary (timing, triggers, severity)",
                "Avoid irritants: smoke, dust, strong fragrances"
            ],
            redFlags: "Seek emergency care if: coughing blood, severe chest pain, high fever, breathing difficulty"
        },
        briefing: "Based on symptom analysis of a persistent 2-week dry cough with chest tightness in a 45-year-old non-smoking male, the leading diagnosis is post-viral cough at 45% confidence, followed by allergic asthma at 25%. The absence of fever makes infectious causes less likely but does not rule them out. This case is classified as urgent. A chest X-ray is strongly recommended to rule out pneumonia or structural abnormalities. If symptoms worsen or bloody sputum appears, seek emergency care immediately."
    }
];

// ---- Analysis Pipeline ----
let isAnalyzing = false;

async function runAnalysis() {
    if (isAnalyzing) return;

    const symptoms = document.getElementById('symptomInput').value.trim();
    if (!symptoms) {
        alert('Please describe your symptoms first.');
        return;
    }

    isAnalyzing = true;
    const btn = document.getElementById('analyzeBtn');
    btn.disabled = true;
    btn.classList.add('loading');
    btn.innerHTML = '<span class="btn-icon">⏳</span><span>Analyzing...</span>';

    // Reset pipeline
    ['step-vision', 'step-diagnosis', 'step-triage', 'step-voice'].forEach(id => {
        const el = document.getElementById(id);
        el.className = 'pipeline-step';
        el.querySelector('.step-status').textContent = '⏳';
    });

    document.getElementById('agentStatus').textContent = 'Running';
    document.getElementById('agentStatus').style.background = 'rgba(245, 158, 11, 0.15)';
    document.getElementById('agentStatus').style.color = '#f59e0b';

    // Pick sample data based on keywords
    const hasImage = previewImage.src && !previewImage.classList.contains('hidden');
    const isDermatology = symptoms.toLowerCase().match(/rash|skin|itch|bump|red|spot|acne|wound|burn|blister/);
    const data = isDermatology ? sampleConditions[0] : sampleConditions[1];

    // Fill in patient data if empty
    const age = document.getElementById('ageInput').value || data.age;
    const gender = document.getElementById('genderInput').value || data.gender;
    const duration = document.getElementById('durationInput').value || data.duration;

    // Step 1: Vision Analysis
    await runStep('step-vision', 2000, data.vision);

    // Step 2: Diagnostic Reasoning
    await runStep('step-diagnosis', 2500, data.diagnoses);

    // Step 3: Triage & Routing
    await runStep('step-triage', 1500, data.triage);

    // Step 4: Voice Briefing
    await runStep('step-voice', 1000, data.briefing);

    // Render final results
    renderResults(data, age, gender, duration);

    // Reset button
    btn.disabled = false;
    btn.classList.remove('loading');
    btn.innerHTML = '<span class="btn-icon">🔬</span><span>Run Multi-Agent Analysis</span>';
    isAnalyzing = false;

    document.getElementById('agentStatus').textContent = 'Complete';
    document.getElementById('agentStatus').style.background = 'rgba(16, 185, 129, 0.15)';
    document.getElementById('agentStatus').style.color = '#10b981';
}

async function runStep(stepId, delay, result) {
    const el = document.getElementById(stepId);
    el.classList.add('active');
    el.querySelector('.step-status').textContent = '⚡';
    await sleep(delay);
    el.classList.remove('active');
    el.classList.add('done');
    el.querySelector('.step-status').textContent = '✅';
    return result;
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ---- Render Results ----
function renderResults(data, age, gender, duration) {
    const container = document.getElementById('resultsContent');

    const urgencyClass = data.triage.urgency === 'emergency' ? 'severity-emergency' :
                         data.triage.urgency === 'urgent' ? 'severity-urgent' : 'severity-non-urgent';
    const urgencyIcon = data.triage.urgency === 'emergency' ? '🚨' :
                        data.triage.urgency === 'urgent' ? '⚠️' : '✅';
    const urgencyLabel = data.triage.urgency === 'emergency' ? 'EMERGENCY' :
                         data.triage.urgency === 'urgent' ? 'URGENT' : 'NON-URGENT';

    container.innerHTML = `
        <!-- Triage Summary -->
        <div class="result-card">
            <h4>🏥 Triage Assessment</h4>
            <div style="display:flex;align-items:center;gap:16px;margin-bottom:12px;flex-wrap:wrap;">
                <span class="severity-badge ${urgencyClass}">${urgencyIcon} ${urgencyLabel}</span>
                <span style="font-size:13px;color:var(--text-secondary);">
                    <strong>Specialty:</strong> ${data.triage.specialty}
                </span>
            </div>
            <div style="font-size:13px;color:var(--text-muted);margin-bottom:8px;">
                Patient: ${age}y/o ${gender}, Duration: ${duration}
            </div>
        </div>

        <!-- Vision Findings -->
        <div class="result-card">
            <h4>👁️ Vision Analysis <span style="font-size:11px;color:var(--text-muted);font-weight:400;">mimo-v2.5</span></h4>
            <div style="font-size:12px;color:var(--accent-cyan);margin-bottom:8px;">
                📍 ${data.vision.affectedArea}
            </div>
            <ul class="findings-list">
                ${data.vision.findings.map(f => `<li>${f}</li>`).join('')}
            </ul>
            <div style="margin-top:10px;font-size:12px;color:var(--text-muted);">
                <strong>Characteristics:</strong> ${data.vision.characteristics}
            </div>
        </div>

        <!-- Differential Diagnosis -->
        <div class="result-card">
            <h4>🧠 Differential Diagnosis <span style="font-size:11px;color:var(--text-muted);font-weight:400;">mimo-v2.5-pro</span></h4>
            ${data.diagnoses.map((d, i) => `
                <div class="diagnosis-item">
                    <div class="diagnosis-rank">${i + 1}</div>
                    <div class="diagnosis-info">
                        <div class="diagnosis-name">${d.name}</div>
                        <div class="diagnosis-detail">${d.detail}</div>
                    </div>
                    <div class="confidence-bar">
                        <div class="confidence-fill" style="width:${d.confidence}%"></div>
                    </div>
                    <div class="confidence-val">${d.confidence}%</div>
                </div>
            `).join('')}
        </div>

        <!-- Recommendations -->
        <div class="result-card">
            <h4>📋 Recommended Actions</h4>
            <ul class="findings-list">
                ${data.triage.nextSteps.map(s => `<li>${s}</li>`).join('')}
            </ul>
            <div style="margin-top:12px;padding:10px 14px;border-radius:8px;background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.15);font-size:12px;">
                <strong style="color:var(--accent-orange);">⚠️ Red Flags:</strong>
                <span style="color:var(--text-secondary);"> ${data.triage.redFlags}</span>
            </div>
        </div>

        <!-- Voice Briefing -->
        <div class="result-card">
            <h4>🎙️ Voice Briefing <span style="font-size:11px;color:var(--text-muted);font-weight:400;">mimo-v2.5-tts</span></h4>
            <div class="voice-player">
                <button class="play-btn" onclick="toggleVoice(this)">▶</button>
                <div class="voice-wave">
                    ${Array(30).fill(0).map((_, i) => `
                        <div class="wave-bar" style="animation-delay:${i * 0.05}s;height:${4 + Math.random() * 16}px;"></div>
                    `).join('')}
                </div>
                <span style="font-size:12px;color:var(--text-muted);">0:42</span>
            </div>
            <p style="margin-top:12px;font-size:13px;color:var(--text-secondary);line-height:1.6;">
                ${data.briefing}
            </p>
        </div>

        <!-- Disclaimer -->
        <div style="padding:12px 16px;border-radius:8px;background:rgba(239,68,68,0.05);border:1px solid rgba(239,68,68,0.1);font-size:12px;color:var(--text-muted);text-align:center;">
            ⚠️ This is an AI-generated assessment for informational purposes only. Always consult a qualified healthcare professional for medical decisions.
        </div>
    `;

    // Animate confidence bars
    setTimeout(() => {
        document.querySelectorAll('.confidence-fill').forEach(el => {
            el.style.width = el.style.width; // trigger reflow
        });
    }, 100);
}

function toggleVoice(btn) {
    const isPlaying = btn.textContent === '⏸';
    btn.textContent = isPlaying ? '▶' : '⏸';
    if (!isPlaying) {
        // Simulate playing then stop after 5s
        setTimeout(() => { btn.textContent = '▶'; }, 5000);
    }
}

// ---- Smooth scroll for nav links ----
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            document.querySelector('.nav-links').classList.remove('active');
        }
    });
});

// ---- Navbar scroll effect ----
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.style.borderBottomColor = 'rgba(14, 165, 233, 0.1)';
    } else {
        navbar.style.borderBottomColor = 'var(--border)';
    }
});

// ---- Intersection Observer for animations ----
const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.querySelectorAll('.agent-card, .arch-layer, .tech-item').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

console.log('🩺 MediScan AI loaded — Powered by Xiaomi MiMo V2.5');
console.log('   Vision: mimo-v2.5 | Reasoning: mimo-v2.5-pro | TTS: mimo-v2.5-tts');
