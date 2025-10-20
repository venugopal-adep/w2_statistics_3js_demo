// Random Variables Interactive Demo JavaScript
class RandomVariableDemo {
    constructor() {
        this.coinFlips = [];
        this.currentEmployees = 50;
        this.currentPromotionRate = 0.15;
        this.currentMean = 500;
        this.currentStd = 50;
        this.continuousSamples = [];
        
        this.initializeCharts();
    }

    initializeCharts() {
        this.createCoinChart();
        this.createDiscreteChart();
        this.createContinuousChart();
    }

    // Coin Flip Demo Functions
    flipCoin() {
        const coin = document.getElementById('coin');
        coin.classList.add('flipping');
        
        setTimeout(() => {
            const result = Math.random() < 0.5 ? 'H' : 'T';
            this.coinFlips.push(result);
            
            coin.textContent = result;
            coin.classList.remove('flipping');
            
            this.updateCoinStats();
            this.updateCoinChart();
            this.updateCoinResults(result);
        }, 500);
    }

    flipMultiple(count) {
        let flipped = 0;
        const flipInterval = setInterval(() => {
            if (flipped < count) {
                this.flipCoin();
                flipped++;
            } else {
                clearInterval(flipInterval);
            }
        }, 100);
    }

    updateCoinStats() {
        const totalFlips = this.coinFlips.length;
        const headsCount = this.coinFlips.filter(flip => flip === 'H').length;
        const tailsCount = totalFlips - headsCount;
        const headsPercentage = totalFlips > 0 ? ((headsCount / totalFlips) * 100).toFixed(1) : 0;

        document.getElementById('total-flips').textContent = totalFlips;
        document.getElementById('heads-count').textContent = headsCount;
        document.getElementById('tails-count').textContent = tailsCount;
        document.getElementById('heads-percentage').textContent = headsPercentage + '%';
    }

    updateCoinResults(lastResult) {
        const resultsDiv = document.getElementById('coin-results');
        const headsCount = this.coinFlips.filter(flip => flip === 'H').length;
        const totalFlips = this.coinFlips.length;
        
        if (totalFlips >= 2) {
            // Calculate X (number of heads in last 2 flips)
            const lastTwo = this.coinFlips.slice(-2);
            const xValue = lastTwo.filter(flip => flip === 'H').length;
            
            resultsDiv.innerHTML = `
                <strong>Latest Result:</strong> ${lastResult}<br>
                <strong>Last 2 flips:</strong> ${lastTwo.join(', ')}<br>
                <strong>X (heads in last 2):</strong> ${xValue}<br>
                <strong>Overall heads ratio:</strong> ${(headsCount/totalFlips).toFixed(3)}
            `;
        } else {
            resultsDiv.innerHTML = `
                <strong>Latest Result:</strong> ${lastResult}<br>
                <em>Flip more coins to see X values...</em>
            `;
        }
    }

    createCoinChart() {
        const data = [{
            x: ['0 Heads', '1 Head', '2 Heads'],
            y: [0, 0, 0],
            type: 'bar',
            marker: {
                color: ['#ff6b6b', '#4facfe', '#45b7d1'],
                line: {
                    color: '#333',
                    width: 2
                }
            }
        }];

        const layout = {
            title: 'X = Number of Heads (in 2 flips)',
            xaxis: { title: 'Outcome' },
            yaxis: { title: 'Frequency' },
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
            font: { size: 12 }
        };

        Plotly.newPlot('coin-chart', data, layout, {responsive: true});
    }

    updateCoinChart() {
        if (this.coinFlips.length < 2) return;

        const xValues = [];
        for (let i = 0; i <= this.coinFlips.length - 2; i++) {
            const twoFlips = this.coinFlips.slice(i, i + 2);
            const headsCount = twoFlips.filter(flip => flip === 'H').length;
            xValues.push(headsCount);
        }

        const freq0 = xValues.filter(x => x === 0).length;
        const freq1 = xValues.filter(x => x === 1).length;
        const freq2 = xValues.filter(x => x === 2).length;

        const update = {
            y: [[freq0, freq1, freq2]]
        };

        Plotly.restyle('coin-chart', update);
    }

    resetCoinDemo() {
        this.coinFlips = [];
        document.getElementById('coin').textContent = '?';
        document.getElementById('coin-results').textContent = 'Ready to flip! 🎯';
        this.updateCoinStats();
        this.createCoinChart();
    }

