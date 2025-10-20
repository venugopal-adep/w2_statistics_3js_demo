// Probability Distribution Interactive Demo JavaScript
class ProbabilityDistributionDemo {
    constructor() {
        this.diceRolls = [];
        this.tempSamples = [];
        this.tempMean = 20;
        this.tempStd = 5;
        
        this.initializeCharts();
    }

    initializeCharts() {
        this.createPMFChart();
        this.createPDFChart();
    }

    // PMF Functions - Dice Rolling
    rollDice() {
        const die = document.getElementById('die1');
        die.classList.add('rolling');
        
        setTimeout(() => {
            const result = Math.floor(Math.random() * 6) + 1;
            this.diceRolls.push(result);
            
            die.textContent = result;
            die.classList.remove('rolling');
            
            this.updatePMFStats();
            this.updatePMFChart();
        }, 500);
    }

    rollMultiple(count) {
        let rolled = 0;
        const interval = count > 100 ? 10 : 100;
        
        const rollInterval = setInterval(() => {
            if (rolled < count) {
                const result = Math.floor(Math.random() * 6) + 1;
                this.diceRolls.push(result);
                rolled++;
                
                if (rolled % 10 === 0 || rolled === count) {
                    document.getElementById('die1').textContent = result;
                    this.updatePMFStats();
                    this.updatePMFChart();
                }
            } else {
                clearInterval(rollInterval);
            }
        }, interval);
    }

    updatePMFStats() {
        const totalRolls = this.diceRolls.length;
        
        // Calculate frequencies
        const frequencies = {};
        for (let i = 1; i <= 6; i++) {
            frequencies[i] = this.diceRolls.filter(roll => roll === i).length;
        }
        
        // Find most frequent
        let mostFrequent = 1;
        let maxFreq = frequencies[1];
        for (let i = 2; i <= 6; i++) {
            if (frequencies[i] > maxFreq) {
                maxFreq = frequencies[i];
                mostFrequent = i;
            }
        }
        
        // Calculate average
        const average = totalRolls > 0 
            ? (this.diceRolls.reduce((a, b) => a + b, 0) / totalRolls).toFixed(2)
            : 0;

        document.getElementById('total-rolls').textContent = totalRolls;
        document.getElementById('most-frequent').textContent = mostFrequent;
        document.getElementById('avg-value').textContent = average;
    }

    createPMFChart() {
        // Theoretical probabilities
        const theoretical = {
            x: [1, 2, 3, 4, 5, 6],
            y: [1/6, 1/6, 1/6, 1/6, 1/6, 1/6],
            type: 'bar',
            name: 'Theoretical PMF',
            marker: {
                color: 'rgba(52, 152, 219, 0.6)',
                line: {
                    color: '#2980b9',
                    width: 2
                }
            }
        };

        const observed = {
            x: [1, 2, 3, 4, 5, 6],
            y: [0, 0, 0, 0, 0, 0],
            type: 'bar',
            name: 'Observed Frequencies',
            marker: {
                color: 'rgba(231, 76, 60, 0.7)',
                line: {
                    color: '#c0392b',
                    width: 2
                }
            }
        };

        const layout = {
            title: 'Probability Mass Function - Dice Roll',
            xaxis: { 
                title: 'Outcome (X)',
                dtick: 1
            },
            yaxis: { 
                title: 'Probability / Frequency',
                rangemode: 'tozero'
            },
            barmode: 'group',
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
            font: { size: 12 },
            legend: {
                orientation: 'h',
                y: -0.2
            }
        };

        Plotly.newPlot('pmf-chart', [theoretical, observed], layout, {responsive: true});
    }

    updatePMFChart() {
        if (this.diceRolls.length === 0) return;

        // Calculate observed frequencies
        const frequencies = {};
        for (let i = 1; i <= 6; i++) {
            frequencies[i] = this.diceRolls.filter(roll => roll === i).length;
        }

        // Convert to probabilities
        const total = this.diceRolls.length;
        const probabilities = Object.values(frequencies).map(freq => freq / total);

        const update = {
            y: [
                [1/6, 1/6, 1/6, 1/6, 1/6, 1/6],
                probabilities
            ]
        };

        Plotly.restyle('pmf-chart', update);
    }

    resetPMF() {
        this.diceRolls = [];
        document.getElementById('die1').textContent = '?';
        this.updatePMFStats();
        this.createPMFChart();
    }

