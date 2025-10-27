// Data Storage
let surveyData = JSON.parse(localStorage.getItem('surveyData')) || [];

// Chart instances
let satisfactionChart, genderChart, educationChart, scatterChart;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();
    initializeTabs();
    initializeForm();
    loadData();
    updateAnalysis();
});

// Tab Navigation
function initializeTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');
            
            // Remove active class from all tabs
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked tab
            button.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
            
            // Update analysis when switching to analysis tab
            if (targetTab === 'analysis') {
                updateAnalysis();
            }
        });
    });
}

// Form Initialization
function initializeForm() {
    const form = document.getElementById('surveyForm');
    const satisfactionInput = document.getElementById('satisfaction');
    const satisfactionDisplay = document.getElementById('satisfactionDisplay');
    
    // Update satisfaction display in real-time
    satisfactionInput.addEventListener('input', (e) => {
        satisfactionDisplay.textContent = e.target.value;
    });
    
    form.addEventListener('submit', handleFormSubmit);
    
    // Clear data button - use event delegation
    const clearDataBtn = document.getElementById('clearData');
    if (clearDataBtn) {
        clearDataBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
                surveyData = [];
                localStorage.setItem('surveyData', JSON.stringify(surveyData));
                loadData();
                updateAnalysis();
                showSuccessMessage('All data has been cleared.');
            }
        });
    }
}

// Handle Form Submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = {
        id: Date.now(),
        name: document.getElementById('respondentName').value.trim(),
        age: parseInt(document.getElementById('age').value),
        gender: document.getElementById('gender').value,
        education: document.getElementById('education').value,
        satisfaction: parseInt(document.getElementById('satisfaction').value),
        income: parseInt(document.getElementById('income').value),
        city: document.getElementById('city').value.trim(),
        comments: document.getElementById('comments').value.trim(),
        date: new Date().toLocaleString()
    };
    
    // Validate data
    if (validateFormData(formData)) {
        surveyData.push(formData);
        localStorage.setItem('surveyData', JSON.stringify(surveyData));
        
        // Reset form
        document.getElementById('surveyForm').reset();
        document.getElementById('satisfactionDisplay').textContent = '5';
        
        // Update UI
        loadData();
        updateAnalysis();
        
        // Show success message
        showSuccessMessage('Data entered successfully!');
        
        // Switch to analysis tab
        setTimeout(() => {
            document.querySelector('[data-tab="analysis"]').click();
        }, 1500);
    }
}

// Validate Form Data
function validateFormData(data) {
    if (!data.name || data.name.length < 2) {
        alert('Please enter a valid name (at least 2 characters).');
        return false;
    }
    
    if (data.age < 1 || data.age > 120) {
        alert('Please enter a valid age between 1 and 120.');
        return false;
    }
    
    if (!data.gender) {
        alert('Please select a gender.');
        return false;
    }
    
    if (!data.education) {
        alert('Please select an education level.');
        return false;
    }
    
    if (data.satisfaction < 1 || data.satisfaction > 10) {
        alert('Please enter a satisfaction rating between 1 and 10.');
        return false;
    }
    
    if (data.income < 0) {
        alert('Please enter a valid income amount.');
        return false;
    }
    
    if (!data.city || data.city.length < 2) {
        alert('Please enter a valid city name.');
        return false;
    }
    
    return true;
}

