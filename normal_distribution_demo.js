// Normal Distribution Interactive Demo
class NormalDistributionDemo {
    constructor() {
        this.explorerData = {
            mean: 0,
            std: 1,
            comparing: false,
            distributions: []
        };
        
        this.calculatorData = {
            mean: 50,
            std: 10,
            x: 60
        };
        
        this.currentScenario = null;
        
        this.cltData = {
            distribution: 'uniform',
            sampleSize: 30,
            numSamples: 1000,
            population: [],
            sampleMeans: []
        };
        
        this.samplingData = {
            statistic: 'mean',
            popMean: 50,
            popStd: 10,
            sampleSize: 30,
            numSamples: 1000,
            results: []
        };
        
        this.estimationData = {
            popMean: 50,
            popStd: 10,
            sampleSize: 30,
            confidenceLevel: 95,
            currentSample: [],
            intervals: [],
            sampleMeans: [],
            animationInterval: null
        };
        
        this.initializeAll();
    }
    
    initializeAll() {
        this.initializeExplorer();
        this.initializeEmpirical();
        this.initializeCalculator();
        this.initializeScenarios();
        this.initializeCLT();
        this.initializeSampling();
        this.initializeEstimation();
    }
    
    // === EXPLORER TAB ===
    initializeExplorer() {
        this.createExplorerChart();
        this.updateExplorerStats();
    }
    
    createExplorerChart() {
        const x = [];
        const y = [];
        
        for (let i = -6; i <= 6; i += 0.1) {
            x.push(i);
            y.push(this.normalPDF(i, this.explorerData.mean, this.explorerData.std));
        }
        
        const trace = {
            x: x,
            y: y,
            type: 'scatter',
            mode: 'lines',
            fill: 'tonexty',
            fillcolor: 'rgba(102, 126, 234, 0.3)',
            line: { color: '#667eea', width: 3 },
            name: 'Normal Distribution'
        };
        
        const layout = {
            title: 'Interactive Normal Distribution',
            xaxis: { 
                title: 'X Values',
                fixedrange: true,
                gridcolor: '#e0e0e0'
            },
            yaxis: { 
                title: 'Probability Density',
                fixedrange: true,
                gridcolor: '#e0e0e0'
            },
            margin: { t: 60, r: 40, b: 60, l: 60 },
            autosize: true,
            height: 460,
            plot_bgcolor: '#fafafa',
            showlegend: true
        };
        
        const config = {
            responsive: true,
            displayModeBar: false
        };
        
        Plotly.newPlot('explorer-chart', [trace], layout, config);
    }
    
    updateDistribution() {
        const meanSlider = document.getElementById('mean-slider');
        const stdSlider = document.getElementById('std-slider');
        
        this.explorerData.mean = parseFloat(meanSlider.value);
        this.explorerData.std = parseFloat(stdSlider.value);
        
        document.getElementById('mean-display').textContent = this.explorerData.mean.toFixed(1);
        document.getElementById('std-display').textContent = this.explorerData.std.toFixed(1);
        
        this.createExplorerChart();
        this.updateExplorerStats();
    }
    
    updateExplorerStats() {
        document.getElementById('current-mean').textContent = this.explorerData.mean.toFixed(1);
        document.getElementById('current-std').textContent = this.explorerData.std.toFixed(1);
        document.getElementById('current-variance').textContent = (this.explorerData.std * this.explorerData.std).toFixed(1);
        document.getElementById('area-under-curve').textContent = '100%';
    }
    
    animateDistribution() {
        const steps = 20;
        const originalMean = this.explorerData.mean;
        const originalStd = this.explorerData.std;
        
        let step = 0;
        const interval = setInterval(() => {
            const progress = step / steps;
            const angle = progress * Math.PI * 4;
            
            this.explorerData.mean = originalMean + Math.sin(angle) * 2;
            this.explorerData.std = originalStd + Math.cos(angle) * 0.5;
            
            this.createExplorerChart();
            this.updateExplorerStats();
            
            step++;
            if (step > steps) {
                clearInterval(interval);
                this.explorerData.mean = originalMean;
                this.explorerData.std = originalStd;
                this.createExplorerChart();
                this.updateExplorerStats();
            }
        }, 100);
    }
    
    compareDistributions() {
        this.explorerData.comparing = !this.explorerData.comparing;
        
        if (this.explorerData.comparing) {
            // Add current distribution to comparison
            this.explorerData.distributions.push({
                mean: this.explorerData.mean,
                std: this.explorerData.std,
                color: this.getRandomColor()
            });
            
            // Create comparison chart
            this.createComparisonChart();
        } else {
            this.explorerData.distributions = [];
            this.createExplorerChart();
        }
    }
    
    createComparisonChart() {
        const traces = [];
        
        // Add current distribution
        const x = [];
        const y = [];
        
        for (let i = -6; i <= 6; i += 0.1) {
            x.push(i);
            y.push(this.normalPDF(i, this.explorerData.mean, this.explorerData.std));
        }
        
        traces.push({
            x: x,
            y: y,
            type: 'scatter',
            mode: 'lines',
            line: { color: '#667eea', width: 3 },
            name: `Current (μ=${this.explorerData.mean}, σ=${this.explorerData.std})`
        });
        
        // Add stored distributions
        this.explorerData.distributions.forEach((dist, index) => {
            const xComp = [];
            const yComp = [];
            
            for (let i = -6; i <= 6; i += 0.1) {
                xComp.push(i);
                yComp.push(this.normalPDF(i, dist.mean, dist.std));
            }
            
            traces.push({
                x: xComp,
                y: yComp,
                type: 'scatter',
                mode: 'lines',
                line: { color: dist.color, width: 3 },
                name: `Dist ${index + 1} (μ=${dist.mean}, σ=${dist.std})`
            });
        });
        
        const layout = {
            title: 'Distribution Comparison',
            xaxis: { 
                title: 'X Values',
                fixedrange: true
            },
            yaxis: { 
                title: 'Probability Density',
                fixedrange: true
            },
            margin: { t: 60, r: 40, b: 60, l: 60 },
            autosize: true,
            height: 460
        };
        
        const config = {
            responsive: true,
            displayModeBar: false
        };
        
        Plotly.newPlot('explorer-chart', traces, layout, config);
    }
    
