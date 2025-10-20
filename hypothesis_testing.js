// Binomial Distribution, Alpha, and Type I Error Demo

// Global state
let simulationData = {
    total: 0,
    type1Errors: 0,
    type2Errors: 0,
    correct: 0
};

let currentScenario = 'fair'; // 'fair' or 'trick'
let trickCoinProbability = 0.70; // 70% heads for trick coin

// Binomial probability function
function binomialProbability(n, k, p) {
    function factorial(num) {
        if (num === 0 || num === 1) return 1;
        let result = 1;
        for (let i = 2; i <= num; i++) {
            result *= i;
        }
        return result;
    }
    
    const combinations = factorial(n) / (factorial(k) * factorial(n - k));
    return combinations * Math.pow(p, k) * Math.pow(1 - p, n - k);
}

// Calculate cumulative probability from k to n
function cumulativeProbability(n, k, p) {
    let sum = 0;
    for (let i = k; i <= n; i++) {
        sum += binomialProbability(n, i, p);
    }
    return sum;
}

// Find cutoff value for given alpha
function findCutoff(n, targetAlpha) {
    const p = 0.5; // fair coin
    
    // Start from the extreme and work backwards
    // We want to find the smallest k where P(X >= k) <= targetAlpha
    for (let k = n; k >= 0; k--) {
        const cumProb = cumulativeProbability(n, k, p);
        if (cumProb > targetAlpha) {
            // This k has too much probability, so use k+1
            return Math.min(k + 1, n);
        }
    }
    // If we get here, even k=0 doesn't exceed alpha
    return 0;
}

// Two-tailed cutoff (like original demo)
function findCutoffTwoTailed(n, targetAlpha) {
    const p = 0.5;
    
    // For two-tailed test, split alpha in half
    const alphaPerTail = targetAlpha / 2;
    
    // Find upper tail cutoff
    for (let k = n; k >= 0; k--) {
        const cumProb = cumulativeProbability(n, k, p);
        if (cumProb <= alphaPerTail) {
            return k;
        }
    }
    return n;
}

function updateDemo() {
    const n = parseInt(document.getElementById('n-slider').value);
    const alphaPercent = parseInt(document.getElementById('alpha-slider').value);
    const targetAlpha = alphaPercent / 100;
    
    console.log('updateDemo called: n=', n, 'alpha=', alphaPercent + '%');
    
    document.getElementById('n-display').textContent = n;
    document.getElementById('alpha-display').textContent = alphaPercent + '%';
    document.getElementById('target-alpha-display').textContent = alphaPercent + '%';
    
    // Find cutoff (using one-tailed for simplicity in this demo)
    const cutoff = findCutoff(n, targetAlpha);
    console.log('Cutoff found:', cutoff);
    
    // Calculate actual alpha
    const actualAlpha = cumulativeProbability(n, cutoff, 0.5);
    const actualAlphaPercent = (actualAlpha * 100).toFixed(1);
    
    console.log('Actual alpha:', actualAlphaPercent + '%');
    
    // Update displays
    document.getElementById('rule-display').textContent = '≥ ' + cutoff;
    document.getElementById('calculated-alpha').textContent = actualAlphaPercent + '%';
    
    const expectedFalseAlarms = Math.round(actualAlpha * 100);
    document.getElementById('false-alarms-expected').textContent = expectedFalseAlarms;
    
    // Create chart
    console.log('Creating chart with cutoff:', cutoff);
    createBinomialChart(n, cutoff, actualAlpha);
    
    // Clear simulation when parameters change
    resetSimulation();
}

