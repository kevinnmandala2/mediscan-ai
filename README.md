# 🩺 MediScan AI — Health Triage Assistant

> AI-Powered Health Triage & Diagnosis using Xiaomi MiMo V2.5 Multimodal AI

## Overview

MediScan AI is a multi-agent medical triage system that combines **vision analysis**, **deep reasoning**, and **voice synthesis** to provide instant health assessments. Upload a medical image, describe symptoms, and get AI-powered triage with diagnosis, urgency level, and specialist routing.

## 🤖 Multi-Agent Pipeline

| Agent | Model | Role |
|-------|-------|------|
| 👁️ Vision Analyzer | `mimo-v2.5` | Multimodal image analysis — identifies lesions, rashes, discoloration |
| 🧠 Diagnostic Reasoner | `mimo-v2.5-pro` | Chain-of-thought differential diagnosis with confidence scoring |
| 🏥 Triage Router | `mimo-v2.5-pro` | Urgency classification (Emergency/Urgent/Non-Urgent) + specialty routing |
| 🎙️ Voice Briefing | `mimo-v2.5-tts` | Natural voice summary of complete triage report |

## ✨ Features

- **📸 Image Upload** — Drag & drop medical images (skin conditions, wounds, rashes)
- **📝 Symptom Input** — Natural language symptom description
- **👤 Patient Context** — Age, gender, duration, medical history
- **🔬 Multi-Agent Analysis** — 4-stage AI pipeline visualization
- **📊 Diagnosis Dashboard** — Ranked differential diagnoses with confidence %
- **🏥 Triage Assessment** — Urgency level + specialist recommendation
- **🎙️ Voice Briefing** — Audio summary of findings (MiMo TTS)
- **📱 Responsive Design** — Works on desktop and mobile

## 🛠️ Tech Stack

- **AI Engine**: Xiaomi MiMo V2.5 (Vision, Pro, TTS)
- **Frontend**: Vanilla JavaScript + CSS3
- **Design**: Dark medical theme with gradient accents
- **Deployment**: Vercel (static)
- **Fonts**: Inter + JetBrains Mono

## 🚀 Quick Start

```bash
# Clone
git clone https://github.com/takeairdrop/mediscan-ai.git
cd mediscan-ai

# Serve locally
python3 -m http.server 8080
# Open http://localhost:8080
```

## 🔗 Links

- [MiMo Platform](https://platform.xiaomimimo.com) — API documentation
- [MiMo AI Studio](https://aistudio.xiaomimimo.com) — Model playground
- [Orbit 100T Program](https://100t.xiaomimimo.com) — Free token application

## 📐 Architecture

```
Input Layer          Processing Layer (MiMo V2.5)       Output Layer
┌──────────┐    ┌─────────────────────────────┐    ┌───────────────┐
│ 📸 Image │───▶│ 👁️ Vision Agent (mimo-v2.5) │───▶│ 📊 Diagnosis  │
│ 📝 Text  │───▶│ 🧠 Reasoning (mimo-v2.5-pro)│───▶│ 🚨 Urgency    │
│ 👤 Data  │───▶│ 🏥 Triage   (mimo-v2.5-pro)│───▶│ 🎙️ Voice     │
└──────────┘    └─────────────────────────────┘    └───────────────┘
```

## ⚠️ Disclaimer

This is a **research demo** for showcasing AI capabilities. It is NOT a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider for medical decisions.

## 📄 License

MIT License — Built for Xiaomi MiMo Orbit 100T Token Program