// Load Data into Table
function loadData() {
    const tbody = document.getElementById('dataTableBody');
    tbody.innerHTML = '';
    
    if (surveyData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 30px;">No data available. Start entering data!</td></tr>';
        return;
    }
    
    surveyData.forEach(data => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${data.name}</td>
            <td>${data.age}</td>
            <td>${data.gender}</td>
            <td>${data.education}</td>
            <td>${data.satisfaction}/10</td>
            <td>$${data.income.toLocaleString()}</td>
            <td>${data.city}</td>
            <td>${data.date}</td>
            <td><button class="btn btn-danger btn-sm delete-btn" data-id="${data.id}">Delete</button></td>
        `;
        tbody.appendChild(row);
    });
    
    // Add event listeners to all delete buttons
    const deleteButtons = tbody.querySelectorAll('.delete-btn');
    deleteButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const id = parseInt(this.getAttribute('data-id'));
            deleteData(id);
        });
    });
}

// Delete Data Entry
function deleteData(id) {
    if (confirm('Are you sure you want to delete this entry?')) {
        surveyData = surveyData.filter(data => data.id !== id);
        localStorage.setItem('surveyData', JSON.stringify(surveyData));
        loadData();
        updateAnalysis();
        showSuccessMessage('Entry deleted successfully.');
    }
}

// Update Analysis
function updateAnalysis() {
    if (surveyData.length === 0) {
        clearCharts();
        return;
    }
    
    updateStatistics();
    updateCharts();
    updateInsights();
}

// Update Statistics
function updateStatistics() {
    const totalResponses = surveyData.length;
    const avgSatisfaction = (surveyData.reduce((sum, d) => sum + d.satisfaction, 0) / totalResponses).toFixed(1);
    const avgAge = (surveyData.reduce((sum, d) => sum + d.age, 0) / totalResponses).toFixed(1);
    const avgIncome = (surveyData.reduce((sum, d) => sum + d.income, 0) / totalResponses).toFixed(0);
    
    document.getElementById('totalResponses').textContent = totalResponses;
    document.getElementById('avgSatisfaction').textContent = avgSatisfaction;
    document.getElementById('avgAge').textContent = avgAge;
    document.getElementById('avgIncome').textContent = '$' + parseInt(avgIncome).toLocaleString();
}

// Update Charts
function updateCharts() {
    // Satisfaction Distribution Chart
    const satisfactionData = Array.from({length: 10}, (_, i) => 
        surveyData.filter(d => d.satisfaction === i + 1).length
    );
    
    updateSatisfactionChart(satisfactionData);
    
    // Gender Distribution Chart
    const genderCounts = {};
    surveyData.forEach(d => {
        genderCounts[d.gender] = (genderCounts[d.gender] || 0) + 1;
    });
    
    updateGenderChart(genderCounts);
    
    // Education Level Chart
    const educationCounts = {};
    surveyData.forEach(d => {
        educationCounts[d.education] = (educationCounts[d.education] || 0) + 1;
    });
    
    updateEducationChart(educationCounts);
    
    // Scatter Chart (Age vs Satisfaction)
    updateScatterChart();
}

// Update Satisfaction Chart
function updateSatisfactionChart(data) {
    const ctx = document.getElementById('satisfactionChart').getContext('2d');
    
    if (satisfactionChart) {
        satisfactionChart.destroy();
    }
    
    satisfactionChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Array.from({length: 10}, (_, i) => i + 1),
            datasets: [{
                label: 'Number of Responses',
                data: data,
                backgroundColor: 'rgba(99, 102, 241, 0.8)',
                borderColor: 'rgba(99, 102, 241, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

// Update Gender Chart
function updateGenderChart(data) {
    const ctx = document.getElementById('genderChart').getContext('2d');
    
    if (genderChart) {
        genderChart.destroy();
    }
    
    genderChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(data),
            datasets: [{
                data: Object.values(data),
                backgroundColor: [
                    'rgba(99, 102, 241, 0.8)',
                    'rgba(139, 92, 246, 0.8)',
                    'rgba(236, 72, 153, 0.8)',
                    'rgba(139, 92, 246, 0.4)'
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// Update Education Chart
function updateEducationChart(data) {
    const ctx = document.getElementById('educationChart').getContext('2d');
    
    if (educationChart) {
        educationChart.destroy();
    }
    
    educationChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: Object.keys(data),
            datasets: [{
                data: Object.values(data),
                backgroundColor: [
                    'rgba(99, 102, 241, 0.8)',
                    'rgba(139, 92, 246, 0.8)',
                    'rgba(236, 72, 153, 0.8)',
                    'rgba(251, 191, 36, 0.8)',
                    'rgba(16, 185, 129, 0.8)'
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

// Update Scatter Chart
function updateScatterChart() {
    const ctx = document.getElementById('scatterChart').getContext('2d');
    
    if (scatterChart) {
        scatterChart.destroy();
    }
    
    scatterChart = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [{
                label: 'Age vs Satisfaction',
                data: surveyData.map(d => ({x: d.age, y: d.satisfaction})),
                backgroundColor: 'rgba(99, 102, 241, 0.6)',
                borderColor: 'rgba(99, 102, 241, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Age'
                    },
                    beginAtZero: false
                },
                y: {
                    title: {
                        display: true,
                        text: 'Satisfaction'
                    },
                    beginAtZero: false,
                    max: 10
                }
            }
        }
    });
}

// Clear Charts
function clearCharts() {
    if (satisfactionChart) satisfactionChart.destroy();
    if (genderChart) genderChart.destroy();
    if (educationChart) educationChart.destroy();
    if (scatterChart) scatterChart.destroy();
    
    document.getElementById('totalResponses').textContent = '0';
    document.getElementById('avgSatisfaction').textContent = '0';
    document.getElementById('avgAge').textContent = '0';
    document.getElementById('avgIncome').textContent = '$0';
}

// Update Insights
function updateInsights() {
    const insightsContainer = document.getElementById('insights');
    insightsContainer.innerHTML = '';
    
    if (surveyData.length === 0) {
        insightsContainer.innerHTML = '<p>No data available for insights.</p>';
        return;
    }
    
    const insights = [];
    
    // Insight 1: Overall satisfaction
    const avgSatisfaction = surveyData.reduce((sum, d) => sum + d.satisfaction, 0) / surveyData.length;
    if (avgSatisfaction >= 7) {
        insights.push({
            title: 'High Satisfaction',
            text: `Respondents show high satisfaction with an average rating of ${avgSatisfaction.toFixed(1)}/10.`
        });
    } else if (avgSatisfaction >= 5) {
        insights.push({
            title: 'Moderate Satisfaction',
            text: `Overall satisfaction is moderate at ${avgSatisfaction.toFixed(1)}/10. There's room for improvement.`
        });
    } else {
        insights.push({
            title: 'Low Satisfaction',
            text: `Respondents show low satisfaction with an average rating of ${avgSatisfaction.toFixed(1)}/10. Immediate action needed.`
        });
    }
    
    // Insight 2: Gender analysis
    const genderCounts = {};
    surveyData.forEach(d => {
        genderCounts[d.gender] = (genderCounts[d.gender] || 0) + 1;
    });
    const mostCommonGender = Object.keys(genderCounts).reduce((a, b) => 
        genderCounts[a] > genderCounts[b] ? a : b
    );
    insights.push({
        title: 'Demographics',
        text: `The largest group in our survey is ${mostCommonGender} with ${genderCounts[mostCommonGender]} responses.`
    });
    
    // Insight 3: Education analysis
    const educationCounts = {};
    surveyData.forEach(d => {
        educationCounts[d.education] = (educationCounts[d.education] || 0) + 1;
    });
    const mostCommonEducation = Object.keys(educationCounts).reduce((a, b) => 
        educationCounts[a] > educationCounts[b] ? a : b
    );
    insights.push({
        title: 'Education Background',
        text: `Most respondents have a ${mostCommonEducation} level of education.`
    });
    
    // Insight 4: Age-Satisfaction correlation
    const ages = surveyData.map(d => d.age);
    const satisfactions = surveyData.map(d => d.satisfaction);
    const correlation = calculateCorrelation(ages, satisfactions);
    
    if (Math.abs(correlation) > 0.3) {
        const direction = correlation > 0 ? 'positive' : 'negative';
        insights.push({
            title: 'Age-Satisfaction Correlation',
            text: `There is a ${direction} correlation (${correlation.toFixed(2)}) between age and satisfaction levels.`
        });
    }
    
    // Insight 5: Income analysis
    const avgIncome = surveyData.reduce((sum, d) => sum + d.income, 0) / surveyData.length;
    const medianIncome = calculateMedian(surveyData.map(d => d.income));
    insights.push({
        title: 'Income Analysis',
        text: `Average income is $${avgIncome.toFixed(0)} with a median of $${medianIncome.toFixed(0)}.`
    });
    
    // Display insights
    insights.forEach(insight => {
        const insightDiv = document.createElement('div');
        insightDiv.className = 'insight-item';
        insightDiv.innerHTML = `
            <strong>${insight.title}</strong>
            ${insight.text}
        `;
        insightsContainer.appendChild(insightDiv);
    });
}