function createBinomialChart(n, cutoff, alpha) {
    const p = 0.5;
    const x = [];
    const y = [];
    const colors = [];
    const text = [];
    
    for (let k = 0; k <= n; k++) {
        x.push(k);
        const prob = binomialProbability(n, k, p);
        y.push(prob * 100); // Convert to percentage
        
        // Color based on cutoff
        if (k >= cutoff) {
            colors.push('rgba(244, 67, 54, 0.8)'); // Red - rejection region
            text.push(`${(prob * 100).toFixed(2)}%<br>Type I Error Zone`);
        } else {
            colors.push('rgba(76, 175, 80, 0.8)'); // Green - acceptance region
            text.push(`${(prob * 100).toFixed(2)}%<br>Accept H₀`);
        }
    }
    
    const trace = {
        x: x,
        y: y,
        type: 'bar',
        marker: {
            color: colors,
            line: {
                color: '#333',
                width: 2
            }
        },
        text: text,
        hoverinfo: 'text+x+y',
        textposition: 'none',
        name: 'Probability'
    };
    
    // Add vertical line at cutoff
    const maxY = Math.max(...y);
    const cutoffLine = {
        x: [cutoff - 0.5, cutoff - 0.5],
        y: [0, maxY * 1.2],
        type: 'scatter',
        mode: 'lines',
        name: 'Critical Value',
        line: {
            color: '#000',
            width: 4,
            dash: 'dash'
        }
    };
    
    const layout = {
        title: {
            text: `Binomial Distribution: ${n} Coin Flips (Fair Coin, p=0.5)<br><sub>Red Area = Rejection Region = Alpha (α) = ${(alpha * 100).toFixed(1)}% = Type I Error Rate</sub>`,
            font: { size: 18, color: '#333' }
        },
        xaxis: {
            title: 'Number of Heads (k)',
            tickmode: 'linear',
            tick0: 0,
            dtick: Math.max(1, Math.floor(n / 20)),
            gridcolor: '#e0e0e0'
        },
        yaxis: {
            title: 'Probability (%)',
            gridcolor: '#e0e0e0'
        },
        plot_bgcolor: '#fafafa',
        paper_bgcolor: 'white',
        showlegend: true,
        autosize: true,
        margin: { l: 60, r: 40, t: 100, b: 60 },
        annotations: [
            {
                x: cutoff > 0 ? (cutoff + n) / 2 : n / 2,
                y: maxY * 0.6,
                text: `🚨 Type I Error Region<br>α = ${(alpha * 100).toFixed(1)}%<br>(False Alarms)`,
                showarrow: false,
                font: { size: 14, color: 'white', family: 'Arial Black' },
                bgcolor: 'rgba(244, 67, 54, 0.9)',
                bordercolor: '#000',
                borderwidth: 2,
                borderpad: 10
            },
            {
                x: cutoff > 0 ? cutoff / 2 : 0,
                y: maxY * 0.3,
                text: `✅ Acceptance Region<br>(Stay Calm)`,
                showarrow: false,
                font: { size: 14, color: 'white', family: 'Arial Black' },
                bgcolor: 'rgba(76, 175, 80, 0.9)',
                bordercolor: '#000',
                borderwidth: 2,
                borderpad: 10
            }
        ]
    };
    
    // Use Plotly.react for smooth updates instead of newPlot
    Plotly.react('binomial-chart', [trace, cutoffLine], layout, { responsive: true });
}

// Simulate coin flips
function flipCoins(n, probability = 0.5) {
    let heads = 0;
    for (let i = 0; i < n; i++) {
        if (Math.random() < probability) {
            heads++;
        }
    }
    return heads;
}

// Select coin scenario
function selectCoinScenario(scenario) {
    currentScenario = scenario;
    
    // Update button states
    document.getElementById('fair-scenario').classList.remove('active');
    document.getElementById('trick-scenario').classList.remove('active');
    document.getElementById(scenario + '-scenario').classList.add('active');
    
    // Update description
    const descDiv = document.getElementById('coin-scenario-description');
    if (scenario === 'fair') {
        descDiv.innerHTML = 'Testing <strong>FAIR coins</strong> (50% heads). <strong>H₀ is TRUE</strong>. We\'ll count Type I Errors (False Alarms 🚨).';
        descDiv.style.background = '#e3f2fd';
        descDiv.style.borderColor = '#2196F3';
    } else {
        descDiv.innerHTML = `Testing <strong>TRICK coins</strong> (${(trickCoinProbability * 100)}% heads). <strong>H₀ is FALSE</strong>. We'll count Type II Errors (Missed Problems 💤) and Power!`;
        descDiv.style.background = '#fce4ec';
        descDiv.style.borderColor = '#f44336';
    }
    
    // Reset simulation
    resetSimulation();
}

function runSimulation(numTests) {
    const n = parseInt(document.getElementById('n-slider').value);
    const alphaPercent = parseInt(document.getElementById('alpha-slider').value);
    const targetAlpha = alphaPercent / 100;
    
    // Find cutoff
    const cutoff = findCutoff(n, targetAlpha);
    
    if (currentScenario === 'fair') {
        // Run tests with FAIR coins (H0 is TRUE)
        for (let i = 0; i < numTests; i++) {
            const heads = flipCoins(n, 0.5);
            
            // Apply our rule
            const weSayTrick = heads >= cutoff;
            
            // The coin is FAIR (H0 is true)
            if (weSayTrick) {
                // We said it's a trick coin, but it's fair → TYPE I ERROR!
                simulationData.type1Errors++;
            } else {
                // We said it's fair, and it is → CORRECT!
                simulationData.correct++;
            }
            
            simulationData.total++;
        }
    } else {
        // Run tests with TRICK coins (H0 is FALSE)
        for (let i = 0; i < numTests; i++) {
            const heads = flipCoins(n, trickCoinProbability);
            
            // Apply our rule
            const weSayTrick = heads >= cutoff;
            
            // The coin is TRICK (H0 is false)
            if (!weSayTrick) {
                // We said it's fair, but it's a trick → TYPE II ERROR!
                simulationData.type2Errors++;
            } else {
                // We said it's a trick, and it is → CORRECT! (Power)
                simulationData.correct++;
            }
            
            simulationData.total++;
        }
    }
    
    // Update display
    updateSimulationDisplay();
}