    // PDF Functions - Temperature Distribution
    updateTempMean() {
        const slider = document.getElementById('temp-mean-slider');
        this.tempMean = parseFloat(slider.value);
        document.getElementById('temp-mean-value').textContent = this.tempMean;
        this.updatePDFChart();
    }

    updateTempStd() {
        const slider = document.getElementById('temp-std-slider');
        this.tempStd = parseFloat(slider.value);
        document.getElementById('temp-std-value').textContent = this.tempStd;
        this.updatePDFChart();
    }

    generateTempSamples(count) {
        this.tempSamples = [];
        for (let i = 0; i < count; i++) {
            this.tempSamples.push(this.normalRandom(this.tempMean, this.tempStd));
        }
        this.updatePDFChart();
        this.updatePDFStats();
    }

    normalRandom(mean, std) {
        // Box-Muller transformation
        let u = 0, v = 0;
        while(u === 0) u = Math.random();
        while(v === 0) v = Math.random();
        
        const z0 = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2 * Math.PI * v);
        return z0 * std + mean;
    }

    normalPDF(x, mean, std) {
        const coefficient = 1 / (std * Math.sqrt(2 * Math.PI));
        const exponent = -0.5 * Math.pow((x - mean) / std, 2);
        return coefficient * Math.exp(exponent);
    }

    createPDFChart() {
        // Create theoretical PDF curve
        const xRange = [];
        const yTheoretical = [];
        
        const start = this.tempMean - 4 * this.tempStd;
        const end = this.tempMean + 4 * this.tempStd;
        const step = (end - start) / 200;
        
        for (let x = start; x <= end; x += step) {
            xRange.push(x);
            yTheoretical.push(this.normalPDF(x, this.tempMean, this.tempStd));
        }

        const theoretical = {
            x: xRange,
            y: yTheoretical,
            type: 'scatter',
            mode: 'lines',
            name: 'Theoretical PDF',
            line: {
                color: '#27ae60',
                width: 3
            }
        };

        const histogram = {
            x: [],
            type: 'histogram',
            name: 'Sample Distribution',
            opacity: 0.6,
            marker: {
                color: '#e74c3c'
            },
            histnorm: 'probability density',
            nbinsx: 30
        };

        const layout = {
            title: 'Probability Density Function - Temperature Distribution',
            xaxis: { 
                title: 'Temperature (°C)',
                zeroline: false
            },
            yaxis: { 
                title: 'Probability Density',
                rangemode: 'tozero'
            },
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
            font: { size: 12 },
            showlegend: true,
            legend: {
                orientation: 'h',
                y: -0.2
            }
        };

        Plotly.newPlot('pdf-chart', [theoretical, histogram], layout, {responsive: true});
    }

    updatePDFChart() {
        // Update theoretical curve
        const xRange = [];
        const yTheoretical = [];
        
        const start = this.tempMean - 4 * this.tempStd;
        const end = this.tempMean + 4 * this.tempStd;
        const step = (end - start) / 200;
        
        for (let x = start; x <= end; x += step) {
            xRange.push(x);
            yTheoretical.push(this.normalPDF(x, this.tempMean, this.tempStd));
        }

        const update = {
            x: [xRange, this.tempSamples],
            y: [yTheoretical, []]
        };

        Plotly.restyle('pdf-chart', update);
    }

    updatePDFStats() {
        if (this.tempSamples.length === 0) return;

        const sampleMean = this.tempSamples.reduce((a, b) => a + b, 0) / this.tempSamples.length;
        const sampleVar = this.tempSamples.reduce((a, b) => a + Math.pow(b - sampleMean, 2), 0) / (this.tempSamples.length - 1);
        const sampleStd = Math.sqrt(sampleVar);

        document.getElementById('sample-count').textContent = this.tempSamples.length;
        document.getElementById('sample-mean-temp').textContent = sampleMean.toFixed(2) + '°C';
        document.getElementById('sample-std-temp').textContent = sampleStd.toFixed(2);
    }

    calculateProbability() {
        // Calculate P(15 <= X <= 25)
        const a = 15;
        const b = 25;
        
        // Using numerical integration (simple trapezoidal rule)
        const steps = 1000;
        const dx = (b - a) / steps;
        let area = 0;
        
        for (let i = 0; i < steps; i++) {
            const x1 = a + i * dx;
            const x2 = a + (i + 1) * dx;
            const y1 = this.normalPDF(x1, this.tempMean, this.tempStd);
            const y2 = this.normalPDF(x2, this.tempMean, this.tempStd);
            area += (y1 + y2) * dx / 2;
        }

        document.getElementById('prob-range').textContent = (area * 100).toFixed(1) + '%';

        // Highlight the region on the chart
        this.highlightProbabilityRegion(a, b);
    }

    highlightProbabilityRegion(a, b) {
        const xRange = [];
        const yRange = [];
        
        const step = (b - a) / 100;
        for (let x = a; x <= b; x += step) {
            xRange.push(x);
            yRange.push(this.normalPDF(x, this.tempMean, this.tempStd));
        }

        const highlight = {
            x: xRange,
            y: yRange,
            fill: 'tozeroy',
            type: 'scatter',
            mode: 'none',
            name: 'P(15≤X≤25)',
            fillcolor: 'rgba(255, 193, 7, 0.4)'
        };

        Plotly.addTraces('pdf-chart', highlight);
        
        setTimeout(() => {
            Plotly.deleteTraces('pdf-chart', 2);
        }, 5000);
    }

    showPercentiles() {
        // Show 25th, 50th, and 75th percentiles
        const p25 = this.tempMean - 0.674 * this.tempStd;
        const p50 = this.tempMean;
        const p75 = this.tempMean + 0.674 * this.tempStd;

        const shapes = [
            {
                type: 'line',
                x0: p25, x1: p25,
                y0: 0, y1: this.normalPDF(p25, this.tempMean, this.tempStd),
                line: { color: '#3498db', width: 2, dash: 'dash' }
            },
            {
                type: 'line',
                x0: p50, x1: p50,
                y0: 0, y1: this.normalPDF(p50, this.tempMean, this.tempStd),
                line: { color: '#e74c3c', width: 3, dash: 'dash' }
            },
            {
                type: 'line',
                x0: p75, x1: p75,
                y0: 0, y1: this.normalPDF(p75, this.tempMean, this.tempStd),
                line: { color: '#3498db', width: 2, dash: 'dash' }
            }
        ];

        const annotations = [
            {
                x: p25, y: this.normalPDF(p25, this.tempMean, this.tempStd),
                text: '25th', showarrow: true, arrowhead: 2
            },
            {
                x: p50, y: this.normalPDF(p50, this.tempMean, this.tempStd),
                text: '50th (Median)', showarrow: true, arrowhead: 2
            },
            {
                x: p75, y: this.normalPDF(p75, this.tempMean, this.tempStd),
                text: '75th', showarrow: true, arrowhead: 2
            }
        ];

        const update = {
            shapes: shapes,
            annotations: annotations
        };

        Plotly.relayout('pdf-chart', update);

        // Remove after 5 seconds
        setTimeout(() => {
            Plotly.relayout('pdf-chart', { shapes: [], annotations: [] });
        }, 5000);
    }
}