    resetDistribution() {
        this.explorerData.mean = 0;
        this.explorerData.std = 1;
        this.explorerData.comparing = false;
        this.explorerData.distributions = [];
        
        document.getElementById('mean-slider').value = 0;
        document.getElementById('std-slider').value = 1;
        document.getElementById('mean-display').textContent = '0';
        document.getElementById('std-display').textContent = '1';
        
        this.createExplorerChart();
        this.updateExplorerStats();
    }
    
    // === EMPIRICAL RULE TAB ===
    initializeEmpirical() {
        this.createEmpiricalChart();
    }
    
    createEmpiricalChart() {
        const x = [];
        const y = [];
        
        for (let i = -4; i <= 4; i += 0.05) {
            x.push(i);
            y.push(this.normalPDF(i, 0, 1));
        }
        
        const trace = {
            x: x,
            y: y,
            type: 'scatter',
            mode: 'lines',
            fill: 'tonexty',
            fillcolor: 'rgba(102, 126, 234, 0.2)',
            line: { color: '#667eea', width: 3 },
            name: 'Standard Normal'
        };
        
        const layout = {
            title: 'Standard Normal Distribution - Empirical Rule',
            xaxis: { 
                title: 'Standard Deviations from Mean',
                fixedrange: true,
                tickvals: [-3, -2, -1, 0, 1, 2, 3],
                ticktext: ['-3σ', '-2σ', '-1σ', 'μ', '+1σ', '+2σ', '+3σ']
            },
            yaxis: { 
                title: 'Probability Density',
                fixedrange: true
            },
            margin: { t: 60, r: 40, b: 60, l: 60 },
            autosize: true,
            height: 460,
            annotations: [
                {
                    x: 0,
                    y: 0.45,
                    text: 'Click buttons to see<br>different coverage areas',
                    showarrow: false,
                    font: { size: 14, color: '#666' }
                }
            ]
        };
        
        const config = {
            responsive: true,
            displayModeBar: false
        };
        
        Plotly.newPlot('empirical-chart', [trace], layout, config);
    }
    
    showRule(rule) {
        let lowerBound, upperBound, percentage, color;
        
        switch (rule) {
            case '68':
                lowerBound = -1;
                upperBound = 1;
                percentage = '68%';
                color = 'rgba(76, 175, 80, 0.5)';
                break;
            case '95':
                lowerBound = -2;
                upperBound = 2;
                percentage = '95%';
                color = 'rgba(33, 150, 243, 0.5)';
                break;
            case '997':
                lowerBound = -3;
                upperBound = 3;
                percentage = '99.7%';
                color = 'rgba(255, 152, 0, 0.5)';
                break;
        }
        
        document.getElementById('selected-percentage').textContent = percentage;
        
        const x = [];
        const y = [];
        const xFill = [];
        const yFill = [];
        
        // Create main curve
        for (let i = -4; i <= 4; i += 0.05) {
            x.push(i);
            y.push(this.normalPDF(i, 0, 1));
        }
        
        // Create fill area with proper bounds
        // Start with bottom boundary point
        xFill.push(lowerBound);
        yFill.push(0);
        
        // Add the curve points within bounds
        for (let i = lowerBound; i <= upperBound; i += 0.05) {
            xFill.push(i);
            yFill.push(this.normalPDF(i, 0, 1));
        }
        
        // End with bottom boundary point
        xFill.push(upperBound);
        yFill.push(0);
        
        const traces = [
            {
                x: x,
                y: y,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#667eea', width: 3 },
                name: 'Normal Distribution'
            },
            {
                x: xFill,
                y: yFill,
                type: 'scatter',
                mode: 'lines',
                fill: 'tonexty',
                fillcolor: color,
                line: { color: 'rgba(0,0,0,0)' },
                name: `${percentage} Area`
            }
        ];
        
        const layout = {
            title: `Empirical Rule: ${percentage} of data within ${Math.abs(lowerBound)}σ`,
            xaxis: { 
                title: 'Standard Deviations from Mean',
                fixedrange: true,
                tickvals: [-3, -2, -1, 0, 1, 2, 3],
                ticktext: ['-3σ', '-2σ', '-1σ', 'μ', '+1σ', '+2σ', '+3σ']
            },
            yaxis: { 
                title: 'Probability Density',
                fixedrange: true
            },
            margin: { t: 60, r: 40, b: 60, l: 60 },
            autosize: true,
            height: 460,
            shapes: [
                {
                    type: 'line',
                    x0: lowerBound, x1: lowerBound,
                    y0: 0, y1: 0.4,
                    line: { color: 'red', width: 2, dash: 'dash' }
                },
                {
                    type: 'line',
                    x0: upperBound, x1: upperBound,
                    y0: 0, y1: 0.4,
                    line: { color: 'red', width: 2, dash: 'dash' }
                }
            ]
        };
        
        const config = {
            responsive: true,
            displayModeBar: false
        };
        
        Plotly.newPlot('empirical-chart', traces, layout, config);
    }
    
