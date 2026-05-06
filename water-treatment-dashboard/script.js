// Wait until the HTML document is fully loaded before executing our script
document.addEventListener('DOMContentLoaded', () => {

    // 1. SELECT DOM ELEMENTS 
    const form = document.getElementById('calc-form');
    const resultsSection = document.getElementById('results');
    const tableBody = document.getElementById('table-body');
    const errorMessage = document.getElementById('error-message');
    
    // Select summary labels to display final calculated metrics
    const avgFlowResult = document.getElementById('avg-flow-result');
    const totalChlorineResult = document.getElementById('total-chlorine-result');

    // Chart variable (keeps track of existing chart instances to update cleanly)
    let flowChart = null;

    // 2. FORM SUBMISSION EVENT LISTENER
    form.addEventListener('submit', (e) => {
        // Prevent default browser refresh upon submission
        e.preventDefault();

        // Clear any previous error messages
        errorMessage.textContent = '';

        // Retrieve and parse inputs from HTML form
        const flow = parseFloat(document.getElementById('flow').value);
        const dose = parseFloat(document.getElementById('dose').value);
        const strength = parseFloat(document.getElementById('strength').value);
        const days = parseInt(document.getElementById('days').value, 10);

        // 3. SIMPLE INPUT VALIDATION
        if (isNaN(flow) || flow <= 0) {
            errorMessage.textContent = 'Please enter a valid positive Water Flow.';
            return;
        }
        if (isNaN(dose) || dose <= 0) {
            errorMessage.textContent = 'Please enter a valid positive Chlorine Dose.';
            return;
        }
        if (isNaN(strength) || strength <= 0 || strength > 100) {
            errorMessage.textContent = 'Strength must be between 0 and 100.';
            return;
        }
        if (isNaN(days) || days < 1 || days > 5) {
            errorMessage.textContent = 'Number of days must be between 1 and 5 (as per requirements).';
            return;
        }

        // 4. PERFORM CORE CALCULATIONS (Strictly following the provided formula syntax)
        
        // Flow(L) = Flow * 1000
        const flowLiters = flow * 1000;
        
        // Chlorine(kg) = (Flow * Dose) / 1,000,000 
        const chlorineKgPerDay = (flow * dose) / 1000000;

        // Solution(L) = Chlorine / (Strength / 100)
        const solutionLitersPerDay = chlorineKgPerDay / (strength / 100);

        // Tracker Variables for Summary Aggregations
        let totalFlow = 0;
        let totalChlorine = 0;
        
        // Arrays to hold data for the Chart.js visualization
        const chartLabels = [];
        const chartDataFlow = [];

        // Clear out the previous table rows if calculating again
        tableBody.innerHTML = '';

        // 5. ITERATE THROUGH SELECTED NUMBER OF DAYS AND RENDER DATA
        for (let i = 1; i <= days; i++) {
            // For a beginner-friendly simulation, we assume daily values are constant
            const dailyFlowM3 = flow;
            const dailyChlorineKg = chlorineKgPerDay;
            const dailySolutionL = solutionLitersPerDay;

            // Add calculations to the aggregate variables
            totalFlow += dailyFlowM3;
            totalChlorine += dailyChlorineKg;

            // Push specific day stats into the chart respective arrays
            chartLabels.push(`Day ${i}`);
            chartDataFlow.push(dailyFlowM3);

            // Construct new Table Row element dynamically
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>Day ${i}</td>
                <td>${dailyFlowM3.toFixed(2)}</td>
                <td>${dailyChlorineKg.toFixed(4)}</td>
                <td>${dailySolutionL.toFixed(2)}</td>
            `;
            // Append the row directly into the Table Body HTML
            tableBody.appendChild(tr);
        }

        // 6. PROCESS AND UPDATE SUMMARY SECTION
        const averageFlow = totalFlow / days;
        avgFlowResult.textContent = `${averageFlow.toFixed(2)} m³/day`;
        totalChlorineResult.textContent = `${totalChlorine.toFixed(4)} kg`;

        // 7. RENDER/UPDATE CHART.JS GRAPH
        try {
            updateChart(chartLabels, chartDataFlow);
        } catch (error) {
            console.error("Chart rendering encountered an error (likely due to offline script blocking): ", error);
        }

        // 8. REVEAL THE RESULTS SECTION IN THE BROWSER
        resultsSection.style.display = 'flex';
    });

    /**
     * Helper function to instantiate and update Chart.js logic effortlessly
     * @param {Array} labels - Chart X-axis arrays (E.g. "Day 1", "Day 2")
     * @param {Array} data - Chart Y-axis values arrays 
     */
    function updateChart(labels, data) {
        // Point to the canvas element inside the DOM
        const ctx = document.getElementById('flowChart').getContext('2d');

        // Prevent instances of charts overlapping by destroying old references
        if (flowChart) {
            flowChart.destroy();
        }

        // Initialize new Chart Configuration
        flowChart = new Chart(ctx, {
            type: 'line', 
            data: {
                labels: labels,
                datasets: [{
                    label: 'Water Flow (m³/day)',
                    data: data,
                    borderColor: '#0ea5e9', // Ocean blue Primary
                    backgroundColor: 'rgba(14, 165, 233, 0.15)', // Light blue area fill
                    borderWidth: 3,
                    pointBackgroundColor: '#ffffff',
                    pointBorderColor: '#0ea5e9',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    fill: true,
                    tension: 0.3 // Smooth curves visually appealing
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { 
                            color: '#475569', // Slate gray
                            font: { family: 'Inter', weight: '600' }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'Flow (m³/day)', color: '#64748b', font: { weight: '600' } },
                        ticks: { color: '#64748b' },
                        grid: { color: '#e2e8f0', drawBorder: false } // very subtle grid lines
                    },
                    x: {
                        title: { display: true, text: 'Day', color: '#64748b', font: { weight: '600' } },
                        ticks: { color: '#64748b' },
                        grid: { color: '#e2e8f0', drawBorder: false }
                    }
                }
            }
        });
    }
});
