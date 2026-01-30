// ============================================
// MedX - AI-Powered Rural Healthcare System
// Frontend JavaScript Logic
// ============================================

// Data Storage
const medxData = {
    patients: [],
    consultations: [],
    emergencies: [],
    dispatch: []
};

// Load data from LocalStorage
function loadData() {
    const stored = localStorage.getItem('medxData');
    if (stored) {
        Object.assign(medxData, JSON.parse(stored));
    }
}

// Save data to LocalStorage
function saveData() {
    localStorage.setItem('medxData', JSON.stringify(medxData));
}

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    initializeCurrentPage();
});

// Initialize page-specific functionality
function initializeCurrentPage() {
    const currentPage = window.location.pathname;
    
    if (currentPage.includes('index.html') || currentPage.endsWith('/')) {
        initHomePage();
    } else if (currentPage.includes('doctor-consultation.html')) {
        initConsultationPage();
    } else if (currentPage.includes('ambulance-booking.html')) {
        initAmbulancePage();
    } else if (currentPage.includes('admin-dashboard.html')) {
        initAdminDashboard();
    } else if (currentPage.includes('sms-support.html')) {
        initSMSSupport();
    }
}

// ============================================
// HOME PAGE - AI Chatbot Logic
// ============================================

function initHomePage() {
    // Add demo data if empty
    if (medxData.patients.length === 0) {
        addDemoData();
    }
}

// AI Triage System - Decision Tree
const triageRules = {
    'fever': {
        severity: 'minor',
        advice: 'Rest, stay hydrated, and monitor temperature. Take paracetamol as needed.',
        action: 'Home care or Doctor consultation'
    },
    'cough': {
        severity: 'minor',
        advice: 'Use cough syrup, avoid cold food. If persistent for >2 weeks, see a doctor.',
        action: 'Home care or Doctor consultation'
    },
    'headache': {
        severity: 'minor',
        advice: 'Rest in a dark room, drink water, take aspirin if needed.',
        action: 'Home care or Doctor consultation'
    },
    'stomachache': {
        severity: 'minor',
        advice: 'Eat light food, avoid dairy. Try ginger tea or antacids.',
        action: 'Home care or Doctor consultation'
    },
    'chest pain': {
        severity: 'severe',
        advice: '⚠️ EMERGENCY! This could be cardiac. Seek immediate medical attention!',
        action: 'Book Ambulance IMMEDIATELY'
    },
    'difficulty breathing': {
        severity: 'severe',
        advice: '⚠️ SEVERE! Difficulty breathing requires immediate hospitalization.',
        action: 'Book Ambulance IMMEDIATELY'
    },
    'unconscious': {
        severity: 'severe',
        advice: '🚨 CRITICAL! Call emergency services immediately!',
        action: 'Book Ambulance IMMEDIATELY'
    },
    'injury': {
        severity: 'moderate',
        advice: 'Apply first aid: clean wound, apply antiseptic, bandage. Watch for infection.',
        action: 'Doctor consultation or Ambulance if severe bleeding'
    }
};

function selectSymptom(symptom) {
    // Add to chatbot display
    addChatMessage(symptom, 'user');
    
    // Get triage result
    const triage = triageRules[symptom] || {
        severity: 'unknown',
        advice: 'Please consult a healthcare professional for this symptom.',
        action: 'Doctor consultation recommended'
    };
    
    // Add patient record
    const patientId = 'PAT' + Date.now();
    const patient = {
        id: patientId,
        symptoms: symptom,
        triageLevel: triage.severity.toUpperCase(),
        timestamp: new Date().toLocaleString(),
        status: 'Assessment Complete'
    };
    medxData.patients.push(patient);
    saveData();
    
    // Show triage result
    setTimeout(() => {
        showTriageResult(triage);
        addChatMessage(`Based on your symptoms: ${symptom}\n\n${triage.advice}`, 'bot');
    }, 500);
}