    showAllRules() {
        const x = [];
        const y = [];
        
        for (let i = -4; i <= 4; i += 0.05) {
            x.push(i);
            y.push(this.normalPDF(i, 0, 1));
        }
        
        // Create properly bounded areas for different rules
        
        // 68% area (±1σ)
        const x1 = []; const y1 = [];
        x1.push(-1); y1.push(0);
        for (let i = -1; i <= 1; i += 0.05) {
            x1.push(i);
            y1.push(this.normalPDF(i, 0, 1));
        }
        x1.push(1); y1.push(0);
        
        // 95% area (±2σ)
        const x2 = []; const y2 = [];
        x2.push(-2); y2.push(0);
        for (let i = -2; i <= 2; i += 0.05) {
            x2.push(i);
            y2.push(this.normalPDF(i, 0, 1));
        }
        x2.push(2); y2.push(0);
        
        // 99.7% area (±3σ)
        const x3 = []; const y3 = [];
        x3.push(-3); y3.push(0);
        for (let i = -3; i <= 3; i += 0.05) {
            x3.push(i);
            y3.push(this.normalPDF(i, 0, 1));
        }
        x3.push(3); y3.push(0);
        
        const traces = [
            {
                x: x,
                y: y,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#333', width: 3 },
                name: 'Normal Distribution'
            },
            {
                x: x3,
                y: y3,
                type: 'scatter',
                mode: 'lines',
                fill: 'tonexty',
                fillcolor: 'rgba(255, 152, 0, 0.3)',
                line: { color: 'rgba(0,0,0,0)' },
                name: '99.7% (±3σ)'
            },
            {
                x: x2,
                y: y2,
                type: 'scatter',
                mode: 'lines',
                fill: 'tonexty',
                fillcolor: 'rgba(33, 150, 243, 0.4)',
                line: { color: 'rgba(0,0,0,0)' },
                name: '95% (±2σ)'
            },
            {
                x: x1,
                y: y1,
                type: 'scatter',
                mode: 'lines',
                fill: 'tonexty',
                fillcolor: 'rgba(76, 175, 80, 0.5)',
                line: { color: 'rgba(0,0,0,0)' },
                name: '68% (±1σ)'
            }
        ];
        
        const layout = {
            title: 'Complete Empirical Rule Visualization',
            xaxis: { 
                title: 'Standard Deviations from Mean',
                fixedrange: true,
                tickvals: [-3, -2, -1, 0, 1, 2, 3],
                ticktext: ['-3σ', '-2σ', '-1σ', 'μ', '+1σ', '+2σ', '+3σ']
            },
            yaxis: { 
                title: 'Probability Density',
                fixedrange: true
            },
            margin: { t: 60, r: 40, b: 60, l: 60 },
            autosize: true,
            height: 460
        };
        
        const config = {
            responsive: true,
            displayModeBar: false
        };
        
        document.getElementById('selected-percentage').textContent = 'All';
        Plotly.newPlot('empirical-chart', traces, layout, config);
    }
    
    // === CALCULATOR TAB ===
    initializeCalculator() {
        this.updateCalculator();
    }
    
    updateCalculator() {
        const meanSlider = document.getElementById('calc-mean');
        const stdSlider = document.getElementById('calc-std');
        const xSlider = document.getElementById('calc-x');
        
        this.calculatorData.mean = parseFloat(meanSlider.value);
        this.calculatorData.std = parseFloat(stdSlider.value);
        this.calculatorData.x = parseFloat(xSlider.value);
        
        document.getElementById('calc-mean-display').textContent = this.calculatorData.mean;
        document.getElementById('calc-std-display').textContent = this.calculatorData.std;
        document.getElementById('calc-x-display').textContent = this.calculatorData.x;
        
        this.createCalculatorChart();
        this.updateCalculatorStats();
    }
    
    createCalculatorChart() {
        const { mean, std, x } = this.calculatorData;
        
        const xRange = [];
        const yRange = [];
        const xFill = [];
        const yFill = [];
        
        const start = mean - 4 * std;
        const end = mean + 4 * std;
        
        // Create main curve
        for (let i = start; i <= end; i += (end - start) / 200) {
            xRange.push(i);
            yRange.push(this.normalPDF(i, mean, std));
        }
        
        // Create properly bounded fill area
        xFill.push(start);
        yFill.push(0);
        
        for (let i = start; i <= x; i += (end - start) / 200) {
            xFill.push(i);
            yFill.push(this.normalPDF(i, mean, std));
        }
        
        xFill.push(x);
        yFill.push(0);
        
        const traces = [
            {
                x: xRange,
                y: yRange,
                type: 'scatter',
                mode: 'lines',
                line: { color: '#667eea', width: 3 },
                name: 'Normal Distribution'
            },
            {
                x: xFill,
                y: yFill,
                type: 'scatter',
                mode: 'lines',
                fill: 'toself',
                fillcolor: 'rgba(231, 76, 60, 0.4)',
                line: { color: 'rgba(0,0,0,0)' },
                name: `P(X ≤ ${x})`
            }
        ];
        
        const layout = {
            title: `Normal Distribution Calculator (μ=${mean}, σ=${std})`,
            xaxis: { 
                title: 'X Values',
                fixedrange: true
            },
            yaxis: { 
                title: 'Probability Density',
                fixedrange: true
            },
            margin: { t: 60, r: 40, b: 60, l: 60 },
            autosize: true,
            height: 460,
            shapes: [
                {
                    type: 'line',
                    x0: x, x1: x,
                    y0: 0, y1: this.normalPDF(x, mean, std),
                    line: { color: 'red', width: 3 }
                }
            ]
        };
        
        const config = {
            responsive: true,
            displayModeBar: false
        };
        
        Plotly.newPlot('calculator-chart', traces, layout, config);
    }
    
    updateCalculatorStats() {
        const { mean, std, x } = this.calculatorData;
        
        const zScore = (x - mean) / std;
        const probability = this.normalCDF(x, mean, std);
        const pdfValue = this.normalPDF(x, mean, std);
        const percentile = Math.round(probability * 100);
        
        document.getElementById('z-score').textContent = zScore.toFixed(2);
        document.getElementById('probability').textContent = (probability * 100).toFixed(1) + '%';
        document.getElementById('pdf-value').textContent = pdfValue.toFixed(4);
        document.getElementById('percentile').textContent = percentile + 'th';
    }
    
    // === SCENARIOS TAB ===
    initializeScenarios() {
        this.createScenariosChart();
    }
    
    createScenariosChart() {
        const traces = [{
            x: [],
            y: [],
            type: 'scatter',
            mode: 'lines'
        }];
        
        const layout = {
            title: 'Select a Real-World Scenario',
            xaxis: { 
                title: 'Values',
                fixedrange: true
            },
            yaxis: { 
                title: 'Probability Density',
                fixedrange: true
            },
            margin: { t: 60, r: 40, b: 60, l: 60 },
            autosize: true,
            height: 460,
            annotations: [
                {
                    x: 0.5,
                    y: 0.5,
                    xref: 'paper',
                    yref: 'paper',
                    text: 'Click on a scenario card above<br>to see its distribution',
                    showarrow: false,
                    font: { size: 16, color: '#666' }
                }
            ]
        };
        
        const config = {
            responsive: true,
            displayModeBar: false
        };
        
        Plotly.newPlot('scenarios-chart', traces, layout, config);
    }
    
