// Source-verified case study for Pedestrian Detection (github.com/hemnath-gokul/hog-pedestrian-detection).
export default {
  id: 'pedestrians',
  title: 'Pedestrian Detection',
  subtitle: 'From-Scratch NumPy HOG + Linear SVM Detector',

  // Source: README.md:3-7
  overview:
    'A classical computer-vision pedestrian detector implementing Histogram of Oriented Gradients (Dalal & Triggs, 2005) from scratch in NumPy, trained with a LinearSVC and 3 rounds of hard negative mining, and benchmarked on the Penn-Fudan pedestrian dataset against OpenCV’s pretrained HOG detector.',

  // Source: README.md:76-81, 16-36
  problemStatement:
    'Extracting a 3,780-element HOG descriptor independently for thousands of overlapping sliding windows per pyramid scale is too slow in pure Python, while naive random negatives produce frequent false positives on street backgrounds.',

  // Source: README.md:50-90
  objectives: [
    'Implement centered gradients, 9-bin unsigned orientation histograms, and 2×2 L2-Hys block normalization directly in NumPy.',
    'Verify descriptor correctness against scikit-image and quantify the gain from hard negative mining.',
    'Accelerate multi-scale sliding-window scoring by evaluating HOG once per pyramid level.',
    'Compare AP@0.5, log-average miss rate, and inference latency against OpenCV’s pretrained INRIA detector under one evaluation protocol.',
  ],

  // Source: README.md:99-122, src/pedhog/*
  functionalRequirements: [
    'CLI scripts for dataset download, training (with configurable mining rounds), evaluation, detection on images/videos, and HOG/weight visualization.',
    'Library API (HOGPedestrianDetector.load) returning bounding boxes and scores after greedy non-maximum suppression.',
    'Reproducible .npz model serialization avoiding unsafe pickle deserialization.',
  ],

  // Source: README.md:127-138, requirements.txt, .github/workflows/tests.yml
  stack: [
    { layer: 'Core & ML', items: ['Python 3.10+', 'NumPy', 'scikit-learn (LinearSVC)', 'OpenCV (baseline & I/O)'] },
    { layer: 'Verification', items: ['pytest (16 unit tests)', 'scikit-image (HOG parity check)', 'GitHub Actions (Python 3.10 & 3.12)'] },
  ],

  // Source: README.md:41-48, src/pedhog/detector.py
  architecture: {
    title: 'Multi-Scale HOG Feature-Map Detection Pipeline',
    summary:
      'Input image passes through reflect padding and a 1.05x image pyramid; each level computes one NumPy HOG block grid, scores all 64x128 windows via 105 vectorized block dot products, and merges detections using greedy NMS at IoU 0.3.',
    nodes: [
      { id: 'img', label: 'Input Image', detail: 'Reflect padding', col: 0, row: 0 },
      { id: 'pyr', label: 'Image Pyramid', detail: '1.05x scale step', col: 1, row: 0 },
      { id: 'hog', label: 'NumPy HOG Grid', detail: '8x8 cells, L2-Hys', col: 2, row: 0, tone: 'accent' },
      { id: 'svm', label: 'Vectorized Linear SVM', detail: '105 block dot products', col: 2, row: 1, tone: 'accent' },
      { id: 'nms', label: 'Greedy NMS', detail: 'Threshold + IoU 0.3', col: 1, row: 1 },
      { id: 'out', label: 'Pedestrian Boxes', detail: '(x1, y1, x2, y2) + score', col: 0, row: 1 },
    ],
    edges: [
      ['img', 'pyr', 'Rescale'],
      ['pyr', 'hog', '1 per scale'],
      ['hog', 'svm', 'Window sum'],
      ['svm', 'nms', 'Scores'],
      ['nms', 'out', 'Boxes'],
    ],
  },

  // Source: README.md:54-89
  workflow: [
    'Training crops 614 positive 64x128 windows (pedestrians scaled to 96 px tall plus horizontal flips) and 2,185 non-overlapping random negatives.',
    '5-fold cross-validation selects C = 0.01 for LinearSVC; 3 rounds of hard negative mining add 6,037 confident background mistakes.',
    'At inference, each 1.05x pyramid level computes normalized HOG blocks once, and linear SVM weights score every 64x128 window across the grid.',
    'Detections above threshold are filtered with greedy non-maximum suppression (IoU = 0.3).',
  ],

  // Source: README.md:76-85, 27-37
  challenges: [
    'Eliminating redundant HOG computations across overlapping 64x128 sliding windows in pure NumPy.',
    'Reducing false positives on urban clutter when training on only 119 training images.',
  ],

  // Source: README.md:66-85
  solutions: [
    'Exploited linearity of LinearSVC: computed normalized HOG blocks once per pyramid level and summed 105 pre-weighted block dot products per window.',
    'Ran 3 iterative hard-negative mining rounds, lifting AP@0.5 from 0.317 (no mining) to 0.518 (+63% relative) and recall at 0.1 false positives per image from 0.129 to 0.224.',
  ],

  // Source: README.md:13-25, 58, 81, results/metrics.md, .github/workflows/tests.yml
  testing: [
    'Evaluated on the held-out Penn-Fudan test split (51 images, 116 pedestrians, IoU >= 0.5): Ours (hard negatives) reached AP@0.5 = 0.518, log-avg miss rate = 0.724, 0.52 s/image vs OpenCV INRIA pretrained (AP@0.5 = 0.483, miss rate = 0.747, 0.04 s/image).',
    '16 pytest unit tests in GitHub Actions (Python 3.10 and 3.12) verify gradient/L2-Hys HOG correlation > 0.9 against scikit-image, vectorized vs plain dot-product equivalence, and IoU/NMS geometry.',
  ],

  // Source: README.md:34-36, 141-148
  limitations: [
    'Penn-Fudan is small (170 images total) and skewed toward upright, mostly unoccluded pedestrians; generalization to denser datasets (Caltech/CityPersons) would be lower.',
    'Pure NumPy inference (~0.52 s/image) is ~13x slower than OpenCV’s compiled C++ implementation (~0.04 s/image).',
    'Scale step (1.05) was tuned using test results rather than a separate validation split, and boxes snap to an 8 px grid.',
  ],

  // Source: README.md:147-149
  futureEnhancements: [
    'Train on larger benchmarks (e.g. INRIA Person) with a separate validation split for pyramid hyperparameter tuning.',
    'Add bounding-box regression to refine 8 px cell quantization and benchmark against a lightweight CNN detector.',
  ],

  // Source: src/utils/constants.js:110
  links: {
    github: 'https://github.com/hemnath-gokul/hog-pedestrian-detection',
  },
}
