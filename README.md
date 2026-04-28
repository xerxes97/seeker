# Job Offer Detector

Chrome extension that detects job offers in social media feeds (LinkedIn) and visually enhances them with match scores and missing skills.

## Estructura

```
extension/
├── manifest.json       → Configuración Manifest V3
├── contentScript.js     → Entry point principal
├── extractor.js       → Detección y extracción de DOM
├── filter.js          → Filtro por keywords
├── api.js             → Comunicación con backend
├── ui.js              → Overlays y highlight
├── styles.css         → Estilos inyectados
└── icons/             → Iconos SVG
```

## Instalación (2 minutos)

1. Abre Chrome y ve a `chrome://extensions/`
2. Activa **Modo desarrollador** (esquina superior derecha)
3. Click en **Cargar extensión sin empaquetar**
4. Selecciona la carpeta `extension`
5. Verás el icono 💼 en la barra de herramientas

## Funcionalidades

- **Detección automática** de posts en el feed de LinkedIn
- **Filtro por keywords** (hiring, job, vacancy, etc.)
- **Comunicación con API** (localhost:3000)
- **Highlight visual** con gradiente indigo
- **Overlay interactivo** con:
  - Position y Company
  - Match score (0-100%)
  - Missing skills
- ** Soporte infinite scroll** con MutationObserver
- **Modo offline** con detección local simulada

## Configuración

Edita `filter.js` para cambiar keywords:

```js
const KEYWORDS = [
  "hiring", "job", "vacancy",
  "we are looking", "opening"
];
```

Edita `api.js` para cambiar API URL:

```js
const API_BASE_URL = 'http://localhost:3000';
```

## Webs Objetivo

- linkedin.com/feed
- linkedin.com/jobs
- linkedin.com/messaging

## API Contract

**POST /posts**

Request:
```json
{
  "postId": "string",
  "text": "string",
  "images": ["string"]
}
```

Response:
```json
{
  "isJobOffer": true,
  "confidence": 0.9,
  "data": {
    "position": "string",
    "company": "string",
    "skills": ["string"],
    "location": "string"
  },
  "score": 0.75,
  "missingSkills": ["string"]
}
```

## Troubleshooting

- **No detecta posts:** Verifica que estás en linkedin.com/feed
- **Sin overlay:** Abre DevTools (F12) → Console para ver logs
- **API error:** Asegúrate que el backend está corriendo en localhost:3000

## Limpiar memoria

Abre DevTools y ejecuta:
```js
window.dispatchEvent(new Event('job-detector-reset'));
```