    loadScenario(type) {
        // Remove active class from all cards
        document.querySelectorAll('.scenario-card').forEach(card => {
            card.classList.remove('active');
        });
        
        // Add active class to clicked card
        event.target.closest('.scenario-card').classList.add('active');
        
        const scenarios = {
            height: { mean: 175, std: 7, title: 'Human Heights (Adult Males)', unit: 'cm', color: '#3498db' },
            iq: { mean: 100, std: 15, title: 'IQ Scores', unit: 'points', color: '#9b59b6' },
            weight: { mean: 3.3, std: 0.5, title: 'Birth Weights', unit: 'kg', color: '#e74c3c' },
            temperature: { mean: 98.6, std: 0.7, title: 'Body Temperature', unit: '°F', color: '#f39c12' },
            grades: { mean: 500, std: 100, title: 'Test Scores', unit: 'points', color: '#27ae60' },
            blood: { mean: 120, std: 15, title: 'Systolic Blood Pressure', unit: 'mmHg', color: '#e67e22' }
        };
        
        this.currentScenario = scenarios[type];
        this.createScenarioChart();
    }
    
    createScenarioChart() {
        if (!this.currentScenario) return;
        
        const { mean, std, title, unit, color } = this.currentScenario;
        
        const x = [];
        const y = [];
        
        const start = mean - 4 * std;
        const end = mean + 4 * std;
        
        // Create properly bounded fill area
        x.push(start);
        y.push(0);
        
        for (let i = start; i <= end; i += (end - start) / 200) {
            x.push(i);
            y.push(this.normalPDF(i, mean, std));
        }
        
        x.push(end);
        y.push(0);
        
        const trace = {
            x: x,
            y: y,
            type: 'scatter',
            mode: 'lines',
            fill: 'toself',
            fillcolor: this.hexToRgba(color, 0.3),
            line: { color: color, width: 3 },
            name: title
        };
        
        const layout = {
            title: {
                text: `${title} Distribution`,
                font: { size: 18, color: '#333', weight: 'bold' }
            },
            xaxis: { 
                title: {
                    text: `Values (${unit})`,
                    font: { size: 14, color: '#333' }
                },
                fixedrange: true,
                tickfont: { color: '#333' }
            },
            yaxis: { 
                title: {
                    text: 'Probability Density',
                    font: { size: 14, color: '#333' }
                },
                fixedrange: true,
                tickfont: { color: '#333' }
            },
            margin: { t: 60, r: 40, b: 60, l: 60 },
            autosize: true,
            height: 460,
            paper_bgcolor: 'white',
            plot_bgcolor: '#fafafa',
            shapes: [
                {
                    type: 'line',
                    x0: mean, x1: mean,
                    y0: 0, y1: this.normalPDF(mean, mean, std),
                    line: { color: '#d32f2f', width: 3, dash: 'dash' }
                }
            ],
            annotations: [
                {
                    x: mean,
                    y: this.normalPDF(mean, mean, std) * 0.85,
                    text: `μ = ${mean}${unit}<br>σ = ${std}${unit}`,
                    showarrow: true,
                    arrowhead: 2,
                    arrowcolor: '#d32f2f',
                    arrowwidth: 2,
                    font: { size: 14, color: '#ffffff', weight: 'bold' },
                    bgcolor: '#d32f2f',
                    bordercolor: '#b71c1c',
                    borderwidth: 2,
                    borderpad: 8,
                    opacity: 0.95
                }
            ]
        };
        
        const config = {
            responsive: true,
            displayModeBar: false
        };
        
        Plotly.newPlot('scenarios-chart', [trace], layout, config);
    }
    
    // === CENTRAL LIMIT THEOREM TAB ===
    initializeCLT() {
        this.updateCLTParams();
        this.createCLTCharts();
    }
    
    updateCLTDistribution() {
        const select = document.getElementById('clt-distribution');
        this.cltData.distribution = select.value;
        this.generateCLTPopulation();
        this.createCLTCharts();
    }
    
    updateCLTParams() {
        const sampleSizeSlider = document.getElementById('clt-sample-size');
        const numSamplesSlider = document.getElementById('clt-num-samples');
        
        this.cltData.sampleSize = parseInt(sampleSizeSlider.value);
        this.cltData.numSamples = parseInt(numSamplesSlider.value);
        
        document.getElementById('clt-sample-size-display').textContent = this.cltData.sampleSize;
        document.getElementById('clt-num-samples-display').textContent = this.cltData.numSamples;
    }
    
    generateCLTPopulation() {
        this.cltData.population = [];
        const size = 10000;
        
        switch(this.cltData.distribution) {
            case 'uniform':
                for (let i = 0; i < size; i++) {
                    this.cltData.population.push(Math.random() * 10);
                }
                break;
            case 'exponential':
                for (let i = 0; i < size; i++) {
                    this.cltData.population.push(-Math.log(Math.random()) * 2);
                }
                break;
            case 'bimodal':
                for (let i = 0; i < size; i++) {
                    if (Math.random() < 0.5) {
                        const [z1] = this.boxMullerTransform();
                        this.cltData.population.push(z1 * 1 + 2);
                    } else {
                        const [z1] = this.boxMullerTransform();
                        this.cltData.population.push(z1 * 1 + 8);
                    }
                }
                break;
            case 'skewed':
                for (let i = 0; i < size; i++) {
                    this.cltData.population.push(Math.pow(Math.random(), 2) * 10);
                }
                break;
        }
    }
    
    runCLTSimulation() {
        this.generateCLTPopulation();
        this.cltData.sampleMeans = [];
        
        for (let i = 0; i < this.cltData.numSamples; i++) {
            let sum = 0;
            for (let j = 0; j < this.cltData.sampleSize; j++) {
                const randomIndex = Math.floor(Math.random() * this.cltData.population.length);
                sum += this.cltData.population[randomIndex];
            }
            this.cltData.sampleMeans.push(sum / this.cltData.sampleSize);
        }
        
        this.createCLTCharts();
        this.updateCLTStats();
    }
    