function updateSimulationDisplay() {
    document.getElementById('sim-total').textContent = simulationData.total;
    document.getElementById('sim-type1').textContent = simulationData.type1Errors;
    document.getElementById('sim-type2').textContent = simulationData.type2Errors;
    document.getElementById('sim-correct').textContent = simulationData.correct;
    
    const alphaPercent = parseInt(document.getElementById('alpha-slider').value);
    const n = parseInt(document.getElementById('n-slider').value);
    const cutoff = findCutoff(n, alphaPercent / 100);
    const theoreticalAlpha = (cumulativeProbability(n, cutoff, 0.5) * 100).toFixed(1);
    
    let explanation = '';
    
    if (simulationData.total > 0) {
        if (currentScenario === 'fair') {
            // Type I Error scenario
            const observedAlpha = (simulationData.type1Errors / simulationData.total * 100).toFixed(1);
            document.getElementById('sim-alpha').textContent = observedAlpha + '%';
            document.getElementById('sim-beta').textContent = 'N/A';
            document.getElementById('sim-power').textContent = 'N/A';
            
            explanation = `
                <strong>📊 Simulation Results - FAIR COINS (H₀ TRUE):</strong><br><br>
                
                <strong>What we did:</strong><br>
                • Tested ${simulationData.total} FAIR coins (50% heads)<br>
                • Used the rule: "${cutoff} or more heads = trick coin"<br><br>
                
                <strong>Results:</strong><br>
                • Made <strong>${simulationData.type1Errors} false alarms</strong> 🚨 (Type I Errors)<br>
                • Correctly said "fair" ${simulationData.correct} times ✅<br><br>
                
                <strong>Observed α = ${observedAlpha}%</strong><br>
                <strong>Theoretical α = ${theoreticalAlpha}%</strong><br><br>
                
                ${Math.abs(observedAlpha - theoreticalAlpha) < 2 ? 
                    '✅ <strong>Perfect match!</strong> The observed rate matches the theoretical Type I Error rate!' :
                    '⚠️ <strong>Close!</strong> With more tests, the observed rate will get closer to theoretical α.'
                }<br><br>
                
                <em>This proves that Alpha (α) = Type I Error Rate!</em>
            `;
        } else {
            // Type II Error scenario
            const observedBeta = (simulationData.type2Errors / simulationData.total * 100).toFixed(1);
            const observedPower = (simulationData.correct / simulationData.total * 100).toFixed(1);
            
            document.getElementById('sim-alpha').textContent = 'N/A';
            document.getElementById('sim-beta').textContent = observedBeta + '%';
            document.getElementById('sim-power').textContent = observedPower + '%';
            
            explanation = `
                <strong>📊 Simulation Results - TRICK COINS (H₀ FALSE):</strong><br><br>
                
                <strong>What we did:</strong><br>
                • Tested ${simulationData.total} TRICK coins (${(trickCoinProbability * 100)}% heads)<br>
                • Used the rule: "${cutoff} or more heads = trick coin"<br>
                • H₀ says "coin is fair" but it's NOT! H₀ is FALSE!<br><br>
                
                <strong>Results:</strong><br>
                • <strong>Caught ${simulationData.correct} trick coins!</strong> ✅ (Correct - Power!)<br>
                • <strong>Missed ${simulationData.type2Errors} trick coins</strong> 💤 (Type II Errors)<br><br>
                
                <strong>Observed Power (1-β) = ${observedPower}%</strong><br>
                <strong>Observed Beta (β) = ${observedBeta}%</strong><br><br>
                
                <em>Power = How often we correctly detect trick coins<br>
                Beta (β) = How often we miss trick coins (Type II Error Rate)</em><br><br>
                
                💡 <strong>Notice:</strong> Power + Beta = 100% (they're opposites!)
            `;
        }
    } else {
        document.getElementById('sim-alpha').textContent = '0%';
        document.getElementById('sim-beta').textContent = '0%';
        document.getElementById('sim-power').textContent = '0%';
        explanation = 'Run the simulation to see results!';
    }
    
    document.getElementById('sim-explanation').innerHTML = explanation;
}

function resetSimulation() {
    simulationData = {
        total: 0,
        type1Errors: 0,
        type2Errors: 0,
        correct: 0
    };
    
    // Only update if elements exist
    if (document.getElementById('sim-total')) {
        updateSimulationDisplay();
    }
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    updateDemo();
    if (document.getElementById('sim-total')) {
        updateSimulationDisplay();
    }
});

// Tab switching function
function switchTab(tabIndex) {
    // Hide all tabs
    const tabs = document.querySelectorAll('.tab-content');
    const buttons = document.querySelectorAll('.tab-button');
    
    tabs.forEach(tab => tab.classList.remove('active'));
    buttons.forEach(btn => btn.classList.remove('active'));
    
    // Show selected tab
    document.getElementById('tab-' + tabIndex).classList.add('active');
    buttons[tabIndex].classList.add('active');
    
    // If switching to interactive demo, make sure chart is updated
    if (tabIndex === 6) {
        setTimeout(() => updateDemo(), 100);
    }
}

// Handle window resize for responsive chart
window.addEventListener('resize', () => {
    if (document.getElementById('binomial-chart')) {
        Plotly.Plots.resize('binomial-chart');
    }
});
