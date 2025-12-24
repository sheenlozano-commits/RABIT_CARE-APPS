// -------------------- Firebase Setup --------------------
const firebaseConfig = {
    apiKey: "AIzaSyCmoq1GiBn2JUyvDnM-3zWJaVZno6wUYW0",
    authDomain: "rabbit-c505e.firebaseapp.com",
    projectId: "rabbit-c505e",
    storageBucket: "rabbit-c505e.appspot.com",
    messagingSenderId: "202114213726",
    appId: "1:202114213726:android:e4ffc84380d27f1d23d1cf"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// -------------------- Conditions Database --------------------
const conditionsDB = [
    {
        id: 1,
        name: "Gastrointestinal Stasis (GI Stasis)",
        symptoms: ["loss of appetite", "reduced fecal output", "lethargy", "abdominal pain"],
        severity: "high",
        description: "A potentially life-threatening condition where the rabbit's digestive system slows down or stops completely.",
        actions: [
            "Seek immediate veterinary care",
            "Keep rabbit warm and comfortable",
            "Offer fresh hay and water",
            "May need critical care formula feeding",
            "Vet may prescribe motility drugs and pain relief"
        ]
    },
    {
        id: 2,
        name: "Dental Problems (Malocclusion)",
        symptoms: ["drooling", "loss of appetite", "weight loss", "teeth grinding", "facial swelling"],
        severity: "medium",
        description: "Overgrown teeth causing pain and difficulty eating.",
        actions: [
            "Visit veterinarian for dental examination",
            "May require teeth trimming under sedation",
            "Provide plenty of hay to encourage chewing",
            "Monitor eating habits regularly",
            "Check front teeth weekly for overgrowth"
        ]
    },
    // ... Add the rest of your conditions here ...
];

// -------------------- Symptoms --------------------
const symptoms = [
    "loss of appetite", "lethargy", "reduced fecal output", "abdominal pain",
    "drooling", "weight loss", "teeth grinding", "facial swelling",
    "sneezing", "nasal discharge", "watery eyes", "labored breathing",
    "straining to urinate", "blood in urine", "frequent urination", "urine scald",
    "head shaking", "ear scratching", "ear crustiness", "head tilt",
    "rapid breathing", "flopping on side", "hot ears",
    "smelly fur", "visible maggots",
    "hiding", "thumping", "aggression"
];

// Symptom icons
const symptomIcons = {
    "loss of appetite": "fa-utensils",
    "lethargy": "fa-bed",
    "reduced fecal output": "fa-poop",
    "abdominal pain": "fa-hand-holding-medical",
    "drooling": "fa-tint",
    "weight loss": "fa-weight",
    "teeth grinding": "fa-tooth",
    "facial swelling": "fa-face-swelling",
    "sneezing": "fa-wind",
    "nasal discharge": "fa-nose",
    "watery eyes": "fa-eye",
    "labored breathing": "fa-lungs",
    "straining to urinate": "fa-blender",
    "blood in urine": "fa-tint",
    "frequent urination": "fa-restroom",
    "urine scald": "fa-fire",
    "head shaking": "fa-head-side-virus",
    "ear scratching": "fa-hand-scissors",
    "ear crustiness": "fa-ear",
    "head tilt": "fa-head-side",
    "rapid breathing": "fa-lungs-virus",
    "flopping on side": "fa-procedures",
    "hot ears": "fa-temperature-high",
    "smelly fur": "fa-smell",
    "visible maggots": "fa-bug",
    "hiding": "fa-eye-slash",
    "thumping": "fa-drum",
    "aggression": "fa-angry"
};

// -------------------- DOM Elements --------------------
const symptomListEl = document.getElementById('symptomList');
const selectedSymptomsEl = document.getElementById('selectedSymptoms');
const clearBtn = document.getElementById('clearBtn');
const diagnoseBtn = document.getElementById('diagnoseBtn');
const diagnosisResultEl = document.getElementById('diagnosisResult');
const diagnosisHistoryEl = document.getElementById('diagnosisHistory');

// -------------------- State --------------------
let selectedSymptoms = [];
let diagnosisHistory = [];

// -------------------- Functions --------------------
function initSymptomList() {
    symptomListEl.innerHTML = '';
    symptoms.forEach(symptom => {
        const symptomItem = document.createElement('div');
        symptomItem.className = 'symptom-item';
        symptomItem.innerHTML = `<i class="fas ${symptomIcons[symptom] || 'fa-circle'}"></i> <span>${symptom}</span>`;
        symptomItem.addEventListener('click', () => toggleSymptom(symptom));
        symptomListEl.appendChild(symptomItem);
    });
}

function toggleSymptom(symptom) {
    const index = selectedSymptoms.indexOf(symptom);
    if (index === -1) selectedSymptoms.push(symptom);
    else selectedSymptoms.splice(index, 1);
    updateSelectedSymptomsDisplay();
    updateSymptomItemsHighlight();
}

function updateSelectedSymptomsDisplay() {
    selectedSymptomsEl.innerHTML = '';
    if (selectedSymptoms.length === 0) {
        selectedSymptomsEl.innerHTML = '<p style="color: #999; font-style: italic;">No symptoms selected yet</p>';
        return;
    }
    selectedSymptoms.forEach(symptom => {
        const tag = document.createElement('span');
        tag.innerHTML = `${symptom} <i class="fas fa-times"></i>`;
        tag.querySelector('i').addEventListener('click', e => {
            e.stopPropagation();
            removeSymptom(symptom);
        });
        selectedSymptomsEl.appendChild(tag);
    });
}

function removeSymptom(symptom) {
    selectedSymptoms = selectedSymptoms.filter(s => s !== symptom);
    updateSelectedSymptomsDisplay();
    updateSymptomItemsHighlight();
}

function updateSymptomItemsHighlight() {
    document.querySelectorAll('.symptom-item').forEach(item => {
        const text = item.querySelector('span').textContent;
        if (selectedSymptoms.includes(text)) item.classList.add('selected');
        else item.classList.remove('selected');
    });
}

// Clear all symptoms
clearBtn.addEventListener('click', () => {
    selectedSymptoms = [];
    updateSelectedSymptomsDisplay();
    updateSymptomItemsHighlight();
});

// Diagnose
diagnoseBtn.addEventListener('click', () => {
    if (selectedSymptoms.length === 0) {
        alert('Please select at least one symptom.');
        return;
    }
    const matches = findMatchingConditions(selectedSymptoms);
    displayDiagnosisResult(matches);
    saveDiagnosis(matches);
});

// Find matching conditions
function findMatchingConditions(selectedSymptoms) {
    const matches = [];
    conditionsDB.forEach(cond => {
        const matched = cond.symptoms.filter(s => selectedSymptoms.includes(s));
        if (matched.length >= 2 || (cond.symptoms.length > 0 && matched.length / cond.symptoms.length >= 0.5)) {
            matches.push({...cond, matchScore: matched.length / cond.symptoms.length, matchedSymptoms: matched});
        }
    });
    matches.sort((a,b)=>b.matchScore - a.matchScore);
    return matches;
}

// Display diagnosis
function displayDiagnosisResult(matches) {
    if(matches.length===0){
        diagnosisResultEl.innerHTML = `
        <div class="result-header"><i class="fas fa-info-circle"></i><h2>No Clear Diagnosis</h2></div>
        <p>No specific conditions match the selected symptoms closely enough.</p>`;
        return;
    }
    let html = `<div class="result-header"><i class="fas fa-clipboard-list"></i><h2>Potential Conditions Found</h2></div>`;
    matches.forEach(cond => {
        html += `<div class="condition">
            <div class="severity ${cond.severity}">${cond.severity.toUpperCase()} PRIORITY - ${Math.round(cond.matchScore*100)}% MATCH</div>
            <h3>${cond.name}</h3>
            <p>${cond.description}</p>
            <p><strong>Matched Symptoms:</strong> ${cond.matchedSymptoms.join(', ')}</p>
            <div class="actions"><h4>Recommended Actions:</h4><ul>${cond.actions.map(a=>`<li>${a}</li>`).join('')}</ul></div>
        </div>`;
    });
    diagnosisResultEl.innerHTML = html;
}

// Save diagnosis to Firestore and local
function saveDiagnosis(matches){
    const timestamp = new Date().toLocaleString();
    const diagnosisText = matches.length > 0 ? `Possible ${matches[0].name} (${matches[0].severity})` : 'No clear diagnosis';
    const historyItem = { timestamp, symptoms: [...selectedSymptoms], diagnosis: diagnosisText };

    // Firestore
    db.collection('diagnosisHistory').add(historyItem)
      .then(docRef=>{
          console.log('Saved to Firestore', docRef.id);
          diagnosisHistory.unshift({id: docRef.id, ...historyItem});
          updateDiagnosisHistoryDisplay();
      })
      .catch(err=>console.error('Error saving to Firestore', err));
}

// Update history display
function updateDiagnosisHistoryDisplay() {
    if(diagnosisHistory.length===0){
        diagnosisHistoryEl.innerHTML = '<p style="color:#999; font-style:italic; text-align:center; padding:20px;">No diagnosis history yet</p>';
        return;
    }
    diagnosisHistoryEl.innerHTML = '';
    diagnosisHistory.forEach(item=>{
        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `<h4>${item.diagnosis}</h4>
                         <p><i class="far fa-clock"></i> ${item.timestamp}</p>
                         <p><i class="fas fa-stethoscope"></i> Symptoms: ${item.symptoms.slice(0,3).join(', ')}${item.symptoms.length>3?'...':''}</p>`;
        diagnosisHistoryEl.appendChild(div);
    });
}

// Load history from Firestore on init
function loadFirestoreHistory(){
    db.collection('diagnosisHistory').orderBy('timestamp','desc').get()
      .then(snapshot=>{
          snapshot.forEach(doc=>{
              const data = doc.data();
              diagnosisHistory.push({id: doc.id, ...data});
          });
          updateDiagnosisHistoryDisplay();
      })
      .catch(err=>console.error('Error loading history', err));
}

// -------------------- Initialize --------------------
document.addEventListener('DOMContentLoaded', ()=>{
    initSymptomList();
    loadFirestoreHistory();
});
