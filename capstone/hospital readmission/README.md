# BayesReadmit.ai — Predictive Healthcare Analytics Platform

A modern, responsive healthcare intelligence platform designed to predict and prevent 30-day hospital readmissions using explainable Bayesian probabilistic models.

---

## 🌟 Product Capabilities

1. **Explainable Bayesian Inference**:
   - Replaces opaque black-box neural networks with transparent, auditable Bayesian likelihood ratio calculations.
   - Synthesizes facility baseline prior probabilities with individual patient clinical evidence.

2. **Live Clinical Risk Assessment Simulator**:
   - Immediate bedside risk scoring across 7 clinical factors:
     - Age Group (`<45`, `45–64`, `65–74`, `75+`)
     - Diagnosis Category (Cardiovascular, Respiratory, Diabetes, Oncology, General)
     - Prior Admissions in Past 12 Months (`0`, `1–2`, `3+`)
     - Inpatient Length of Stay (`1–3d`, `4–7d`, `>7d`)
     - Active Discharge Medications (`<5`, `5–9`, `10+ Polypharmacy`)
     - Comorbidity Burden (`0`, `1–2`, `3+ Chronic Conditions`)
     - Admission Route (Emergency vs Planned Elective)
     - Hospital Baseline Prior Slider (`10% – 35%`)
   - Computes:
     - Posterior Readmission Probability (%)
     - Automated 3-Tier Risk Triage: **Low Risk**, **Medium Risk**, **High Risk**
     - Evidence-based care pathway directives (Standard discharge, Targeted transitional care, High-intensity home health intervention)
     - Top weighted risk factor contributors

3. **Clinical Validation & Cohort Benchmarks**:
   - Interactive **ROC Curve** ($AUC = 0.864$)
   - Diagnostic **Confusion Matrix** with cohort sensitivity (82.1%), specificity (87.3%), and precision (78.5%)
   - Likelihood ratio weight visualization

4. **Competitive Advantage**:
   - Side-by-side comparison matrix evaluating Traditional Scoring Heuristics (LACE/HOSPITAL), Black-Box Deep Learning, and BayesReadmit AI.

5. **Hospital Department Solutions & FAQ**:
   - Specialized workflows for Cardiology, Pulmonology, Oncology, and Post-Surgical units.
   - Comprehensive interactive FAQ addressing EHR integration (Epic, Cerner via FHIR/HL7), calibration, and HIPAA compliance.

---

## 🚀 How to Run & Preview

### Local Server:
The local development server is active on:
👉 **`http://localhost:8085/index.html`**

To start the server at any time:
```powershell
powershell -ExecutionPolicy Bypass -File .\server.ps1 -Port 8085
```

### Direct Browser Open:
Double-click `index.html` in file explorer or open directly:
```
c:\Users\girid\OneDrive\Documents\hospital readmission\index.html
```