    createCLTCharts() {
        // Population distribution chart
        const popTrace = {
            x: this.cltData.population,
            type: 'histogram',
            nbinsx: 40,
            marker: { color: 'rgba(102, 126, 234, 0.7)' },
            name: 'Population'
        };
        
        const popLayout = {
            title: {
                text: `Population Distribution (${this.cltData.distribution})`,
                font: { size: 14 }
            },
            xaxis: { title: 'Values', fixedrange: true },
            yaxis: { title: 'Frequency', fixedrange: true },
            margin: { t: 50, r: 30, b: 50, l: 50 },
            autosize: true,
            height: 460
        };
        
        Plotly.newPlot('clt-population-chart', [popTrace], popLayout, { responsive: true, displayModeBar: false });
        
        // Sample means distribution chart
        if (this.cltData.sampleMeans.length > 0) {
            const meanTrace = {
                x: this.cltData.sampleMeans,
                type: 'histogram',
                nbinsx: 40,
                marker: { color: 'rgba(231, 76, 60, 0.7)' },
                name: 'Sample Means'
            };
            
            const meanLayout = {
                title: {
                    text: `Sampling Distribution of Means (n=${this.cltData.sampleSize})`,
                    font: { size: 14 }
                },
                xaxis: { title: 'Sample Means', fixedrange: true },
                yaxis: { title: 'Frequency', fixedrange: true },
                margin: { t: 50, r: 30, b: 50, l: 50 },
                autosize: true,
                height: 460
            };
            
            Plotly.newPlot('clt-sampling-chart', [meanTrace], meanLayout, { responsive: true, displayModeBar: false });
        } else {
            const emptyLayout = {
                title: 'Click "Run Simulation" to see sampling distribution',
                margin: { t: 50, r: 30, b: 50, l: 50 },
                autosize: true,
                height: 460
            };
            Plotly.newPlot('clt-sampling-chart', [], emptyLayout, { responsive: true, displayModeBar: false });
        }
    }
    
    updateCLTStats() {
        if (this.cltData.population.length === 0 || this.cltData.sampleMeans.length === 0) {
            return;
        }
        
        const popMean = this.calculateMean(this.cltData.population);
        const popStd = this.calculateStd(this.cltData.population);
        const sampleMean = this.calculateMean(this.cltData.sampleMeans);
        const sem = popStd / Math.sqrt(this.cltData.sampleSize);
        
        document.getElementById('clt-pop-mean').textContent = popMean.toFixed(2);
        document.getElementById('clt-sample-mean').textContent = sampleMean.toFixed(2);
        document.getElementById('clt-pop-std').textContent = popStd.toFixed(2);
        document.getElementById('clt-sem').textContent = sem.toFixed(3);
    }
    
    animateCLT() {
        const sampleSizes = [2, 5, 10, 20, 30, 50];
        let currentIndex = 0;
        
        const interval = setInterval(() => {
            if (currentIndex >= sampleSizes.length) {
                clearInterval(interval);
                return;
            }
            
            this.cltData.sampleSize = sampleSizes[currentIndex];
            document.getElementById('clt-sample-size').value = sampleSizes[currentIndex];
            document.getElementById('clt-sample-size-display').textContent = sampleSizes[currentIndex];
            
            this.runCLTSimulation();
            currentIndex++;
        }, 1500);
    }
    
    resetCLT() {
        this.cltData = {
            distribution: 'uniform',
            sampleSize: 30,
            numSamples: 1000,
            population: [],
            sampleMeans: []
        };
        
        document.getElementById('clt-distribution').value = 'uniform';
        document.getElementById('clt-sample-size').value = 30;
        document.getElementById('clt-num-samples').value = 1000;
        document.getElementById('clt-sample-size-display').textContent = '30';
        document.getElementById('clt-num-samples-display').textContent = '1000';
        
        this.createCLTCharts();
    }
    
    // === SAMPLING DISTRIBUTION TAB ===
    initializeSampling() {
        this.updateSamplingParams();
        this.createSamplingChart();
    }
    
    updateSamplingStatistic() {
        const select = document.getElementById('sampling-statistic');
        this.samplingData.statistic = select.value;
    }
    
    updateSamplingParams() {
        const popMeanSlider = document.getElementById('sampling-pop-mean');
        const popStdSlider = document.getElementById('sampling-pop-std');
        const sampleSizeSlider = document.getElementById('sampling-sample-size');
        const numSamplesSlider = document.getElementById('sampling-num-samples');
        
        this.samplingData.popMean = parseFloat(popMeanSlider.value);
        this.samplingData.popStd = parseFloat(popStdSlider.value);
        this.samplingData.sampleSize = parseInt(sampleSizeSlider.value);
        this.samplingData.numSamples = parseInt(numSamplesSlider.value);
        
        document.getElementById('sampling-pop-mean-display').textContent = this.samplingData.popMean;
        document.getElementById('sampling-pop-std-display').textContent = this.samplingData.popStd;
        document.getElementById('sampling-sample-size-display').textContent = this.samplingData.sampleSize;
        document.getElementById('sampling-num-samples-display').textContent = this.samplingData.numSamples;
    }
    
    runSamplingSimulation() {
        this.samplingData.results = [];
        const { statistic, popMean, popStd, sampleSize, numSamples } = this.samplingData;
        
        for (let i = 0; i < numSamples; i++) {
            const sample = [];
            for (let j = 0; j < sampleSize; j++) {
                const [z] = this.boxMullerTransform();
                sample.push(z * popStd + popMean);
            }
            
            let stat;
            switch(statistic) {
                case 'mean':
                    stat = this.calculateMean(sample);
                    break;
                case 'median':
                    stat = this.calculateMedian(sample);
                    break;
                case 'variance':
                    stat = this.calculateStd(sample) ** 2;
                    break;
                case 'std':
                    stat = this.calculateStd(sample);
                    break;
            }
            
            this.samplingData.results.push(stat);
        }
        
        this.createSamplingChart();
        this.updateSamplingStats();
    }
    