// Global functions for HTML event handlers
let demo;

function rollDice() {
    demo.rollDice();
}

function rollMultiple(count) {
    demo.rollMultiple(count);
}

function resetPMF() {
    demo.resetPMF();
}

function updateTempMean() {
    demo.updateTempMean();
}

function updateTempStd() {
    demo.updateTempStd();
}

function generateTempSamples(count) {
    demo.generateTempSamples(count);
}

function calculateProbability() {
    demo.calculateProbability();
}

function showPercentiles() {
    demo.showPercentiles();
}

// Initialize demo when page loads
document.addEventListener('DOMContentLoaded', function() {
    demo = new ProbabilityDistributionDemo();
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.code === 'Space') {
            e.preventDefault();
            rollDice();
        }
    });

    // Add smooth animations to buttons
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 100);
        });
    });

    // Add tooltips
    document.getElementById('die1').title = "Click to roll or press SPACEBAR";
});

// Add some educational messages
let totalInteractions = 0;
document.addEventListener('click', function() {
    totalInteractions++;
    if (totalInteractions === 25) {
        console.log('🎯 Tip: The Law of Large Numbers says that as you increase the number of rolls, the observed frequencies will approach the theoretical probabilities!');
    }
    if (totalInteractions === 50) {
        console.log('📊 Fun Fact: The area under a PDF curve always equals 1, representing 100% probability!');
    }
});