// Calculate Correlation
function calculateCorrelation(x, y) {
    const n = x.length;
    const meanX = x.reduce((a, b) => a + b) / n;
    const meanY = y.reduce((a, b) => a + b) / n;
    
    let numerator = 0;
    let sumXSquared = 0;
    let sumYSquared = 0;
    
    for (let i = 0; i < n; i++) {
        const dx = x[i] - meanX;
        const dy = y[i] - meanY;
        numerator += dx * dy;
        sumXSquared += dx * dx;
        sumYSquared += dy * dy;
    }
    
    const denominator = Math.sqrt(sumXSquared * sumYSquared);
    return denominator === 0 ? 0 : numerator / denominator;
}

// Calculate Median
function calculateMedian(arr) {
    const sorted = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 
        ? (sorted[mid - 1] + sorted[mid]) / 2 
        : sorted[mid];
}

// Show Success Message
function showSuccessMessage(message) {
    const container = document.querySelector('.container');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'success-message';
    messageDiv.textContent = message;
    
    container.insertBefore(messageDiv, container.firstChild);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

// Initialize Theme (Dark Mode)
function initializeTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = themeToggle.querySelector('.theme-icon');
    
    // Check for saved theme preference or default to light mode
    const savedTheme = localStorage.getItem('theme') || 'light';
    
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeIcon.textContent = '☀️';
    }
    
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        
        if (document.body.classList.contains('dark-mode')) {
            themeIcon.textContent = '☀️';
            localStorage.setItem('theme', 'dark');
        } else {
            themeIcon.textContent = '🌙';
            localStorage.setItem('theme', 'light');
        }
    });
}