    createSamplingChart() {
        if (this.samplingData.results.length === 0) {
            const emptyLayout = {
                title: 'Click "Run Simulation" to see sampling distribution',
                margin: { t: 50, r: 30, b: 50, l: 50 },
                autosize: true,
                height: 460
            };
            Plotly.newPlot('sampling-chart', [], emptyLayout, { responsive: true, displayModeBar: false });
            return;
        }
        
        const trace = {
            x: this.samplingData.results,
            type: 'histogram',
            nbinsx: 40,
            marker: { color: 'rgba(52, 152, 219, 0.7)' },
            name: `Sample ${this.samplingData.statistic}`
        };
        
        const layout = {
            title: {
                text: `Sampling Distribution of ${this.samplingData.statistic} (n=${this.samplingData.sampleSize})`,
                font: { size: 16 }
            },
            xaxis: { title: 'Values', fixedrange: true },
            yaxis: { title: 'Frequency', fixedrange: true },
            margin: { t: 60, r: 40, b: 60, l: 60 },
            autosize: true,
            height: 460
        };
        
        Plotly.newPlot('sampling-chart', [trace], layout, { responsive: true, displayModeBar: false });
    }
    
    updateSamplingStats() {
        if (this.samplingData.results.length === 0) return;
        
        const actualMean = this.calculateMean(this.samplingData.results);
        const stdError = this.calculateStd(this.samplingData.results);
        const ciWidth = 1.96 * stdError * 2;
        
        let expectedValue;
        switch(this.samplingData.statistic) {
            case 'mean':
            case 'median':
                expectedValue = this.samplingData.popMean;
                break;
            case 'variance':
                expectedValue = this.samplingData.popStd ** 2;
                break;
            case 'std':
                expectedValue = this.samplingData.popStd;
                break;
        }
        
        document.getElementById('sampling-expected').textContent = expectedValue.toFixed(2);
        document.getElementById('sampling-actual').textContent = actualMean.toFixed(2);
        document.getElementById('sampling-std-error').textContent = stdError.toFixed(3);
        document.getElementById('sampling-ci').textContent = ciWidth.toFixed(2);
    }
    
    compareSampleSizes() {
        const sizes = [10, 30, 50, 100];
        const traces = [];
        
        sizes.forEach((size, index) => {
            const results = [];
            for (let i = 0; i < 500; i++) {
                const sample = [];
                for (let j = 0; j < size; j++) {
                    const [z] = this.boxMullerTransform();
                    sample.push(z * this.samplingData.popStd + this.samplingData.popMean);
                }
                results.push(this.calculateMean(sample));
            }
            
            traces.push({
                x: results,
                type: 'histogram',
                nbinsx: 30,
                opacity: 0.6,
                name: `n=${size}`
            });
        });
        
        const layout = {
            title: 'Comparison of Sample Sizes',
            xaxis: { title: 'Sample Means', fixedrange: true },
            yaxis: { title: 'Frequency', fixedrange: true },
            margin: { t: 60, r: 40, b: 60, l: 60 },
            autosize: true,
            height: 460,
            barmode: 'overlay'
        };
        
        Plotly.newPlot('sampling-chart', traces, layout, { responsive: true, displayModeBar: false });
    }
    
    resetSampling() {
        this.samplingData = {
            statistic: 'mean',
            popMean: 50,
            popStd: 10,
            sampleSize: 30,
            numSamples: 1000,
            results: []
        };
        
        document.getElementById('sampling-statistic').value = 'mean';
        document.getElementById('sampling-pop-mean').value = 50;
        document.getElementById('sampling-pop-std').value = 10;
        document.getElementById('sampling-sample-size').value = 30;
        document.getElementById('sampling-num-samples').value = 1000;
        
        this.updateSamplingParams();
        this.createSamplingChart();
    }
    
    calculateMedian(data) {
        const sorted = [...data].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
    }
    
    // === ESTIMATION TAB ===
    initializeEstimation() {
        this.updateEstimationParams();
        this.createEstimationCharts();
    }
    
    updateEstimationParams() {
        const popMeanSlider = document.getElementById('est-pop-mean');
        const popStdSlider = document.getElementById('est-pop-std');
        const sampleSizeSlider = document.getElementById('est-sample-size');
        const confidenceSelect = document.getElementById('est-confidence-level');
        
        this.estimationData.popMean = parseFloat(popMeanSlider.value);
        this.estimationData.popStd = parseFloat(popStdSlider.value);
        this.estimationData.sampleSize = parseInt(sampleSizeSlider.value);
        this.estimationData.confidenceLevel = parseInt(confidenceSelect.value);
        
        document.getElementById('est-pop-mean-display').textContent = this.estimationData.popMean;
        document.getElementById('est-pop-std-display').textContent = this.estimationData.popStd;
        document.getElementById('est-sample-size-display').textContent = this.estimationData.sampleSize;
        
        document.getElementById('est-true-mean').textContent = this.estimationData.popMean.toFixed(1);
    }
    
    takeSample() {
        const { popMean, popStd, sampleSize } = this.estimationData;
        
        // Generate a random sample
        this.estimationData.currentSample = [];
        for (let i = 0; i < sampleSize; i++) {
            const [z] = this.boxMullerTransform();
            this.estimationData.currentSample.push(z * popStd + popMean);
        }
        
        // Calculate point estimate and confidence interval
        const sampleMean = this.calculateMean(this.estimationData.currentSample);
        const { lower, upper, marginError } = this.calculateConfidenceInterval(
            sampleMean, 
            popStd, 
            sampleSize, 
            this.estimationData.confidenceLevel
        );
        
        // Store the interval
        this.estimationData.sampleMeans.push(sampleMean);
        this.estimationData.intervals.push({ sampleMean, lower, upper, containsMean: lower <= popMean && upper >= popMean });
        
        // Update display
        document.getElementById('est-sample-mean').textContent = sampleMean.toFixed(2);
        document.getElementById('est-margin-error').textContent = marginError.toFixed(2);
        document.getElementById('est-confidence-interval').textContent = `[${lower.toFixed(2)}, ${upper.toFixed(2)}]`;
        document.getElementById('est-samples-taken').textContent = this.estimationData.intervals.length;
        
        // Update coverage rate
        const coverageRate = (this.estimationData.intervals.filter(i => i.containsMean).length / this.estimationData.intervals.length * 100).toFixed(1);
        document.getElementById('est-coverage').textContent = `${coverageRate}%`;
        
        this.createEstimationCharts();
    }
    