function addChatMessage(message, type) {
    const display = document.getElementById('chatbotDisplay');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${type}-message`;
    messageDiv.innerHTML = `<p>${message}</p>`;
    display.appendChild(messageDiv);
    display.scrollTop = display.scrollHeight;
}

function sendSymptomMessage() {
    const input = document.getElementById('userSymptomInput');
    const message = input.value.trim().toLowerCase();
    
    if (!message) return;
    
    // Add user message to chat
    addChatMessage(message, 'user');
    input.value = '';
    
    // Process the symptom message
    processSymptomInput(message);
}

function processSymptomInput(input) {
    // List of known keywords for each symptom
    const symptomKeywords = {
        'fever': ['fever', 'temperature', 'hot', 'warm'],
        'cough': ['cough', 'coughing', 'cold', 'throat'],
        'chest pain': ['chest pain', 'chest', 'heart', 'cardiac'],
        'headache': ['headache', 'head', 'migraine', 'migraine pain'],
        'stomachache': ['stomachache', 'stomach', 'belly', 'abdominal', 'nausea'],
        'difficulty breathing': ['difficulty breathing', 'breathing', 'shortness', 'shortness of breath', 'asthma'],
        'injury': ['injury', 'hurt', 'wound', 'bleeding', 'cut', 'broken', 'fracture'],
        'unconscious': ['unconscious', 'fainted', 'collapsed', 'passed out']
    };
    
    // Find matching symptom
    let detectedSymptom = null;
    for (const [symptom, keywords] of Object.entries(symptomKeywords)) {
        if (keywords.some(keyword => input.includes(keyword))) {
            detectedSymptom = symptom;
            break;
        }
    }
    
    // If no symptom detected, ask for clarification
    if (!detectedSymptom) {
        setTimeout(() => {
            addChatMessage("I didn't quite understand. Could you be more specific? Try mentioning symptoms like: fever, cough, chest pain, headache, stomachache, difficulty breathing, or injury.", 'bot');
        }, 500);
        return;
    }
    
    // Get triage result for detected symptom
    const triage = triageRules[detectedSymptom] || {
        severity: 'unknown',
        advice: 'Please consult a healthcare professional for this symptom.',
        action: 'Doctor consultation recommended'
    };
    
    // Add patient record
    const patientId = 'PAT' + Date.now();
    const patient = {
        id: patientId,
        symptoms: input,
        triageLevel: triage.severity.toUpperCase(),
        timestamp: new Date().toLocaleString(),
        status: 'Assessment Complete'
    };
    medxData.patients.push(patient);
    saveData();
    
    // Show triage result
    setTimeout(() => {
        showTriageResult(triage);
        addChatMessage(`Based on your symptoms (${detectedSymptom}):\n\n${triage.advice}`, 'bot');
    }, 500);
}

function showTriageResult(triage) {
    const resultDiv = document.getElementById('triageResult');
    const levelEl = document.getElementById('triageLevel');
    const adviceEl = document.getElementById('triageAdvice');
    
    let levelText = '';
    let levelClass = '';
    
    if (triage.severity === 'minor') {
        levelText = '🟢 MINOR - Home Care Recommended';
        levelClass = 'minor';
    } else if (triage.severity === 'moderate') {
        levelText = '🟡 MODERATE - Doctor Consultation Recommended';
        levelClass = 'moderate';
    } else if (triage.severity === 'severe') {
        levelText = '🔴 SEVERE - Emergency Services Required!';
        levelClass = 'severe';
    }
    
    levelEl.innerHTML = levelText;
    adviceEl.innerHTML = `<strong>Advice:</strong> ${triage.advice}`;
    
    resultDiv.style.display = 'block';
}

function goToConsultation() {
    window.location.href = 'doctor-consultation.html';
}

function goToAmbulance() {
    window.location.href = 'ambulance-booking.html';
}

function sendSMS() {
    const message = encodeURIComponent('MedX: I need healthcare assistance');
    window.location.href = `sms:1800-633-97825?body=${message}`;
}

function callHelpline() {
    window.location.href = 'tel:1800-633-4357';
}

function openSMSApp() {
    const message = encodeURIComponent('Symptom');
    window.location.href = `sms:1800-633-97825?body=${message}`;
}

// ============================================
// DOCTOR CONSULTATION PAGE
// ============================================

function initConsultationPage() {
    const form = document.getElementById('consultationForm');
    if (form) {
        form.addEventListener('submit', handleConsultationBooking);
    }
    
    // Load and display existing consultations
    displayConsultations();
}

function handleConsultationBooking(event) {
    event.preventDefault();
    
    const name = document.getElementById('patientName').value;
    const age = document.getElementById('patientAge').value;
    const phone = document.getElementById('patientPhone').value;
    const symptoms = document.getElementById('patientSymptoms').value;
    const dateTime = document.getElementById('patientDate').value;
    const type = document.querySelector('input[name="consultationType"]:checked').value;
    
    // Generate confirmation ID
    const confirmationId = 'CON' + Date.now();
    
    // Save consultation
    const consultation = {
        id: confirmationId,
        name,
        age,
        phone,
        symptoms,
        dateTime,
        type,
        timestamp: new Date().toLocaleString(),
        status: 'Confirmed'
    };
    
    medxData.consultations.push(consultation);
    saveData();
    
    // Show confirmation
    const form = document.getElementById('consultationForm');
    const confirmation = document.getElementById('confirmationMessage');
    
    form.style.display = 'none';
    confirmation.style.display = 'block';
    document.getElementById('confirmationId').textContent = confirmationId;
    
    // Log to admin
    console.log('Consultation booked:', consultation);
}

function displayConsultations() {
    const list = document.getElementById('bookingsList');
    
    if (medxData.consultations.length === 0) {
        list.innerHTML = '<p class="empty-state">No consultations booked yet.</p>';
        return;
    }
    
    let html = '';
    medxData.consultations.forEach(cons => {
        html += `
            <div class="booking-item">
                <h4>${cons.name} (${cons.id})</h4>
                <p><strong>Date & Time:</strong> ${cons.dateTime}</p>
                <p><strong>Type:</strong> ${cons.type}</p>
                <p><strong>Status:</strong> <span style="color: #10b981; font-weight: bold;">${cons.status}</span></p>
            </div>
        `;
    });
    list.innerHTML = html;
}

// ============================================
// AMBULANCE BOOKING PAGE
// ============================================

function initAmbulancePage() {
    // Reset form on page load
    document.getElementById('vehicleSelection').style.display = 'block';
    document.getElementById('emergencyForm').style.display = 'none';
    document.getElementById('trackingSection').style.display = 'none';
}

// ============================================
// EMERGENCY CHATBOT ASSESSMENT
// ============================================

const emergencyRules = {
    'accident': {
        severity: 'severe',
        advice: 'Do not move the patient. Call emergency services immediately. Provide location details to the dispatcher.',
        eta: '8-10 minutes',
        vehicle: 'ambulance'
    },
    'heart attack': {
        severity: 'critical',
        advice: 'This is a LIFE-THREATENING emergency! Call 911 immediately. Have the patient sit down, loosen tight clothing. Give aspirin if available.',
        eta: '5-7 minutes',
        vehicle: 'ambulance'
    },
    'severe pain': {
        severity: 'moderate',
        advice: 'Assess location and intensity of pain. Avoid movement. Pain relief may help. If persistent, seek medical attention.',
        eta: '15-20 minutes',
        vehicle: 'ambulance'
    },
    'choking': {
        severity: 'critical',
        advice: 'CRITICAL! Perform Heimlich maneuver immediately. If unsuccessful within 1 minute, call emergency services NOW.',
        eta: '5-7 minutes',
        vehicle: 'ambulance'
    },
    'unconscious': {
        severity: 'critical',
        advice: 'EMERGENCY! Check airway, breathing, circulation. Place in recovery position. Call 911 immediately. Do not move unless in danger.',
        eta: '5-7 minutes',
        vehicle: 'ambulance'
    },
    'bleeding': {
        severity: 'severe',
        advice: 'Apply direct pressure with clean cloth. Elevate the affected area. Do not remove embedded objects. Seek immediate medical care.',
        eta: '10-15 minutes',
        vehicle: 'ambulance'
    },
    'fracture': {
        severity: 'moderate',
        advice: 'Immobilize the affected area. Apply ice if available. Avoid movement. Seek medical attention for proper assessment and treatment.',
        eta: '20-25 minutes',
        vehicle: 'ambulance'
    },
    'other': {
        severity: 'moderate',
        advice: 'Please describe your emergency in detail. Our team will assess and dispatch appropriate assistance.',
        eta: '15-20 minutes',
        vehicle: 'ambulance'
    }
};

let selectedEmergency = null;

function selectEmergency(emergencyType) {
    selectedEmergency = emergencyType;
    
    // Remove previous selection
    document.querySelectorAll('.symptom-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    
    // Mark selected button
    event.target.classList.add('selected');
    
    // Show assessment result
    showEmergencyAssessment(emergencyType);
}

function showEmergencyAssessment(emergencyType) {
    const rules = emergencyRules[emergencyType];
    if (!rules) return;
    
    const resultDiv = document.getElementById('triageResult');
    
    // Determine severity color and background
    let severityColor = '#10b981'; // green
    let backgroundColor = 'rgba(16, 185, 129, 0.1)';
    let severityEmoji = '✓';
    
    if (rules.severity === 'critical') {
        severityColor = '#ef4444'; // red
        backgroundColor = 'rgba(239, 68, 68, 0.1)';
        severityEmoji = '🚨';
    } else if (rules.severity === 'severe') {
        severityColor = '#f59e0b'; // orange
        backgroundColor = 'rgba(245, 158, 11, 0.1)';
        severityEmoji = '⚠️';
    } else if (rules.severity === 'moderate') {
        severityColor = '#f59e0b'; // orange
        backgroundColor = 'rgba(245, 158, 11, 0.1)';
        severityEmoji = '⚠️';
    }
    
    const html = `
        <div style="background: ${backgroundColor}; border: 2px solid ${severityColor}; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <h3 style="color: ${severityColor}; margin-top: 0;">${severityEmoji} Assessment: ${emergencyType.toUpperCase()}</h3>
            <p><strong>Severity Level:</strong> <span style="color: ${severityColor}; font-weight: bold; text-transform: uppercase;">${rules.severity}</span></p>
            <p><strong>Recommended Action:</strong></p>
            <p style="color: #f3f4f6; line-height: 1.6;">${rules.advice}</p>
            <p><strong>Estimated Vehicle ETA:</strong> ${rules.eta}</p>
            <div style="display: flex; gap: 10px; margin-top: 20px;">
                <button onclick="proceedToBooking()" style="flex: 1; padding: 12px; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 14px;">Request Ambulance</button>
                <button onclick="resetEmergency()" style="flex: 1; padding: 12px; background: #374151; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 14px;">Cancel</button>
            </div>
        </div>
    `;
    
    resultDiv.innerHTML = html;
    resultDiv.style.display = 'block';
}

function proceedToBooking() {
    // Hide chatbot section
    const chatbotSection = document.querySelector('.chatbot-section');
    if (chatbotSection) {
        chatbotSection.style.display = 'none';
    }
    
    // Pre-populate emergency description
    const emergencyDesc = document.getElementById('emergencyDescription');
    if (emergencyDesc) {
        emergencyDesc.value = selectedEmergency.toUpperCase();
    }
    
    // Show vehicle selection
    const vehicleSelection = document.getElementById('vehicleSelection');
    if (vehicleSelection) {
        vehicleSelection.style.display = 'block';
        vehicleSelection.scrollIntoView({ behavior: 'smooth' });
    }
}

function resetEmergency() {
    selectedEmergency = null;
    
    // Remove selections
    document.querySelectorAll('.symptom-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    
    // Hide results
    const resultDiv = document.getElementById('triageResult');
    if (resultDiv) {
        resultDiv.style.display = 'none';
        resultDiv.innerHTML = '';
    }
}

let selectedVehicleType = null;

function selectVehicle(vehicleType, element) {
    selectedVehicleType = vehicleType;
    
    // Remove previous selection
    document.querySelectorAll('.vehicle-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    // Mark selected
    element.classList.add('selected');
    
    // Show emergency form
    document.getElementById('emergencyForm').style.display = 'block';
    
    // Scroll to form
    document.getElementById('emergencyForm').scrollIntoView({ behavior: 'smooth' });
}

function handleAmbulanceBooking(event) {
    event.preventDefault();
    
    const name = document.getElementById('emergencyName').value;
    const phone = document.getElementById('emergencyPhone').value;
    const age = document.getElementById('emergencyAge').value || 'Not specified';
    const location = document.getElementById('emergencyLocation').value;
    const description = document.getElementById('emergencyDescription').value;
    
    // Generate booking ID
    const bookingId = 'AMB' + Date.now();
    
    // Save dispatch record
    const dispatch = {
        id: bookingId,
        patientName: name,
        phone,
        age,
        location,
        emergency: description,
        vehicle: selectedVehicleType,
        timestamp: new Date().toLocaleString(),
        status: 'Dispatched',
        eta: Math.floor(Math.random() * 10 + 5) + ' minutes'
    };
    
    medxData.dispatch.push(dispatch);
    
    // Add to emergencies if vehicle is ambulance
    if (selectedVehicleType === 'ambulance') {
        medxData.emergencies.push(dispatch);
    }
    
    saveData();
    
    // Show tracking
    showAmbulanceTracking(dispatch);
}

function showAmbulanceTracking(dispatch) {
    document.getElementById('emergencyForm').style.display = 'none';
    document.getElementById('trackingSection').style.display = 'block';
    
    document.getElementById('bookingId').textContent = dispatch.id;
    
    const vehicleEmoji = {
        'bike': '🚲 Bike',
        'auto': '🛺 Auto',
        'ambulance': '🚑 Ambulance'
    };
    
    document.getElementById('vehicleSelected').textContent = vehicleEmoji[dispatch.vehicle];
    document.getElementById('eta').textContent = dispatch.eta;
    
    // Scroll to tracking
    document.getElementById('trackingSection').scrollIntoView({ behavior: 'smooth' });
}

// Add event listener for ambulance form
document.addEventListener('DOMContentLoaded', function() {
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', handleAmbulanceBooking);
    }
});

// ============================================
// SMS SUPPORT PAGE
// ============================================

function initSMSSupport() {
    const smsForm = document.getElementById('smsForm');
    if (smsForm) {
        smsForm.addEventListener('submit', simulateSMSResponse);
    }
}

function simulateSMSResponse(event) {
    event.preventDefault();
    
    const input = document.getElementById('smsInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Add user message
    addSMSMessage(message, 'sent');
    input.value = '';
    
    // Simulate response
    setTimeout(() => {
        const response = generateSMSResponse(message);
        addSMSMessage(response, 'received');
    }, 1000);
}

function addSMSMessage(message, type) {
    const container = document.getElementById('smsChatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.innerHTML = `<p>${message}</p>`;
    container.appendChild(messageDiv);
    container.scrollTop = container.scrollHeight;
}

function generateSMSResponse(message) {
    const msg = message.toLowerCase();
    
    // Basic SMS triage simulation
    if (msg.includes('fever') || msg.includes('temperature')) {
        return 'Your fever symptoms indicate MINOR condition. Rest, drink water, and take paracetamol. If temperature > 103F or persists > 3 days, book doctor consultation. Reply BOOK to schedule.';
    } else if (msg.includes('cough')) {
        return 'Cough detected - MINOR to MODERATE. Use cough syrup, drink warm fluids. If persists > 2 weeks, see doctor. Reply BOOK to schedule doctor appointment.';
    } else if (msg.includes('chest pain') || msg.includes('chest')) {
        return '🚨 SEVERE! Chest pain requires IMMEDIATE medical attention! Call our emergency helpline: 1800-633-4357 NOW or press EMERGENCY to dispatch ambulance.';
    } else if (msg.includes('injury') || msg.includes('bleeding')) {
        return 'Injury detected - MODERATE to SEVERE. Apply first aid immediately. Reply AMBULANCE to request emergency vehicle dispatch.';
    } else if (msg.includes('book')) {
        return 'Great! To book doctor consultation, visit MedX app or call 1800-633-4357. Your consultation will be scheduled within 24 hours.';
    } else if (msg.includes('ambulance') || msg.includes('emergency')) {
        return 'Emergency dispatch initiated! An ambulance will reach you within 15-20 minutes. Stay calm and ensure location access is enabled.';
    } else {
        return 'Thanks for your message. For symptom assessment, describe your symptom with details (e.g., "Fever 101" or "Cough persistent"). Reply HELP for format guide.';
    }
}

// ============================================
// ADMIN DASHBOARD
// ============================================

function initAdminDashboard() {
    if (medxData.patients.length === 0) {
        addDemoData();
    }
    
    updateDashboardStats();
    displayConsultationsTable();
    
    // Tab functionality
    window.switchTab = function(tabName) {
        document.querySelectorAll('.tab-content').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const tabId = tabName + 'Tab';
        const tabElement = document.getElementById(tabId);
        if (tabElement) {
            tabElement.classList.add('active');
        }
        
        // Mark clicked button as active
        event.target.classList.add('active');
        
        if (tabName === 'consultations') {
            displayConsultationsTable();
        } else if (tabName === 'rides') {
            displayRidesTable();
        } else if (tabName === 'treatments') {
            displayTreatmentsCards();
        } else if (tabName === 'chats') {
            displayChatsHistory();
        }
    };
}

function updateDashboardStats() {
    document.getElementById('totalConsultations').textContent = medxData.consultations.length;
    document.getElementById('totalRides').textContent = medxData.dispatch.length;
    document.getElementById('totalChats').textContent = medxData.patients.length;
    document.getElementById('totalTreatments').textContent = medxData.consultations.length;
}

// Display Consultations in Table Format
function displayConsultationsTable() {
    const tbody = document.getElementById('consultationsList');
    
    if (medxData.consultations.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No consultations booked yet.</td></tr>';
        return;
    }
    
    let html = '';
    medxData.consultations.forEach(cons => {
        html += `
            <tr>
                <td><strong>${cons.id}</strong></td>
                <td>${cons.dateTime}</td>
                <td><span style="background: #3b82f6; color: white; padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.85rem;">${cons.type}</span></td>
                <td>${cons.symptoms}</td>
                <td><span style="background: #10b981; color: white; padding: 0.25rem 0.5rem; border-radius: 4px; font-weight: bold;">${cons.status}</span></td>
                <td><button class="btn btn-primary" style="padding: 0.5rem 1rem; font-size: 0.85rem;" onclick="alert('Consultation Details:\\nName: ${cons.name}\\nAge: ${cons.age}\\nPhone: ${cons.phone}\\nSymptoms: ${cons.symptoms}\\nType: ${cons.type}\\nStatus: ${cons.status}')">View</button></td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}