// Export Data Function - Must be globally accessible
window.exportData = function(format) {
    if (surveyData.length === 0) {
        alert('No data to export. Please enter some data first.');
        return;
    }
    
    if (format === 'csv') {
        exportToCSV();
    } else if (format === 'json') {
        exportToJSON();
    }
}

// Export to CSV
function exportToCSV() {
    // Define CSV headers
    const headers = ['Name', 'Age', 'Gender', 'Education', 'Satisfaction', 'Income', 'City', 'Comments', 'Date'];
    
    // Create CSV content
    let csvContent = headers.join(',') + '\n';
    
    surveyData.forEach(data => {
        const row = [
            `"${data.name}"`,
            data.age,
            `"${data.gender}"`,
            `"${data.education}"`,
            data.satisfaction,
            data.income,
            `"${data.city}"`,
            `"${data.comments || ''}"`,
            `"${data.date}"`
        ];
        csvContent += row.join(',') + '\n';
    });
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `survey_data_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showSuccessMessage('CSV file downloaded successfully!');
}

// Export to JSON
function exportToJSON() {
    // Create JSON content (pretty printed)
    const jsonContent = JSON.stringify(surveyData, null, 2);
    
    // Create download link
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `survey_data_${new Date().toISOString().split('T')[0]}.json`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showSuccessMessage('JSON file downloaded successfully!');
}