    calculateConfidenceInterval(sampleMean, popStd, sampleSize, confidenceLevel) {
        // Z-scores for common confidence levels
        const zScores = {
            90: 1.645,
            95: 1.96,
            99: 2.576
        };
        
        const zScore = zScores[confidenceLevel];
        const standardError = popStd / Math.sqrt(sampleSize);
        const marginError = zScore * standardError;
        
        return {
            lower: sampleMean - marginError,
            upper: sampleMean + marginError,
            marginError: marginError
        };
    }
    
    runEstimationSimulation() {
        // Stop any ongoing animation
        if (this.estimationData.animationInterval) {
            clearInterval(this.estimationData.animationInterval);
        }
        
        // Reset for new animation
        this.estimationData.intervals = [];
        this.estimationData.sampleMeans = [];
        document.getElementById('est-samples-taken').textContent = '0';
        document.getElementById('est-coverage').textContent = '--';
        
        // Animated sampling
        let count = 0;
        const totalSamples = 100;
        
        this.estimationData.animationInterval = setInterval(() => {
            if (count >= totalSamples) {
                clearInterval(this.estimationData.animationInterval);
                this.estimationData.animationInterval = null;
                return;
            }
            
            this.takeSample();
            count++;
        }, 100); // Add one interval every 100ms
    }
    
    createEstimationCharts() {
        // Chart 1: Coverage Rate Bar Chart (like the image)
        if (this.estimationData.intervals.length > 0) {
            const containsCount = this.estimationData.intervals.filter(i => i.containsMean).length;
            const excludesCount = this.estimationData.intervals.length - containsCount;
            const coverageRate = (containsCount / this.estimationData.intervals.length);
            
            const coverageTrace = {
                x: ['Contains μ', 'Excludes μ'],
                y: [containsCount, excludesCount],
                type: 'bar',
                marker: {
                    color: ['rgba(46, 204, 113, 0.8)', 'rgba(231, 76, 60, 0.8)']
                },
                text: [containsCount, excludesCount],
                textposition: 'auto',
                hovertemplate: '<b>%{x}</b><br>Count: %{y}<br><extra></extra>'
            };
            
            const coverageLayout = {
                title: {
                    text: `Coverage Rate: ${(coverageRate * 100).toFixed(1)}%<br><sub>Total Samples: ${this.estimationData.intervals.length}</sub>`,
                    font: { size: 14 }
                },
                xaxis: { 
                    fixedrange: true,
                    tickfont: { size: 12 }
                },
                yaxis: { 
                    title: 'Count',
                    fixedrange: true
                },
                margin: { t: 60, r: 20, b: 50, l: 50 },
                autosize: true,
                height: 460,
                showlegend: false
            };
            
            Plotly.newPlot('estimation-coverage-chart', [coverageTrace], coverageLayout, { responsive: true, displayModeBar: false });
        } else {
            const emptyLayout = {
                title: 'Coverage statistics<br><sub>will appear here</sub>',
                margin: { t: 60, r: 20, b: 50, l: 50 },
                autosize: true,
                height: 460,
                xaxis: { fixedrange: true },
                yaxis: { fixedrange: true }
            };
            Plotly.newPlot('estimation-coverage-chart', [], emptyLayout, { responsive: true, displayModeBar: false });
        }
        
        // Chart 2: Animated Confidence Intervals (like the image)
        if (this.estimationData.intervals.length > 0) {
            const maxDisplay = 30; // Show up to 30 intervals
            const recentIntervals = this.estimationData.intervals.slice(-maxDisplay);
            
            // Create individual line traces for each interval
            const traces = [];
            
            recentIntervals.forEach((interval, idx) => {
                const color = interval.containsMean ? 'rgb(46, 204, 113)' : 'rgb(231, 76, 60)';
                
                // Add the horizontal line for the interval
                traces.push({
                    x: [interval.lower, interval.upper],
                    y: [idx, idx],
                    mode: 'lines',
                    line: { 
                        color: color, 
                        width: 3 
                    },
                    showlegend: false,
                    hovertemplate: `Interval ${idx + 1}<br>[${interval.lower.toFixed(2)}, ${interval.upper.toFixed(2)}]<br>Mean: ${interval.sampleMean.toFixed(2)}<extra></extra>`
                });
                
                // Add a dot for the point estimate
                traces.push({
                    x: [interval.sampleMean],
                    y: [idx],
                    mode: 'markers',
                    marker: { 
                        color: color, 
                        size: 8,
                        symbol: 'circle'
                    },
                    showlegend: false,
                    hoverinfo: 'skip'
                });
            });
            
            // Add vertical line for true mean
            traces.push({
                x: [this.estimationData.popMean, this.estimationData.popMean],
                y: [-1, maxDisplay],
                mode: 'lines',
                line: { 
                    color: 'rgba(52, 73, 94, 0.8)', 
                    width: 3, 
                    dash: 'dash' 
                },
                name: 'True Mean (μ)',
                showlegend: true,
                hovertemplate: `True Mean: ${this.estimationData.popMean}<extra></extra>`
            });
            
            const xRange = [
                this.estimationData.popMean - 4 * this.estimationData.popStd / Math.sqrt(this.estimationData.sampleSize),
                this.estimationData.popMean + 4 * this.estimationData.popStd / Math.sqrt(this.estimationData.sampleSize)
            ];
            
            const intervalsLayout = {
                title: {
                    text: `${this.estimationData.confidenceLevel}% Confidence Intervals<br><sub>Most Recent ${recentIntervals.length} Samples</sub>`,
                    font: { size: 14 }
                },
                xaxis: { 
                    title: 'Population Mean (μ)',
                    fixedrange: true,
                    range: xRange,
                    gridcolor: 'rgba(200, 200, 200, 0.3)',
                    zeroline: false
                },
                yaxis: { 
                    title: 'Sample Number',
                    fixedrange: true,
                    showticklabels: false,
                    gridcolor: 'rgba(200, 200, 200, 0.2)',
                    zeroline: false
                },
                margin: { t: 60, r: 30, b: 60, l: 50 },
                autosize: true,
                height: 460,
                showlegend: true,
                legend: { 
                    x: 0.02, 
                    y: 0.98,
                    bgcolor: 'rgba(255, 255, 255, 0.8)',
                    bordercolor: 'rgba(0, 0, 0, 0.2)',
                    borderwidth: 1
                },
                plot_bgcolor: 'rgba(240, 240, 245, 0.5)',
                paper_bgcolor: 'white'
            };
            
            Plotly.newPlot('estimation-intervals-chart', traces, intervalsLayout, { responsive: true, displayModeBar: false });
        } else {
            const emptyLayout = {
                title: 'Confidence intervals<br><sub>will appear here</sub>',
                margin: { t: 60, r: 30, b: 60, l: 50 },
                autosize: true,
                height: 460,
                xaxis: { fixedrange: true },
                yaxis: { fixedrange: true }
            };
            Plotly.newPlot('estimation-intervals-chart', [], emptyLayout, { responsive: true, displayModeBar: false });
        }
    }
    