    // Discrete Random Variable Functions
    updateEmployees() {
        const slider = document.getElementById('employees-slider');
        this.currentEmployees = parseInt(slider.value);
        document.getElementById('employees-value').textContent = this.currentEmployees;
    }

    updatePromotionRate() {
        const slider = document.getElementById('rate-slider');
        this.currentPromotionRate = slider.value / 100;
        document.getElementById('rate-value').textContent = slider.value + '%';
    }

    simulatePromotions() {
        const promotions = this.binomialSimulation(this.currentEmployees, this.currentPromotionRate);
        this.updateDiscreteChart([promotions]);
    }

    runMultipleSimulations() {
        const simulations = [];
        for (let i = 0; i < 1000; i++) {
            simulations.push(this.binomialSimulation(this.currentEmployees, this.currentPromotionRate));
        }
        this.updateDiscreteChart(simulations);
    }

    binomialSimulation(n, p) {
        let successes = 0;
        for (let i = 0; i < n; i++) {
            if (Math.random() < p) successes++;
        }
        return successes;
    }

    createDiscreteChart() {
        const data = [{
            x: [],
            y: [],
            type: 'histogram',
            nbinsx: 20,
            marker: {
                color: '#4facfe',
                opacity: 0.7,
                line: {
                    color: '#333',
                    width: 1
                }
            }
        }];

        const layout = {
            title: 'Distribution of Promotions',
            xaxis: { title: 'Number of Promotions' },
            yaxis: { title: 'Frequency' },
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
            font: { size: 12 }
        };

        Plotly.newPlot('discrete-chart', data, layout, {responsive: true});
    }

    updateDiscreteChart(simulations) {
        const update = {
            x: [simulations]
        };

        Plotly.restyle('discrete-chart', update);

        // Calculate statistics
        const mean = simulations.reduce((a, b) => a + b, 0) / simulations.length;
        const variance = simulations.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / simulations.length;
        const theoreticalMean = this.currentEmployees * this.currentPromotionRate;
        const theoreticalVar = this.currentEmployees * this.currentPromotionRate * (1 - this.currentPromotionRate);

        console.log(`Simulated Mean: ${mean.toFixed(2)}, Theoretical: ${theoreticalMean.toFixed(2)}`);
        console.log(`Simulated Variance: ${variance.toFixed(2)}, Theoretical: ${theoreticalVar.toFixed(2)}`);
    }

    // Continuous Random Variable Functions
    updateMean() {
        const slider = document.getElementById('mean-slider');
        this.currentMean = parseInt(slider.value);
        document.getElementById('mean-value').textContent = this.currentMean;
        this.updateContinuousChart();
    }

    updateStd() {
        const slider = document.getElementById('std-slider');
        this.currentStd = parseInt(slider.value);
        document.getElementById('std-value').textContent = this.currentStd;
        this.updateContinuousChart();
    }

    generateSamples(count) {
        this.continuousSamples = [];
        for (let i = 0; i < count; i++) {
            this.continuousSamples.push(this.normalRandom(this.currentMean, this.currentStd));
        }
        this.updateContinuousChart();
        this.updateContinuousStats();
    }

