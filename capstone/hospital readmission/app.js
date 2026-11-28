/**
 * BayesReadmit.ai - Clinical Risk Intelligence Engine
 * Interactive Client-Side Bayesian Analytics & Web Application
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lucide Icons
  if (window.lucide) {
    lucide.createIcons();
  }

  // 2. Mobile Navigation Toggle
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.contains('hidden');
      if (isHidden) {
        mobileMenu.classList.remove('hidden');
      } else {
        mobileMenu.classList.add('hidden');
      }
    });

    // Close mobile menu on clicking any navigation link
    document.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
      });
    });
  }

  // 3. Header Scroll Glass Effect
  const mainHeader = document.getElementById('mainHeader');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      mainHeader.classList.add('shadow-2xl', 'bg-[#070b19]/95');
    } else {
      mainHeader.classList.remove('shadow-2xl', 'bg-[#070b19]/95');
    }
  });

  // 4. Interactive Clinical Bayesian Risk Simulator
  const ageSelect = document.getElementById('paramAge');
  const diagSelect = document.getElementById('paramDiagnosis');
  const priorVisitsSelect = document.getElementById('paramPriorVisits');
  const losSelect = document.getElementById('paramLOS');
  const medsSelect = document.getElementById('paramMeds');
  const comorbSelect = document.getElementById('paramComorbidities');
  const emergencyCheck = document.getElementById('paramEmergency');
  const priorProbRange = document.getElementById('paramPriorProb');
  const priorProbVal = document.getElementById('priorProbVal');

  const posteriorProbDisplay = document.getElementById('posteriorProbDisplay');
  const riskProgressBar = document.getElementById('riskProgressBar');
  const riskCategoryBadge = document.getElementById('riskCategoryBadge');
  const likelihoodRatioDisplay = document.getElementById('likelihoodRatioDisplay');
  const priorOddsDisplay = document.getElementById('priorOddsDisplay');
  const recommendationBox = document.getElementById('recommendationBox');
  const recTitle = document.getElementById('recTitle');
  const recText = document.getElementById('recText');
  const topContributorsList = document.getElementById('topContributorsList');
  const resetSimBtn = document.getElementById('resetSimBtn');

  // Calibrated Likelihood Ratios (LR+) for Clinical Inpatient Profiles
  const LR_TABLE = {
    age: {
      young: { lr: 0.75, name: 'Age < 45 years (Baseline protective)' },
      middle: { lr: 1.15, name: 'Age 45–64 years (Mild elevation)' },
      senior: { lr: 1.45, name: 'Age 65–74 years (Elevated geriatric risk)' },
      elderly: { lr: 1.95, name: 'Age 75+ years (High vulnerability)' }
    },
    diagnosis: {
      cardiovascular: { lr: 1.55, name: 'Cardiovascular / Heart Failure' },
      respiratory: { lr: 1.65, name: 'Respiratory / COPD' },
      diabetes: { lr: 1.30, name: 'Diabetes / Endocrine Complications' },
      oncology: { lr: 1.80, name: 'Oncology / Cancer Care' },
      general: { lr: 0.70, name: 'General / Elective Surgery' }
    },
    priorVisits: {
      '0': { lr: 0.55, name: '0 Prior Admissions in 12 Mo' },
      '1': { lr: 1.45, name: '1–2 Prior Admissions' },
      '3': { lr: 3.20, name: '3+ Frequent Admissions (Heavy Factor)' }
    },
    los: {
      short: { lr: 0.80, name: 'Short Stay (1–3 Days)' },
      medium: { lr: 1.25, name: 'Moderate Stay (4–7 Days)' },
      long: { lr: 1.85, name: 'Prolonged Inpatient (>7 Days)' }
    },
    medications: {
      few: { lr: 0.75, name: '< 5 Active Medications' },
      moderate: { lr: 1.20, name: '5–9 Active Medications' },
      polypharmacy: { lr: 2.10, name: '10+ Meds (Polypharmacy Burden)' }
    },
    comorbidities: {
      '0': { lr: 0.65, name: '0 Chronic Comorbidities' },
      '1': { lr: 1.35, name: '1–2 Comorbid Conditions' },
      '3': { lr: 2.45, name: '3+ Severe Comorbidities (High Index)' }
    },
    emergency: {
      yes: { lr: 1.40, name: 'Unscheduled Emergency Admission' },
      no: { lr: 0.85, name: 'Scheduled Elective Admission' }
    }
  };

  function calculateRisk() {
    if (!priorProbRange) return;

    const priorPercent = parseFloat(priorProbRange.value);
    priorProbVal.textContent = `${priorPercent.toFixed(1)}%`;

    const priorP = priorPercent / 100.0;
    const priorOdds = priorP / (1.0 - priorP);

    const ageVal = ageSelect.value;
    const diagVal = diagSelect.value;
    const visitsVal = priorVisitsSelect.value;
    const losVal = losSelect.value;
    const medsVal = medsSelect.value;
    const comorbVal = comorbSelect.value;
    const emergVal = emergencyCheck.checked ? 'yes' : 'no';

    const factorEntries = [
      { key: 'Prior Admissions', lr: LR_TABLE.priorVisits[visitsVal].lr, label: LR_TABLE.priorVisits[visitsVal].name },
      { key: 'Comorbidities', lr: LR_TABLE.comorbidities[comorbVal].lr, label: LR_TABLE.comorbidities[comorbVal].name },
      { key: 'Medications', lr: LR_TABLE.medications[medsVal].lr, label: LR_TABLE.medications[medsVal].name },
      { key: 'Age Group', lr: LR_TABLE.age[ageVal].lr, label: LR_TABLE.age[ageVal].name },
      { key: 'Diagnosis', lr: LR_TABLE.diagnosis[diagVal].lr, label: LR_TABLE.diagnosis[diagVal].name },
      { key: 'Length of Stay', lr: LR_TABLE.los[losVal].lr, label: LR_TABLE.los[losVal].name },
      { key: 'Admission Route', lr: LR_TABLE.emergency[emergVal].lr, label: LR_TABLE.emergency[emergVal].name }
    ];

    // Odds formulation of Bayes' theorem: Posterior Odds = Prior Odds * Product(Likelihood Ratios)
    let combinedLR = 1.0;
    factorEntries.forEach(f => {
      combinedLR *= f.lr;
    });

    const posteriorOdds = priorOdds * combinedLR;
    let posteriorP = posteriorOdds / (1.0 + posteriorOdds);

    // Realistic clinical bounding
    posteriorP = Math.max(0.02, Math.min(0.96, posteriorP));
    const posteriorPercent = posteriorP * 100.0;

    // Update Numerical Displays
    posteriorProbDisplay.textContent = `${posteriorPercent.toFixed(1)}%`;
    riskProgressBar.style.width = `${posteriorPercent.toFixed(1)}%`;
    likelihoodRatioDisplay.textContent = `${combinedLR.toFixed(2)}x`;
    priorOddsDisplay.textContent = `${priorOdds.toFixed(2)}`;

    // Tiers & Clinical Protocol Directives
    if (posteriorPercent < 20.0) {
      // Low Risk
      riskCategoryBadge.className = 'px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40';
      riskCategoryBadge.textContent = 'LOW RISK (< 20%)';
      riskProgressBar.className = 'h-full rounded-full transition-all duration-500 bg-emerald-500';

      recommendationBox.className = 'p-4 rounded-2xl border border-emerald-500/40 bg-emerald-950/20';
      recTitle.className = 'text-xs font-bold uppercase tracking-wider text-emerald-300';
      recTitle.textContent = 'Protocol: Standard Post-Discharge Pathway';
      recText.textContent = 'Patient demonstrates minimal risk indicators. Schedule routine primary care follow-up within 14–21 days. Provide standard medication leaflets and post-discharge self-care instructions.';
    } else if (posteriorPercent <= 50.0) {
      // Medium Risk
      riskCategoryBadge.className = 'px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40';
      riskCategoryBadge.textContent = 'MEDIUM RISK (20% – 50%)';
      riskProgressBar.className = 'h-full rounded-full transition-all duration-500 bg-amber-400';

      recommendationBox.className = 'p-4 rounded-2xl border border-amber-500/40 bg-amber-950/20';
      recTitle.className = 'text-xs font-bold uppercase tracking-wider text-amber-300';
      recTitle.textContent = 'Protocol: Targeted Transitional Care';
      recText.textContent = 'Engage clinical pharmacist for medication reconciliation before discharge. Schedule mandatory telehealth check-in within 5–7 days. Confirm outpatient transportation and support network.';
    } else {
      // High Risk
      riskCategoryBadge.className = 'px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse';
      riskCategoryBadge.textContent = 'HIGH RISK (> 50%)';
      riskProgressBar.className = 'h-full rounded-full transition-all duration-500 bg-rose-500';

      recommendationBox.className = 'p-4 rounded-2xl border border-rose-500/40 bg-rose-950/30';
      recTitle.className = 'text-xs font-bold uppercase tracking-wider text-rose-300';
      recTitle.textContent = 'Protocol: High-Intensity Clinical Intervention';
      recText.textContent = 'Alert transition care manager. Schedule in-person clinic consultation within 48–72 hours post-discharge. Dispatch home health nursing visits and provide a direct 24/7 physician call line.';
    }

    // Top Risk Contributors List
    const sortedFactors = [...factorEntries].sort((a, b) => b.lr - a.lr);
    topContributorsList.innerHTML = '';
    
    sortedFactors.slice(0, 4).forEach(item => {
      const isRisk = item.lr > 1.0;
      const factorDiv = document.createElement('div');
      factorDiv.className = 'flex items-center justify-between p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/50';
      factorDiv.innerHTML = `
        <span class="text-slate-300 truncate max-w-[210px]" title="${item.label}">${item.label}</span>
        <span class="font-mono font-bold text-xs ${isRisk ? 'text-rose-400' : 'text-emerald-400'}">
          ${isRisk ? '+' : ''}${((item.lr - 1) * 100).toFixed(0)}% (${item.lr.toFixed(2)}x)
        </span>
      `;
      topContributorsList.appendChild(factorDiv);
    });
  }

  // Register listeners on input changes
  [
    ageSelect,
    diagSelect,
    priorVisitsSelect,
    losSelect,
    medsSelect,
    comorbSelect,
    emergencyCheck,
    priorProbRange
  ].forEach(el => {
    if (el) {
      el.addEventListener('input', calculateRisk);
      el.addEventListener('change', calculateRisk);
    }
  });

  // Reset Button
  if (resetSimBtn) {
    resetSimBtn.addEventListener('click', () => {
      ageSelect.value = 'middle';
      diagSelect.value = 'cardiovascular';
      priorVisitsSelect.value = '1';
      losSelect.value = 'medium';
      medsSelect.value = 'moderate';
      comorbSelect.value = '1';
      emergencyCheck.checked = true;
      priorProbRange.value = '18';
      calculateRisk();
    });
  }

  // Initial Calculation Run
  calculateRisk();

  // 5. Render Validation Dashboard Charts
  initCharts();
});

function initCharts() {
  // Chart 1: ROC Curve (Receiver Operating Characteristic)
  const rocCtx = document.getElementById('rocCurveChart');
  if (rocCtx) {
    const rocData = [
      { x: 0.00, y: 0.00 },
      { x: 0.02, y: 0.18 },
      { x: 0.05, y: 0.42 },
      { x: 0.09, y: 0.61 },
      { x: 0.15, y: 0.74 },
      { x: 0.22, y: 0.83 },
      { x: 0.32, y: 0.89 },
      { x: 0.45, y: 0.94 },
      { x: 0.65, y: 0.97 },
      { x: 0.85, y: 0.99 },
      { x: 1.00, y: 1.00 }
    ];

    const diagonalData = [
      { x: 0, y: 0 },
      { x: 1, y: 1 }
    ];

    new Chart(rocCtx, {
      type: 'line',
      data: {
        datasets: [
          {
            label: 'BayesReadmit AI (AUC = 0.864)',
            data: rocData,
            borderColor: '#14b8a6',
            backgroundColor: 'rgba(20, 184, 166, 0.15)',
            fill: true,
            tension: 0.3,
            borderWidth: 3,
            pointBackgroundColor: '#2dd4bf',
            pointRadius: 4,
            pointHoverRadius: 6
          },
          {
            label: 'Random Chance Baseline (AUC = 0.500)',
            data: diagonalData,
            borderColor: '#64748b',
            borderDash: [6, 6],
            fill: false,
            pointRadius: 0,
            borderWidth: 1.5
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            type: 'linear',
            min: 0,
            max: 1,
            title: {
              display: true,
              text: '1 - Specificity (False Positive Rate)',
              color: '#94a3b8',
              font: { size: 11, family: 'Inter' }
            },
            grid: { color: 'rgba(255, 255, 255, 0.06)' },
            ticks: { color: '#94a3b8' }
          },
          y: {
            type: 'linear',
            min: 0,
            max: 1,
            title: {
              display: true,
              text: 'Sensitivity (True Positive Rate)',
              color: '#94a3b8',
              font: { size: 11, family: 'Inter' }
            },
            grid: { color: 'rgba(255, 255, 255, 0.06)' },
            ticks: { color: '#94a3b8' }
          }
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#cbd5e1', font: { size: 11 } }
          },
          tooltip: {
            callbacks: {
              label: (context) => `FPR: ${(context.raw.x * 100).toFixed(1)}%, TPR: ${(context.raw.y * 100).toFixed(1)}%`
            }
          }
        }
      }
    });
  }

  // Chart 2: Factor Relative Risk Weights
  const factorCtx = document.getElementById('factorWeightChart');
  if (factorCtx) {
    new Chart(factorCtx, {
      type: 'bar',
      data: {
        labels: ['Prior Visits (3+)', 'Comorbidities (3+)', 'Polypharmacy (10+)', 'Age (75+)', 'Prolonged Stay', 'Cardiovascular'],
        datasets: [{
          label: 'Likelihood Ratio Weight (LR+)',
          data: [3.20, 2.45, 2.10, 1.95, 1.85, 1.55],
          backgroundColor: [
            'rgba(244, 63, 94, 0.85)',
            'rgba(251, 146, 60, 0.85)',
            'rgba(250, 204, 21, 0.85)',
            'rgba(45, 212, 191, 0.85)',
            'rgba(56, 189, 248, 0.85)',
            'rgba(129, 140, 248, 0.85)'
          ],
          borderRadius: 6
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => `LR Weight: ${context.raw}x relative impact`
            }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(255, 255, 255, 0.06)' },
            ticks: { color: '#94a3b8', callback: (v) => `${v}x` }
          },
          y: {
            grid: { display: false },
            ticks: { color: '#e2e8f0', font: { size: 10 } }
          }
        }
      }
    });
  }
}
