// Source-verified case study for Home Loan EMI Calculator (c:/Project/home-loan-emi-calculator).
export default {
  id: 'loan',
  title: 'Home Loan EMI Calculator',
  subtitle: 'Interactive Mortgage Repayment & Principal-vs-Interest Visualizer',

  // Source: home-loan-emi-calculator/package.json, src/App.js, src/Components/Result.js
  overview:
    'A responsive single-page financial calculator built with React 18, Material UI v5, and Chart.js that computes monthly EMI, total interest, and total repayment in Indian rupees as users adjust home value, down payment, loan amount, interest rate, and tenure.',

  // Source: home-loan-emi-calculator/src/App.js:22-32, src/utils/emi.js:1-52
  problemStatement:
    'Static EMI tables force manual recalculation and obscure how down payment, tenure, and interest rate compound total interest cost over decades.',

  // Source: home-loan-emi-calculator/src/App.js:12-88, src/Components/Result.js:9-62
  objectives: [
    'Keep the home value, down payment, and loan amount sliders in step, and treat text that is not a number as zero.',
    'Visualize the ratio between principal and cumulative interest immediately via an interactive Chart.js pie chart.',
    'Format monetary amounts using Indian numbering (en-IN) and handle 0%-interest or zero-term edge cases cleanly.',
  ],

  // Source: home-loan-emi-calculator/src/Components/*
  functionalRequirements: [
    'Synchronized sliders and numeric inputs for Home Value, Down Payment, Loan Amount, Interest Rate (2–20%), and Tenure.',
    'Live calculation of Monthly Payment, Principal, Total Interest, and Total Amount.',
    'ErrorBoundary wrapper guarding chart rendering against invalid runtime states.',
  ],

  // Source: home-loan-emi-calculator/package.json:5-18
  stack: [
    { layer: 'Frontend', items: ['React 18.2', 'JavaScript', 'Material UI v5 (@mui/material)', 'Emotion'] },
    { layer: 'Visualization', items: ['Chart.js 4', 'react-chartjs-2 (Pie chart)'] },
    { layer: 'Hosting', items: ['Vercel (production build)'] },
  ],

  // Source: home-loan-emi-calculator/src/App.js, src/utils/emi.js, src/Components/Result.js
  architecture: {
    title: 'Client-Side State & EMI Calculation Flow',
    summary:
      'App state synchronizes slider and numeric inputs through sanitized number parsing into pure calculateEmiBreakdown(), feeding Material UI KPI chips and a Chart.js Pie breakdown wrapped in an ErrorBoundary.',
    nodes: [
      { id: 'in', label: 'MUI Inputs & Sliders', detail: 'Home, Down, Rate, Tenure', col: 0, row: 0 },
      { id: 'san', label: 'toSafeNumber', detail: 'Comma strip + finite guard', col: 1, row: 0 },
      { id: 'calc', label: 'calculateEmiBreakdown', detail: 'Pure EMI & 0% fallback', col: 2, row: 0, tone: 'accent' },
      { id: 'out', label: 'MUI Chips & Chart.js', detail: 'INR format + Pie ratio', col: 3, row: 0 },
    ],
    edges: [
      ['in', 'san', 'onChange'],
      ['san', 'calc', 'Props'],
      ['calc', 'out', 'Totals'],
    ],
  },

  // Source: home-loan-emi-calculator/src/App.js:22-32, src/Components/SliderSelect.js:10-79
  workflow: [
    'Changing Home Value automatically preserves an 80/20 Loan-to-Down-Payment split; moving the Down Payment or Loan Amount slider updates the other.',
    'toSafeNumber strips formatting commas and rejects non-finite strings before state updates.',
    'Result calls calculateEmiBreakdown on each state change and updates INR summary chips and the Chart.js Pie chart.',
  ],

  // Source: home-loan-emi-calculator/src/utils/emi.js:18-45
  challenges: [
    'Avoiding division-by-zero when interestRate is 0% or overflow on extreme tenures.',
    'Keeping dual slider and typed input controls consistent without breaking intermediate edits.',
  ],

  // Source: home-loan-emi-calculator/src/utils/emi.js:18-42
  solutions: [
    'Added explicit branch in calculateEmiBreakdown for interestPerMonth === 0 (loanAmount / totalLoanMonths) and Number.isFinite checks.',
    'Isolated pure math into src/utils/emi.js outside React components.',
  ],

  // Source: home-loan-emi-calculator/src/App.test.js
  testing: [
    'Manually verified via the deployed Vercel application; automated coverage is limited to the default Create React App smoke test.',
  ],

  // Source: home-loan-emi-calculator/src/Components/Result.js, src/utils/constants.js:121
  limitations: [
    'Typing a Down Payment or Loan Amount does not update the other; only the sliders keep them in step.',
    'Calculates a single loan scenario at a time — it does not compare multiple loan offers side by side or export a month-by-month amortization schedule.',
    'Source repository is currently private; only the live Vercel deployment is public.',
  ],

  futureEnhancements: [
    'Add a month-by-month amortization schedule table with CSV export and side-by-side tenure comparison.',
    'Add unit tests covering calculateEmiBreakdown edge cases (0% rate, boundary terms, malformed input).',
  ],

  // Source: src/utils/constants.js:121-122
  links: {
    live: 'https://loan-emi-calculator-livid.vercel.app',
  },
}