// Display Emergency Rides in Table Format
function displayRidesTable() {
    const tbody = document.getElementById('ridesList');
    
    if (medxData.dispatch.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No emergency rides booked yet.</td></tr>';
        return;
    }
    
    let html = '';
    medxData.dispatch.forEach(ride => {
        const vehicleEmoji = {
            'bike': '🚲 Bike',
            'auto': '🛺 Auto',
            'ambulance': '🚑 Ambulance'
        };
        
        html += `
            <tr>
                <td><strong>${ride.id}</strong></td>
                <td>${ride.timestamp}</td>
                <td>${vehicleEmoji[ride.vehicle] || ride.vehicle}</td>
                <td>${ride.location}</td>
                <td><span style="background: #f59e0b; color: white; padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.85rem;">${ride.eta}</span></td>
                <td><span style="background: #10b981; color: white; padding: 0.25rem 0.5rem; border-radius: 4px; font-weight: bold;">${ride.status}</span></td>
                <td><button class="btn btn-primary" style="padding: 0.5rem 1rem; font-size: 0.85rem;" onclick="alert('Ride Details:\\nPatient: ${ride.patientName}\\nLocation: ${ride.location}\\nVehicle: ${ride.vehicle}\\nETA: ${ride.eta}\\nEmergency: ${ride.emergency}')">View</button></td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}

// Display Treatment History in Card Format
function displayTreatmentsCards() {
    const container = document.getElementById('treatmentsList');
    
    if (medxData.consultations.length === 0) {
        container.innerHTML = '<div class="empty-state" style="grid-column: 1/-1; padding: 2rem; text-align: center;">No treatment records found. Your treatment history will appear here.</div>';
        return;
    }
    
    let html = '';
    medxData.consultations.forEach((cons, index) => {
        html += `
            <div class="treatment-card" style="background: var(--bg-dark); border: 1px solid var(--border-color); border-radius: 8px; padding: 1.5rem; margin-bottom: 1rem;">
                <div style="display: flex; justify-content: space-between; align-items: start;">
                    <div>
                        <h3 style="color: var(--primary-color); margin-bottom: 0.5rem;">💊 Treatment #${index + 1}</h3>
                        <p style="color: rgba(243, 244, 246, 0.6); margin-bottom: 0.5rem;"><strong>Date:</strong> ${cons.dateTime}</p>
                        <p style="color: rgba(243, 244, 246, 0.6); margin-bottom: 0.5rem;"><strong>Type:</strong> ${cons.type}</p>
                        <p style="color: rgba(243, 244, 246, 0.6); margin-bottom: 0.5rem;"><strong>Symptoms:</strong> ${cons.symptoms}</p>
                        <p style="color: rgba(243, 244, 246, 0.6);"><strong>Status:</strong> <span style="background: #10b981; color: white; padding: 0.25rem 0.5rem; border-radius: 4px;">${cons.status}</span></p>
                    </div>
                    <span style="background: #3b82f6; color: white; padding: 0.5rem 1rem; border-radius: 50%; width: 50px; height: 50px; display: flex; align-items: center; justify-content: center; font-size: 1.2rem;">✓</span>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Display AI Chat History
function displayChatsHistory() {
    const container = document.getElementById('chatsList');
    
    if (medxData.patients.length === 0) {
        container.innerHTML = '<div class="empty-state" style="grid-column: 1/-1; padding: 2rem; text-align: center;">No chat history found. Your AI assessments will appear here.</div>';
        return;
    }
    
    let html = '';
    medxData.patients.forEach((patient, index) => {
        const severity = patient.triageLevel === 'MINOR' ? '🟢' : patient.triageLevel === 'MODERATE' ? '🟡' : '🔴';
        const severityText = patient.triageLevel === 'MINOR' ? 'Minor' : patient.triageLevel === 'MODERATE' ? 'Moderate' : 'Severe';
        
        html += `
            <div class="chat-history-card" style="background: var(--bg-dark); border: 1px solid var(--border-color); border-radius: 8px; padding: 1.5rem; margin-bottom: 1rem;">
                <div style="display: flex; justify-content: space-between; align-items: start;">
                    <div style="flex: 1;">
                        <h3 style="color: var(--primary-color); margin-bottom: 0.5rem;">💬 Assessment #${index + 1}</h3>
                        <p style="color: rgba(243, 244, 246, 0.6); margin-bottom: 0.5rem;"><strong>Date & Time:</strong> ${patient.timestamp}</p>
                        <p style="color: rgba(243, 244, 246, 0.6); margin-bottom: 0.5rem;"><strong>Symptoms Reported:</strong> ${patient.symptoms}</p>
                        <p style="color: rgba(243, 244, 246, 0.6);"><strong>Status:</strong> ${patient.status}</p>
                    </div>
                    <div style="text-align: right;">
                        <span style="font-size: 2rem; display: block; margin-bottom: 0.5rem;">${severity}</span>
                        <span style="background: #3b82f6; color: white; padding: 0.5rem 1rem; border-radius: 4px; font-weight: bold; display: inline-block;">${severityText}</span>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function filterConsultations() {
    const input = document.getElementById('searchConsultation').value.toLowerCase();
    const rows = document.querySelectorAll('#consultationsList tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(input) ? '' : 'none';
    });
}

function filterRides() {
    const input = document.getElementById('searchRide').value.toLowerCase();
    const rows = document.querySelectorAll('#ridesList tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(input) ? '' : 'none';
    });
}

function filterTreatments() {
    const input = document.getElementById('searchTreatment').value.toLowerCase();
    const cards = document.querySelectorAll('.treatment-card');
    
    cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(input) ? '' : 'none';
    });
}

function filterChats() {
    const input = document.getElementById('searchChat').value.toLowerCase();
    const cards = document.querySelectorAll('.chat-history-card');
    
    cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(input) ? '' : 'none';
    });
}

function displayPatients() {
    const tbody = document.getElementById('patientsList');
    
    if (medxData.patients.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No patients yet.</td></tr>';
        return;
    }
    
    let html = '';
    medxData.patients.forEach(patient => {
        html += `
            <tr>
                <td>${patient.id}</td>
                <td>${patient.name || 'Anonymous'}</td>
                <td>${patient.age || 'N/A'}</td>
                <td>${patient.symptoms}</td>
                <td>
                    <span style="
                        padding: 0.3rem 0.6rem;
                        border-radius: 4px;
                        font-weight: 600;
                        color: white;
                        background: ${getTriageColor(patient.triageLevel)};
                    ">
                        ${patient.triageLevel}
                    </span>
                </td>
                <td>${patient.status}</td>
                <td>
                    ${patient.triageLevel === 'SEVERE' ? 
                        `<button class="btn btn-danger" onclick="markEmergency('${patient.id}')">Mark Emergency</button>` : 
                        '<span style="color: #6b7280;">--</span>'
                    }
                </td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}

function displayEmergencies() {
    const container = document.getElementById('emergencyList');
    
    if (medxData.emergencies.length === 0) {
        container.innerHTML = '<div class="empty-state">No emergency cases at the moment.</div>';
        return;
    }
    
    let html = '';
    medxData.emergencies.forEach(emergency => {
        html += `
            <div class="emergency-item">
                <h4>${emergency.patientName} (${emergency.id})</h4>
                <p><strong>Condition:</strong> ${emergency.emergency}</p>
                <p><strong>Vehicle:</strong> ${emergency.vehicle}</p>
                <p><strong>Status:</strong> <span style="color: #dc2626; font-weight: bold;">EMERGENCY</span></p>
                <p><strong>ETA:</strong> ${emergency.eta}</p>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function displayDispatch() {
    const container = document.getElementById('dispatchList');
    
    if (medxData.dispatch.length === 0) {
        container.innerHTML = '<div class="empty-state">No dispatch records yet.</div>';
        return;
    }
    
    let html = '';
    medxData.dispatch.forEach(disp => {
        const statusColor = disp.status === 'Dispatched' ? '#f59e0b' : '#10b981';
        html += `
            <div class="dispatch-item">
                <h4>${disp.patientName} (${disp.id})</h4>
                <p><strong>Vehicle Type:</strong> ${disp.vehicle}</p>
                <p><strong>Location:</strong> ${disp.location}</p>
                <p><strong>Status:</strong> <span style="color: ${statusColor}; font-weight: bold;">${disp.status}</span></p>
                <p><strong>ETA:</strong> ${disp.eta}</p>
                <p><strong>Dispatched:</strong> ${disp.timestamp}</p>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

function filterPatients() {
    const searchTerm = document.getElementById('searchPatient').value.toLowerCase();
    const rows = document.querySelectorAll('#patientsList tr');
    
    rows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    });
}

function markEmergency(patientId) {
    const patient = medxData.patients.find(p => p.id === patientId);
    if (patient) {
        // Create emergency record
        const emergency = {
            ...patient,
            status: 'Emergency Marked'
        };
        medxData.emergencies.push(emergency);
        saveData();
        updateDashboardStats();
        displayPatients();
        displayEmergencies();
        alert('Patient marked as emergency and dispatch triggered!');
    }
}

function getTriageColor(level) {
    switch(level) {
        case 'MINOR': return '#10b981';
        case 'MODERATE': return '#f59e0b';
        case 'SEVERE': return '#dc2626';
        default: return '#6b7280';
    }
}

function closeModal() {
    const modal = document.getElementById('emergencyModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// ============================================
// Demo Data
// ============================================

function addDemoData() {
    // Demo patients
    medxData.patients = [
        {
            id: 'PAT001',
            name: 'Ramesh Kumar',
            age: 45,
            symptoms: 'fever',
            triageLevel: 'MINOR',
            status: 'Home care advised',
            timestamp: new Date(Date.now() - 3600000).toLocaleString()
        },
        {
            id: 'PAT002',
            name: 'Priya Singh',
            age: 32,
            symptoms: 'chest pain',
            triageLevel: 'SEVERE',
            status: 'Emergency',
            timestamp: new Date(Date.now() - 1800000).toLocaleString()
        },
        {
            id: 'PAT003',
            name: 'Vikram Patel',
            age: 67,
            symptoms: 'difficulty breathing',
            triageLevel: 'SEVERE',
            status: 'Ambulance dispatched',
            timestamp: new Date().toLocaleString()
        }
    ];
    
    // Demo consultations
    medxData.consultations = [
        {
            id: 'CON001',
            name: 'Anita Desai',
            age: 28,
            phone: '9876543210',
            symptoms: 'persistent cough',
            dateTime: '2026-01-28T10:00',
            type: 'video',
            status: 'Confirmed',
            timestamp: new Date().toLocaleString()
        }
    ];
    
    // Demo dispatch
    medxData.dispatch = [
        {
            id: 'AMB001',
            patientName: 'Priya Singh',
            phone: '9123456789',
            age: 32,
            location: 'Rural Hospital Road, Karnataka',
            emergency: 'Severe chest pain',
            vehicle: 'ambulance',
            status: 'Dispatched',
            eta: '12 minutes',
            timestamp: new Date().toLocaleString()
        }
    ];
    
    // Demo emergencies
    medxData.emergencies = medxData.dispatch.filter(d => d.vehicle === 'ambulance');
    
    saveData();
}

// ============================================
// Utility Functions
// ============================================

// Export data as JSON
function exportData() {
    const dataStr = JSON.stringify(medxData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'medx-data.json';
    link.click();
}

// Clear all data
function clearAllData() {
    if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
        medxData.patients = [];
        medxData.consultations = [];
        medxData.emergencies = [];
        medxData.dispatch = [];
        saveData();
        location.reload();
    }
}

// Get triage color by severity
function getTriageSeverity(symptoms) {
    if (symptoms.includes('chest pain') || symptoms.includes('unconscious') || symptoms.includes('difficulty breathing')) {
        return 'SEVERE';
    } else if (symptoms.includes('injury') || symptoms.includes('bleeding')) {
        return 'MODERATE';
    } else {
        return 'MINOR';
    }
}

console.log('MedX Application Loaded Successfully!');