    resetEstimation() {
        // Stop any ongoing animation
        if (this.estimationData.animationInterval) {
            clearInterval(this.estimationData.animationInterval);
            this.estimationData.animationInterval = null;
        }
        
        this.estimationData.currentSample = [];
        this.estimationData.intervals = [];
        this.estimationData.sampleMeans = [];
        
        document.getElementById('est-sample-mean').textContent = '--';
        document.getElementById('est-margin-error').textContent = '--';
        document.getElementById('est-confidence-interval').textContent = '--';
        document.getElementById('est-coverage').textContent = '--';
        document.getElementById('est-samples-taken').textContent = '0';
        
        this.createEstimationCharts();
    }
    
    // === MATHEMATICAL FUNCTIONS ===
    normalPDF(x, mean, std) {
        const coefficient = 1 / (std * Math.sqrt(2 * Math.PI));
        const exponent = -0.5 * Math.pow((x - mean) / std, 2);
        return coefficient * Math.exp(exponent);
    }
    
    normalCDF(x, mean, std) {
        const z = (x - mean) / std;
        return 0.5 * (1 + this.erf(z / Math.sqrt(2)));
    }
    
    erf(x) {
        // Approximation of error function
        const a1 =  0.254829592;
        const a2 = -0.284496736;
        const a3 =  1.421413741;
        const a4 = -1.453152027;
        const a5 =  1.061405429;
        const p  =  0.3275911;
        
        const sign = x >= 0 ? 1 : -1;
        x = Math.abs(x);
        
        const t = 1.0 / (1.0 + p * x);
        const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
        
        return sign * y;
    }
    
    boxMullerTransform() {
        let u = 0, v = 0;
        while (u === 0) u = Math.random(); // Converting [0,1) to (0,1)
        while (v === 0) v = Math.random();
        
        const z1 = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
        const z2 = Math.sqrt(-2 * Math.log(u)) * Math.sin(2 * Math.PI * v);
        
        return [z1, z2];
    }
    
    calculateMean(data) {
        return data.reduce((sum, val) => sum + val, 0) / data.length;
    }
    
    calculateStd(data) {
        const mean = this.calculateMean(data);
        const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / (data.length - 1);
        return Math.sqrt(variance);
    }
    
    calculateSkewness(data) {
        const mean = this.calculateMean(data);
        const std = this.calculateStd(data);
        const n = data.length;
        
        const skew = data.reduce((sum, val) => sum + Math.pow((val - mean) / std, 3), 0) / n;
        return skew;
    }
    
    calculateKurtosis(data) {
        const mean = this.calculateMean(data);
        const std = this.calculateStd(data);
        const n = data.length;
        
        const kurt = data.reduce((sum, val) => sum + Math.pow((val - mean) / std, 4), 0) / n;
        return kurt;
    }
    
    getRandomColor() {
        const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c'];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    hexToRgba(hex, alpha = 0.3) {
        // Remove # if present
        hex = hex.replace('#', '');
        
        // Parse hex values
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
}

// Tab switching function
function switchTab(tabName) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Remove active class from all tab buttons
    document.querySelectorAll('.tab-button').forEach(button => {
        button.classList.remove('active');
    });
    
    // Show selected tab content
    document.getElementById(tabName).classList.add('active');
    
    // Add active class to selected tab button
    event.target.classList.add('active');
}

// Global functions for HTML onclick handlers
function updateDistribution() {
    window.normalDemo.updateDistribution();
}

function animateDistribution() {
    window.normalDemo.animateDistribution();
}

function compareDistributions() {
    window.normalDemo.compareDistributions();
}

function resetDistribution() {
    window.normalDemo.resetDistribution();
}

function showRule(rule) {
    window.normalDemo.showRule(rule);
}

function showAllRules() {
    window.normalDemo.showAllRules();
}

function updateCalculator() {
    window.normalDemo.updateCalculator();
}

function loadScenario(type) {
    window.normalDemo.loadScenario(type);
}

// Estimation Tab Functions
function updateEstimationParams() {
    window.normalDemo.updateEstimationParams();
}

function takeSample() {
    window.normalDemo.takeSample();
}

function runEstimationSimulation() {
    window.normalDemo.runEstimationSimulation();
}

function stopEstimationAnimation() {
    if (window.normalDemo.estimationData.animationInterval) {
        clearInterval(window.normalDemo.estimationData.animationInterval);
        window.normalDemo.estimationData.animationInterval = null;
    }
}

function resetEstimation() {
    window.normalDemo.resetEstimation();
}

// CLT Tab Functions
function updateCLTDistribution() {
    window.normalDemo.updateCLTDistribution();
}

function updateCLTParams() {
    window.normalDemo.updateCLTParams();
}

function runCLTSimulation() {
    window.normalDemo.runCLTSimulation();
}

function animateCLT() {
    window.normalDemo.animateCLT();
}

function resetCLT() {
    window.normalDemo.resetCLT();
}

// Sampling Distribution Tab Functions
function updateSamplingStatistic() {
    window.normalDemo.updateSamplingStatistic();
}

function updateSamplingParams() {
    window.normalDemo.updateSamplingParams();
}

function runSamplingSimulation() {
    window.normalDemo.runSamplingSimulation();
}

function compareSampleSizes() {
    window.normalDemo.compareSampleSizes();
}

function resetSampling() {
    window.normalDemo.resetSampling();
}

// Initialize the demo when the page loads
document.addEventListener('DOMContentLoaded', function() {
    window.normalDemo = new NormalDistributionDemo();
});