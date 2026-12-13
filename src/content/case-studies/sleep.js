// Source-verified case study for SleepSense AI (github.com/hemnath-gokul/SleepSense_AI).
export default {
  id: 'sleep',
  title: 'SleepSense AI',
  subtitle: 'EEG Sleep-Stage Classification & AI Report Prototype',

  // Source: ml/api.py, backend/server.js, frontend/src/pages/Upload.jsx
  overview:
    'SleepSense AI is a three-tier academic prototype that accepts PyTorch EEG recording (.pt) files, extracts frequency-domain features, classifies 3-second epochs into five sleep stages (Wake, N1, N2, N3, REM) using a CNN-LSTM model, generates plain-text sleep summaries via Gemini, and stores saved reports in MongoDB.',

  // Source: frontend/src/pages/Upload.jsx:299-306, ml/api.py:129-177
  problemStatement:
    'Raw multi-epoch EEG tensor files are opaque to inspect manually; this project pairs signal preprocessing and sequence classification with interactive waveform playback and natural-language summaries inside one web dashboard.',

  // Source: ml/api.py:25-93, 212-307, frontend/src/pages/Upload.jsx:39-46
  objectives: [
    'Filter and standardize 3-second EEG segments (3000 samples at 1000 Hz) before sequence inference.',
    'Classify each epoch into Wake, N1, N2, N3, or REM stages using a PyTorch 1D-CNN + LSTM model.',
    'Render epoch waveform playback, stage-timeline charts, and Gemini-generated summaries in a React dashboard.',
    'Persist uploaded metadata and generated sleep reports to MongoDB via a Node/Express API.',
  ],

  // Source: frontend/src/pages/Upload.jsx:103-199, 565-785, backend/controllers/*
  functionalRequirements: [
    'Upload .pt EEG trial files from React dropzone with drag-and-drop and pagination parameters.',
    'Compute stage counts, minutes per stage, and a 5-stage hypnogram timeline across 20-epoch pages.',
    'Interactive 3-second epoch scrubber/player showing the raw 3000-sample EEG waveform per stage.',
    'Generate and copy an AI sleep report using Gemini (gemini-2.5-flash) and save/delete entries per user.',
  ],

  // Source: ml/requirements.txt, ml/api.py, backend/package.json, frontend/package.json, docker-compose.yml
  stack: [
    { layer: 'ML Service', items: ['Python', 'FastAPI', 'PyTorch (CNN-LSTM)', 'SciPy', 'PyWavelets', 'scikit-learn', 'NumPy', 'Gemini API'] },
    { layer: 'Backend API', items: ['Node.js', 'Express', 'Mongoose', 'MongoDB', 'Multer'] },
    { layer: 'Frontend', items: ['React', 'Vite', 'Tailwind CSS', 'Recharts', 'Axios'] },
    { layer: 'Containers', items: ['Docker Compose', 'Nginx'] },
  ],

  // Source: Prompt §12 + ml/api.py:151-306 + backend/server.js + frontend/src/pages/Upload.jsx
  architecture: {
    title: 'SleepSense AI End-to-End Inference & Report Pipeline',
    summary:
      'EEG .pt file upload passes through FastAPI signal processing (bandpass filter, FFT, normalization) and CNN-LSTM inference into 5 sleep stage classes, aggregated metrics, Gemini plain-text report generation, and the React + Express + MongoDB interface.',
    nodes: [
      { id: 'eeg', label: 'EEG Input (.pt)', detail: '3000 samples @ 1000 Hz', col: 0, row: 0 },
      { id: 'sig', label: 'Signal Processing', detail: '0.5–50 Hz Bandpass + FFT', col: 1, row: 0 },
      { id: 'dl', label: 'Deep Learning', detail: 'CNN-LSTM (PyTorch)', col: 2, row: 0, tone: 'accent' },
      { id: 'stage', label: 'Sleep Classification', detail: 'Wake, N1, N2, N3, REM', col: 3, row: 0 },
      { id: 'met', label: 'Sleep Metrics', detail: 'Stage duration & index', col: 3, row: 1 },
      { id: 'rep', label: 'AI Report', detail: 'Gemini 2.5 Flash', col: 2, row: 1, tone: 'accent' },
      { id: 'ui', label: 'Application UI', detail: 'React + Express + MongoDB', col: 1, row: 1 },
    ],
    edges: [
      ['eeg', 'sig', 'Tensor'],
      ['sig', 'dl', 'Scaled'],
      ['dl', 'stage', 'Argmax'],
      ['stage', 'met', 'Counts'],
      ['met', 'rep', 'Stages'],
      ['rep', 'ui', 'Report'],
    ],
  },

  // Source: ml/api.py:123-243, 260-307, frontend/src/pages/Upload.jsx:123-189
  workflow: [
    'Frontend submits the selected .pt file in parallel to FastAPI (/predict-upload) and Express (/upload).',
    'FastAPI applies a 4th-order Butterworth bandpass filter (0.5–50 Hz), FFT magnitude, and StandardScaler normalization per page.',
    'CNN_LSTM (Conv1d -> MaxPool1d -> LSTM -> Linear layers) scores each epoch into Wake (0), N1 (1), N2 (2), N3 (3), or REM (4).',
    'React renders the epoch metrics and calls /generate_sleep_report, then persists path, report, and computed score via POST /files/create.',
  ],

  // Source: backend/models/userModel.js, backend/models/fileModel.js
  databaseDesign: [
    'MongoDB stores User documents (name, email, password, ObjectId references to files) and File documents (path, report text, sleepRating).',
    'Note: no database indexing or password hashing is currently implemented on the prototype User schema.',
  ],

  // Source: ml/api.py:114-260, backend/server.js:28-58, backend/routes/*
  apiArchitecture: [
    'FastAPI ML Service: GET /health, POST /predict, POST /predict-upload, POST /generate_sleep_report.',
    'Node/Express API: /user/* (register, login, single user), /files/* (create, delete), POST /upload, GET /health.',
  ],

  // Source: ml/api.py:133-155, frontend/src/pages/Upload.jsx:228-257
  challenges: [
    'Long overnight recordings exceed comfortable single-response JSON waveform payloads when returning 3,000 samples per epoch.',
    'Separating synchronous ML inference and LLM report generation so model outputs render even if GEMINI_API_KEY is absent or fails.',
  ],

  // Source: ml/api.py:123-150, 262-267, frontend/src/pages/Upload.jsx:150-174
  solutions: [
    'Added page and page_size slicing in _run_prediction so frontend charts and inference operate over bounded trial pages.',
    'Decoupled /predict-upload from /generate_sleep_report in Upload.jsx, surfacing a warning banner if Gemini fails while preserving classification charts.',
  ],

  // Source: repository inspection of SleepSense_AI (no test directories or CI workflows present)
  testing: [
    'No automated unit or integration test suite exists in the repository.',
    'Verified locally by inspection of model weight loading (cnn_lstm_model_weights.pth with weights_only=True), FastAPI endpoints, and Docker Compose service wiring.',
  ],

  // Source: ml/api.py:221, 238, backend/controllers/userController.js:19-68, fileController.js
  limitations: [
    'Learning prototype only — not clinically validated, not a medical device, and no training dataset or benchmark accuracy figures are published in the repository.',
    'Security issues present in the current public repo (flagged for remediation before deployment): plaintext password storage and exposure in /user responses, unauthenticated /user and /files routes, torch.load(..., weights_only=False) on user-uploaded .pt files, and unrestricted local file_path reads in /predict.',
    'No public live deployment is currently hosted.',
  ],

  futureEnhancements: [
    'Hash passwords with bcrypt, enforce JWT authorization on user/file routes, and remove arbitrary filesystem /predict inputs.',
    'Replace pickled .pt tensor uploads with safetensors/NumPy arrays loaded safely and add pytest + API integration tests.',
    'Evaluate and publish confusion matrices and macro-F1 scores on a documented public polysomnography split.',
  ],

  // Source: src/utils/constants.js:99
  links: {
    github: 'https://github.com/hemnath-gokul/SleepSense_AI',
  },
}