    normalRandom(mean, std) {
        // Box-Muller transformation
        let u = 0, v = 0;
        while(u === 0) u = Math.random(); // Converting [0,1) to (0,1)
        while(v === 0) v = Math.random();
        
        const z0 = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2 * Math.PI * v);
        return z0 * std + mean;
    }

    createContinuousChart() {
        // Create theoretical normal distribution curve
        const x = [];
        const y = [];
        for (let i = this.currentMean - 4 * this.currentStd; i <= this.currentMean + 4 * this.currentStd; i += 5) {
            x.push(i);
            y.push(this.normalPDF(i, this.currentMean, this.currentStd));
        }

        const data = [
            {
                x: x,
                y: y,
                type: 'scatter',
                mode: 'lines',
                name: 'Theoretical PDF',
                line: { color: '#4facfe', width: 3 }
            },
            {
                x: [],
                y: [],
                type: 'histogram',
                name: 'Sample Data',
                opacity: 0.6,
                marker: { color: '#ff6b6b' },
                yaxis: 'y2',
                histnorm: 'probability density'
            }
        ];

        const layout = {
            title: 'Aircraft Speed Distribution (Normal)',
            xaxis: { title: 'Speed (km/h)' },
            yaxis: { title: 'Probability Density' },
            yaxis2: {
                title: 'Sample Density',
                overlaying: 'y',
                side: 'right'
            },
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
            font: { size: 12 }
        };

        Plotly.newPlot('continuous-chart', data, layout, {responsive: true});
    }

    updateContinuousChart() {
        // Update theoretical curve
        const x = [];
        const y = [];
        for (let i = this.currentMean - 4 * this.currentStd; i <= this.currentMean + 4 * this.currentStd; i += 5) {
            x.push(i);
            y.push(this.normalPDF(i, this.currentMean, this.currentStd));
        }

        const update = {
            x: [x, this.continuousSamples],
            y: [y, []]
        };

        Plotly.restyle('continuous-chart', update);
    }

    updateContinuousStats() {
        if (this.continuousSamples.length === 0) return;

        const sampleMean = this.continuousSamples.reduce((a, b) => a + b, 0) / this.continuousSamples.length;
        const sampleVar = this.continuousSamples.reduce((a, b) => a + Math.pow(b - sampleMean, 2), 0) / (this.continuousSamples.length - 1);
        const sampleStd = Math.sqrt(sampleVar);
        
        const inRange = this.continuousSamples.filter(x => x >= 450 && x <= 550).length;
        const percentageInRange = ((inRange / this.continuousSamples.length) * 100).toFixed(1);

        document.getElementById('sample-mean').textContent = sampleMean.toFixed(2);
        document.getElementById('sample-std').textContent = sampleStd.toFixed(2);
        document.getElementById('samples-in-range').textContent = `${inRange}/${this.continuousSamples.length} (${percentageInRange}%)`;
    }

    normalPDF(x, mean, std) {
        const coefficient = 1 / (std * Math.sqrt(2 * Math.PI));
        const exponent = -0.5 * Math.pow((x - mean) / std, 2);
        return coefficient * Math.exp(exponent);
    }

    showProbabilityRegions() {
        const currentData = document.getElementById('continuous-chart').data;
        
        // Add shaded regions for different probability areas
        const regions = [
            {
                x: [this.currentMean - this.currentStd, this.currentMean + this.currentStd],
                color: 'rgba(255, 107, 107, 0.3)',
                name: '68% (μ±σ)'
            },
            {
                x: [this.currentMean - 2*this.currentStd, this.currentMean + 2*this.currentStd],
                color: 'rgba(79, 172, 254, 0.2)',
                name: '95% (μ±2σ)'
            }
        ];

        regions.forEach((region, index) => {
            const x = [];
            const y = [];
            for (let i = region.x[0]; i <= region.x[1]; i += 2) {
                x.push(i);
                y.push(this.normalPDF(i, this.currentMean, this.currentStd));
            }

            currentData.push({
                x: x,
                y: y,
                fill: 'tonexty',
                type: 'scatter',
                mode: 'lines',
                name: region.name,
                fillcolor: region.color,
                line: { color: 'rgba(0,0,0,0)' }
            });
        });

        Plotly.redraw('continuous-chart');
    }
}

// Global functions for HTML event handlers
let demo;

function flipCoin() {
    demo.flipCoin();
}

function flipMultiple(count) {
    demo.flipMultiple(count);
}

function resetCoinDemo() {
    demo.resetCoinDemo();
}

function updateEmployees() {
    demo.updateEmployees();
}

function updatePromotionRate() {
    demo.updatePromotionRate();
}

function simulatePromotions() {
    demo.simulatePromotions();
}

function runMultipleSimulations() {
    demo.runMultipleSimulations();
}

function updateMean() {
    demo.updateMean();
}

function updateStd() {
    demo.updateStd();
}

function generateSamples(count) {
    demo.generateSamples(count);
}

function showProbabilityRegions() {
    demo.showProbabilityRegions();
}

// Initialize demo when page loads
document.addEventListener('DOMContentLoaded', function() {
    demo = new RandomVariableDemo();
});

// Add some interactive features
document.addEventListener('DOMContentLoaded', function() {
    // Add keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.code === 'Space') {
            e.preventDefault();
            flipCoin();
        }
        if (e.code === 'KeyR') {
            resetCoinDemo();
        }
    });

    // Add tooltip for coin
    const coin = document.getElementById('coin');
    coin.title = "Click to flip or press SPACEBAR";

    // Add smooth scrolling for better UX
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = '';
            }, 100);
        });
    });
});

// Add some fun easter eggs
let clickCount = 0;
document.addEventListener('click', function() {
    clickCount++;
    if (clickCount === 50) {
        alert('🎉 Wow! You\'ve clicked 50 times! You really love statistics! 📊');
    }
    if (clickCount === 100) {
        alert('🤓 100 clicks! You must be a data scientist! Keep exploring! 🔬');
    }
});