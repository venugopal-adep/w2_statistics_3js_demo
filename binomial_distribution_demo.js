// Enhanced Binomial Distribution Demo with Tabs
class BinomialDemo {
    constructor() {
        this.activeTab = 'bernoulli';
        this.bernoulliData = { p: 0.5, successes: 0, failures: 0, total: 0, history: [], autoInterval: null, speed: 500 };
        this.coinData = { count: 20, flips: [], rounds: 0 };
        this.lotteryData = { n: 10, p: 0.3, draws: [], results: [] };
        this.calcData = { n: 10, p: 0.5, k: 5 };
        this.playgroundData = { n: 50, p: 0.3, experiments: [] };
        
        this.init();
    }

    init() {
        console.log('Initializing demo components...');
        this.initializeBernoulli();
        this.initializeCoins();
        this.initializeLottery();
        
        // Initialize charts with a small delay to ensure DOM is ready
        setTimeout(() => {
            this.initializeCharts();
            this.updateCalculations();
            console.log('All components initialized!');
        }, 100);
    }

    initializeCharts() {
        try {
            this.createBernoulliChart();
            this.createCoinChart();
            this.createLotteryChart();
            this.createCalculatorChart();
        } catch (error) {
            console.warn('Chart initialization delayed, will retry...');
            setTimeout(() => this.initializeCharts(), 500);
        }
    }

    // Tab Management
    switchTab(tabId) {
        console.log('=== Switching to tab:', tabId, '===');
        
        // Hide all tabs
        const allTabs = document.querySelectorAll('.tab-content');
        console.log('Total tab contents found:', allTabs.length);
        allTabs.forEach((tab, i) => {
            console.log(`  Tab ${i}: id="${tab.id}", has active="${tab.classList.contains('active')}"`);
            tab.classList.remove('active');
        });
        
        document.querySelectorAll('.tab-button').forEach(btn => {
            btn.classList.remove('active');
        });

        // Show selected tab
        const selectedTab = document.getElementById(tabId);
        if (selectedTab) {
            selectedTab.classList.add('active');
            console.log('✓ Tab content activated:', tabId);
        } else {
            console.error('✗ Tab not found:', tabId);
        }
        
        // Find and activate the corresponding button by checking onclick attribute
        const buttons = document.querySelectorAll('.tab-button');
        let buttonFound = false;
        buttons.forEach((btn, index) => {
            const onclick = btn.getAttribute('onclick');
            
            // Use regex to match exact tab ID within quotes
            const pattern = new RegExp(`switchTab\\s*\\(\\s*['"]${tabId}['"]\\s*\\)`);
            if (onclick && pattern.test(onclick)) {
                btn.classList.add('active');
                buttonFound = true;
                console.log(`✓ Button ${index} activated for tab: ${tabId} (onclick="${onclick}")`);
            }
        });
        
        if (!buttonFound) {
            console.warn('✗ No button found for tab:', tabId);
        }
        
        this.activeTab = tabId;
        
        // Initialize tab-specific content
        if (tabId === 'bernoulli') {
            this.createBernoulliChart();
        } else if (tabId === 'scenarios') {
            this.initializeScenariosChart();
        } else if (tabId === 'playground') {
            this.initializePlaygroundChart();
        }
    }

    // === BERNOULLI TAB ===
    initializeBernoulli() {
        this.updateBernoulliStats();
        this.createBernoulliChart();
    }

    updateBernoulliP() {
        const slider = document.getElementById('bernoulli-p');
        const display = document.getElementById('bernoulli-p-display');
        this.bernoulliData.p = parseFloat(slider.value);
        display.textContent = (this.bernoulliData.p * 100).toFixed(0) + '%';
    }

    updateBernoulliSpeed() {
        const slider = document.getElementById('bernoulli-speed');
        const display = document.getElementById('bernoulli-speed-display');
        this.bernoulliData.speed = parseInt(slider.value);
        display.textContent = this.bernoulliData.speed + 'ms';
    }

    runBernoulliTrial() {
        const success = Math.random() < this.bernoulliData.p;
        
        // Animate the display
        const displayEl = document.getElementById('bernoulli-display');
        const outcomeEl = document.getElementById('bernoulli-outcome');
        const resultEl = document.getElementById('bernoulli-result');
        
        // Show spinning animation
        displayEl.textContent = '🌀';
        outcomeEl.textContent = 'Running...';
        resultEl.textContent = '';
        
        setTimeout(() => {
            if (success) {
                displayEl.textContent = '✅';
                outcomeEl.textContent = 'SUCCESS!';
                resultEl.textContent = `Probability: ${(this.bernoulliData.p * 100).toFixed(1)}%`;
                this.bernoulliData.successes++;
            } else {
                displayEl.textContent = '❌';
                outcomeEl.textContent = 'FAILURE';
                resultEl.textContent = `Probability: ${((1 - this.bernoulliData.p) * 100).toFixed(1)}%`;
                this.bernoulliData.failures++;
            }
            
            this.bernoulliData.total++;
            this.bernoulliData.history.push(success ? 1 : 0);
            
            // Keep only last 1000 trials
            if (this.bernoulliData.history.length > 1000) {
                this.bernoulliData.history.shift();
            }
            
            this.updateBernoulliStats();
            this.createBernoulliChart();
        }, 300);
    }

    runBernoulliMultiple(count) {
        let runs = 0;
        const interval = setInterval(() => {
            if (runs >= count) {
                clearInterval(interval);
                return;
            }
            this.runBernoulliTrial();
            runs++;
        }, 150);
    }

    startBernoulliAuto() {
        const btn = document.getElementById('auto-btn');
        
        if (this.bernoulliData.autoInterval) {
            clearInterval(this.bernoulliData.autoInterval);
            this.bernoulliData.autoInterval = null;
            btn.textContent = '▶️ Auto Run';
            btn.classList.remove('danger');
        } else {
            this.bernoulliData.autoInterval = setInterval(() => {
                this.runBernoulliTrial();
            }, this.bernoulliData.speed);
            btn.textContent = '⏸️ Stop Auto';
            btn.classList.add('danger');
        }
    }

    resetBernoulli() {
        if (this.bernoulliData.autoInterval) {
            clearInterval(this.bernoulliData.autoInterval);
            this.bernoulliData.autoInterval = null;
            document.getElementById('auto-btn').textContent = '▶️ Auto Run';
        }
        
        this.bernoulliData.successes = 0;
        this.bernoulliData.failures = 0;
        this.bernoulliData.total = 0;
        this.bernoulliData.history = [];
        
        document.getElementById('bernoulli-display').textContent = '❓';
        document.getElementById('bernoulli-outcome').textContent = 'Ready to start';
        document.getElementById('bernoulli-result').textContent = 'Click "Run Trial" to begin';
        
        this.updateBernoulliStats();
        this.createBernoulliChart();
    }

    updateBernoulliStats() {
        document.getElementById('bernoulli-successes').textContent = this.bernoulliData.successes;
        document.getElementById('bernoulli-failures').textContent = this.bernoulliData.failures;
        document.getElementById('bernoulli-total').textContent = this.bernoulliData.total;
        
        const rate = this.bernoulliData.total > 0 
            ? (this.bernoulliData.successes / this.bernoulliData.total * 100).toFixed(1)
            : 0;
        document.getElementById('bernoulli-rate').textContent = rate + '%';
    }

    createBernoulliChart() {
        const chartDiv = document.getElementById('bernoulli-chart');
        if (!chartDiv) return;
        
        // Create bar chart showing success vs failure
        const trace1 = {
            x: ['Success', 'Failure'],
            y: [this.bernoulliData.successes, this.bernoulliData.failures],
            type: 'bar',
            marker: {
                color: ['#4CAF50', '#f44336'],
                line: { color: '#333', width: 2 }
            },
            text: [this.bernoulliData.successes, this.bernoulliData.failures],
            textposition: 'auto',
            hovertemplate: '<b>%{x}</b><br>Count: %{y}<extra></extra>'
        };
        
        // Theoretical probabilities
        const trace2 = {
            x: ['Success', 'Failure'],
            y: [this.bernoulliData.p * this.bernoulliData.total, (1 - this.bernoulliData.p) * this.bernoulliData.total],
            type: 'scatter',
            mode: 'markers',
            name: 'Expected',
            marker: {
                color: 'gold',
                size: 15,
                symbol: 'diamond',
                line: { color: '#333', width: 2 }
            },
            hovertemplate: '<b>Expected %{x}</b><br>Count: %{y:.1f}<extra></extra>'
        };
        
        const layout = {
            title: 'Bernoulli Trial Results',
            xaxis: { title: 'Outcome' },
            yaxis: { title: 'Frequency' },
            showlegend: true,
            legend: { x: 0.7, y: 1 },
            plot_bgcolor: '#f8f9fa',
            paper_bgcolor: 'white',
            font: { family: 'Segoe UI, sans-serif' },
            margin: { t: 50, r: 30, b: 50, l: 60 }
        };
        
        Plotly.newPlot(chartDiv, [trace1, trace2], layout, { responsive: true, displayModeBar: false });
    }

    // === COIN FLIP TAB ===
    initializeCoins() {
        this.updateCoinsDisplay();
        this.createCoinChart();
    }

    updateCoinsDisplay() {
        const grid = document.getElementById('coins-grid');
        if (!grid) return;
        
        grid.innerHTML = '';
        
        for (let i = 0; i < this.coinData.count; i++) {
            const coin = document.createElement('div');
            coin.className = 'coin';
            coin.textContent = '?';
            coin.id = `coin-${i}`;
            
            // Add click handler
            coin.addEventListener('click', () => this.flipSingleCoin(i));
            
            grid.appendChild(coin);
        }
    }

    updateCoinCount() {
        const slider = document.getElementById('coin-count');
        this.coinData.count = parseInt(slider.value);
        document.getElementById('coin-count-display').textContent = this.coinData.count;
        this.updateCoinsDisplay();
    }

    flipSingleCoin(index) {
        const coin = document.getElementById(`coin-${index}`);
        coin.classList.add('flipping');
        
        setTimeout(() => {
            const isHeads = Math.random() < 0.5;
            coin.classList.remove('flipping');
            coin.classList.add(isHeads ? 'heads' : 'tails');
            coin.textContent = isHeads ? 'H' : 'T';
        }, 600);
    }

    flipAllCoins() {
        const results = [];
        
        for (let i = 0; i < this.coinData.count; i++) {
            setTimeout(() => {
                const coin = document.getElementById(`coin-${i}`);
                coin.classList.add('flipping');
                
                setTimeout(() => {
                    const isHeads = Math.random() < 0.5;
                    results.push(isHeads ? 1 : 0);
                    
                    coin.classList.remove('flipping');
                    coin.classList.add(isHeads ? 'heads' : 'tails');
                    coin.textContent = isHeads ? 'H' : 'T';
                    
                    if (i === this.coinData.count - 1) {
                        this.recordCoinFlip(results.reduce((a, b) => a + b, 0));
                    }
                }, 600);
            }, i * 50);
        }
    }

    flipCoinsMultiple(rounds) {
        for (let r = 0; r < rounds; r++) {
            setTimeout(() => {
                let heads = 0;
                for (let i = 0; i < this.coinData.count; i++) {
                    if (Math.random() < 0.5) heads++;
                }
                this.recordCoinFlip(heads);
                
                if (r === rounds - 1) {
                    this.showLastCoinFlip(heads);
                }
            }, r * 20);
        }
    }

    recordCoinFlip(heads) {
        this.coinData.flips.push(heads);
        this.coinData.rounds++;
        
        // Update stats
        const totalHeads = this.coinData.flips.reduce((a, b) => a + b, 0);
        const percentage = (totalHeads / (this.coinData.rounds * this.coinData.count) * 100).toFixed(1);
        
        document.getElementById('heads-count').textContent = heads;
        document.getElementById('flip-rounds').textContent = this.coinData.rounds;
        document.getElementById('heads-percentage').textContent = percentage + '%';
        
        this.updateCoinChart();
    }

    showLastCoinFlip(heads) {
        for (let i = 0; i < this.coinData.count; i++) {
            const coin = document.getElementById(`coin-${i}`);
            coin.classList.remove('heads', 'tails');
            
            const isHeads = i < heads;
            coin.classList.add(isHeads ? 'heads' : 'tails');
            coin.textContent = isHeads ? 'H' : 'T';
        }
    }

    resetCoins() {
        this.coinData.flips = [];
        this.coinData.rounds = 0;
        
        document.getElementById('heads-count').textContent = '0';
        document.getElementById('flip-rounds').textContent = '0';
        document.getElementById('heads-percentage').textContent = '0%';
        
        this.updateCoinsDisplay();
        this.createCoinChart();
    }

    createCoinChart() {
        const data = [{
            x: [],
            y: [],
            type: 'histogram',
            marker: { color: '#667eea', opacity: 0.7 },
            nbinsx: this.coinData.count + 1
        }];

        const layout = {
            title: 'Distribution of Heads',
            xaxis: { 
                title: 'Number of Heads',
                fixedrange: true
            },
            yaxis: { 
                title: 'Frequency',
                fixedrange: true
            },
            margin: { t: 60, r: 40, b: 60, l: 60 },
            autosize: true,
            height: 420
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot('coin-chart', data, layout, config);
    }

    updateCoinChart() {
        Plotly.restyle('coin-chart', { x: [this.coinData.flips] });
    }

    // === LOTTERY TAB ===
    initializeLottery() {
        this.updateLotteryDisplay();
        this.createLotteryChart();
    }

    updateLotteryDisplay() {
        const grid = document.getElementById('tickets-grid');
        grid.innerHTML = '';
        
        for (let i = 1; i <= this.lotteryData.n; i++) {
            const ticket = document.createElement('div');
            ticket.className = 'ticket';
            ticket.textContent = i;
            ticket.id = `ticket-${i}`;
            grid.appendChild(ticket);
        }
    }

    updateLotteryN() {
        const slider = document.getElementById('lottery-n');
        this.lotteryData.n = parseInt(slider.value);
        document.getElementById('lottery-n-display').textContent = this.lotteryData.n;
        this.updateLotteryDisplay();
    }

    updateLotteryP() {
        const slider = document.getElementById('lottery-p');
        this.lotteryData.p = parseFloat(slider.value);
        document.getElementById('lottery-p-display').textContent = (this.lotteryData.p * 100).toFixed(0) + '%';
    }

    drawLottery() {
        let wins = 0;
        
        for (let i = 1; i <= this.lotteryData.n; i++) {
            setTimeout(() => {
                const ticket = document.getElementById(`ticket-${i}`);
                ticket.classList.add('pending');
                
                setTimeout(() => {
                    const isWinner = Math.random() < this.lotteryData.p;
                    ticket.classList.remove('pending');
                    
                    if (isWinner) {
                        ticket.classList.add('winner');
                        ticket.textContent = '🎉';
                        wins++;
                    } else {
                        ticket.classList.add('loser');
                        ticket.textContent = '❌';
                    }
                    
                    if (i === this.lotteryData.n) {
                        this.recordLotteryDraw(wins);
                    }
                }, 400);
            }, i * 80);
        }
    }

    autoLottery(rounds) {
        for (let r = 0; r < rounds; r++) {
            setTimeout(() => {
                let wins = 0;
                for (let i = 0; i < this.lotteryData.n; i++) {
                    if (Math.random() < this.lotteryData.p) wins++;
                }
                this.recordLotteryDraw(wins);
                
                if (r === rounds - 1) {
                    this.showLastLotteryDraw(wins);
                }
            }, r * 30);
        }
    }

    recordLotteryDraw(wins) {
        this.lotteryData.results.push(wins);
        
        const totalDraws = this.lotteryData.results.length;
        const avgWins = (this.lotteryData.results.reduce((a, b) => a + b, 0) / totalDraws).toFixed(2);
        
        document.getElementById('lottery-wins').textContent = wins;
        document.getElementById('lottery-draws').textContent = totalDraws;
        document.getElementById('lottery-avg').textContent = avgWins;
        
        this.updateLotteryChart();
    }

    showLastLotteryDraw(wins) {
        const winners = new Set();
        while (winners.size < wins) {
            winners.add(Math.floor(Math.random() * this.lotteryData.n) + 1);
        }
        
        for (let i = 1; i <= this.lotteryData.n; i++) {
            const ticket = document.getElementById(`ticket-${i}`);
            ticket.classList.remove('pending', 'winner', 'loser');
            
            if (winners.has(i)) {
                ticket.classList.add('winner');
                ticket.textContent = '🎉';
            } else {
                ticket.classList.add('loser');
                ticket.textContent = '❌';
            }
        }
    }

    resetLottery() {
        this.lotteryData.results = [];
        
        document.getElementById('lottery-wins').textContent = '0';
        document.getElementById('lottery-draws').textContent = '0';
        document.getElementById('lottery-avg').textContent = '0';
        
        this.updateLotteryDisplay();
        this.createLotteryChart();
    }

    createLotteryChart() {
        const data = [{
            x: [],
            y: [],
            type: 'histogram',
            marker: { color: '#667eea', opacity: 0.7 },
            nbinsx: this.lotteryData.n + 1
        }];

        const layout = {
            title: 'Lottery Wins Distribution',
            xaxis: { 
                title: 'Number of Wins',
                fixedrange: true
            },
            yaxis: { 
                title: 'Frequency',
                fixedrange: true
            },
            margin: { t: 60, r: 40, b: 60, l: 60 },
            autosize: true,
            height: 420
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot('lottery-chart', data, layout, config);
    }

    updateLotteryChart() {
        Plotly.restyle('lottery-chart', { x: [this.lotteryData.results] });
    }

    // === CALCULATOR TAB ===
    updateCalcN() {
        const slider = document.getElementById('calc-n');
        this.calcData.n = parseInt(slider.value);
        document.getElementById('calc-n-display').textContent = this.calcData.n;
        
        // Update k slider max
        const kSlider = document.getElementById('calc-k');
        kSlider.max = this.calcData.n;
        if (this.calcData.k > this.calcData.n) {
            this.calcData.k = this.calcData.n;
            kSlider.value = this.calcData.k;
            document.getElementById('calc-k-display').textContent = this.calcData.k;
        }
        
        this.updateCalculations();
    }

    updateCalcP() {
        const slider = document.getElementById('calc-p');
        this.calcData.p = parseFloat(slider.value);
        document.getElementById('calc-p-display').textContent = (this.calcData.p * 100).toFixed(0) + '%';
        this.updateCalculations();
    }

    updateCalcK() {
        const slider = document.getElementById('calc-k');
        this.calcData.k = parseInt(slider.value);
        document.getElementById('calc-k-display').textContent = this.calcData.k;
        this.updateCalculations();
    }

    binomialCoeff(n, k) {
        if (k > n) return 0;
        if (k === 0 || k === n) return 1;
        
        let result = 1;
        for (let i = 0; i < k; i++) {
            result *= (n - i);
            result /= (i + 1);
        }
        return result;
    }

    binomialProb(n, k, p) {
        const coeff = this.binomialCoeff(n, k);
        return coeff * Math.pow(p, k) * Math.pow(1 - p, n - k);
    }

    cumulativeProb(n, k, p) {
        let sum = 0;
        for (let i = 0; i <= k; i++) {
            sum += this.binomialProb(n, i, p);
        }
        return sum;
    }

    updateCalculations() {
        const { n, k, p } = this.calcData;
        
        const exactProb = this.binomialProb(n, k, p);
        const cumulProb = this.cumulativeProb(n, k, p);
        const expected = n * p;
        const variance = n * p * (1 - p);
        
        document.getElementById('exact-probability').textContent = (exactProb * 100).toFixed(2) + '%';
        document.getElementById('cumulative-probability').textContent = (cumulProb * 100).toFixed(2) + '%';
        document.getElementById('expected-value').textContent = expected.toFixed(2);
        document.getElementById('variance-value').textContent = variance.toFixed(2);
        
        this.createCalculatorChart();
    }

    createCalculatorChart() {
        const { n, k, p } = this.calcData;
        const xValues = [];
        const yValues = [];
        const colors = [];
        
        for (let i = 0; i <= n; i++) {
            xValues.push(i);
            yValues.push(this.binomialProb(n, i, p));
            colors.push(i === k ? '#e74c3c' : '#667eea');
        }

        const data = [{
            x: xValues,
            y: yValues,
            type: 'bar',
            marker: { color: colors }
        }];

        const layout = {
            title: `Binomial PMF (n=${n}, p=${p.toFixed(2)})`,
            xaxis: { 
                title: 'k (successes)',
                fixedrange: true
            },
            yaxis: { 
                title: 'P(X = k)',
                fixedrange: true
            },
            margin: { t: 60, r: 40, b: 60, l: 60 },
            autosize: true,
            height: 420
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot('calculator-chart', data, layout, config);
    }

    // === SCENARIOS TAB ===
    loadScenario(type, element) {
        // Remove active class from all cards
        document.querySelectorAll('.scenario-card').forEach(card => {
            card.classList.remove('active');
        });
        element.classList.add('active');

        const scenarios = {
            coin: { n: 20, p: 0.5, title: 'Fair Coin Flips' },
            quality: { n: 100, p: 0.05, title: 'Quality Control' },
            basketball: { n: 15, p: 0.7, title: 'Basketball Free Throws' },
            quiz: { n: 10, p: 0.25, title: 'Multiple Choice Quiz' },
            medicine: { n: 50, p: 0.8, title: 'Drug Effectiveness' },
            network: { n: 200, p: 0.95, title: 'Network Packet Success' }
        };

        const scenario = scenarios[type];
        this.createScenarioChart(scenario);
    }

    initializeScenariosChart() {
        const data = [{
            x: [],
            y: [],
            type: 'bar',
            marker: { color: '#667eea' }
        }];

        const layout = {
            title: 'Select a Scenario',
            xaxis: { 
                title: 'Number of Successes',
                fixedrange: true
            },
            yaxis: { 
                title: 'Probability',
                fixedrange: true
            },
            margin: { t: 60, r: 40, b: 60, l: 60 },
            autosize: true,
            height: 420
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot('scenarios-chart', data, layout, config);
    }

    createScenarioChart(scenario) {
        const { n, p, title } = scenario;
        const xValues = [];
        const yValues = [];
        
        for (let i = 0; i <= n; i++) {
            xValues.push(i);
            yValues.push(this.binomialProb(n, i, p));
        }

        const mean = n * p;

        const data = [{
            x: xValues,
            y: yValues,
            type: 'bar',
            marker: { color: '#667eea' }
        }];

        const layout = {
            title: `${title} (n=${n}, p=${p})`,
            xaxis: { 
                title: 'Number of Successes',
                fixedrange: true
            },
            yaxis: { 
                title: 'Probability',
                fixedrange: true
            },
            margin: { t: 60, r: 40, b: 60, l: 60 },
            autosize: true,
            height: 420,
            shapes: [{
                type: 'line',
                x0: mean, x1: mean,
                y0: 0, y1: Math.max(...yValues),
                line: { color: 'red', width: 2, dash: 'dash' }
            }]
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot('scenarios-chart', data, layout, config);
    }

    // === PLAYGROUND TAB ===
    updatePlayground() {
        const nSlider = document.getElementById('play-n');
        const pSlider = document.getElementById('play-p');
        
        this.playgroundData.n = parseInt(nSlider.value);
        this.playgroundData.p = parseFloat(pSlider.value);
        
        document.getElementById('play-n-display').textContent = this.playgroundData.n;
        document.getElementById('play-p-display').textContent = (this.playgroundData.p * 100).toFixed(0) + '%';
        
        // Update stats
        const mean = this.playgroundData.n * this.playgroundData.p;
        const std = Math.sqrt(this.playgroundData.n * this.playgroundData.p * (1 - this.playgroundData.p));
        const mode = Math.floor((this.playgroundData.n + 1) * this.playgroundData.p);
        
        document.getElementById('play-mean').textContent = mean.toFixed(2);
        document.getElementById('play-std').textContent = std.toFixed(2);
        document.getElementById('play-mode').textContent = mode;
        
        this.initializePlaygroundChart();
    }

    runExperiment() {
        const { n, p } = this.playgroundData;
        let successes = 0;
        
        for (let i = 0; i < n; i++) {
            if (Math.random() < p) successes++;
        }
        
        this.playgroundData.experiments.push(successes);
        document.getElementById('play-experiments').textContent = this.playgroundData.experiments.length;
        
        this.updatePlaygroundChart();
    }

    compareDistributions() {
        // Add theoretical distribution overlay
        this.updatePlaygroundChart(true);
    }

    clearPlayground() {
        this.playgroundData.experiments = [];
        document.getElementById('play-experiments').textContent = '0';
        this.initializePlaygroundChart();
    }

    initializePlaygroundChart() {
        const data = [{
            x: [],
            y: [],
            type: 'histogram',
            marker: { color: '#667eea', opacity: 0.7 },
            name: 'Experiments'
        }];

        const layout = {
            title: 'Experimental Results vs Theory',
            xaxis: { 
                title: 'Number of Successes',
                fixedrange: true
            },
            yaxis: { 
                title: 'Frequency/Probability',
                fixedrange: true
            },
            margin: { t: 60, r: 40, b: 60, l: 60 },
            autosize: true,
            height: 420
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot('playground-chart', data, layout, config);
    }

    updatePlaygroundChart(showTheory = false) {
        const traces = [{
            x: this.playgroundData.experiments,
            type: 'histogram',
            marker: { color: '#667eea', opacity: 0.7 },
            name: 'Experiments',
            histnorm: showTheory ? 'probability' : ''
        }];

        if (showTheory) {
            const { n, p } = this.playgroundData;
            const xTheo = [];
            const yTheo = [];
            
            for (let i = 0; i <= n; i++) {
                xTheo.push(i);
                yTheo.push(this.binomialProb(n, i, p));
            }

            traces.push({
                x: xTheo,
                y: yTheo,
                type: 'scatter',
                mode: 'lines+markers',
                name: 'Theory',
                line: { color: 'red', width: 3 }
            });
        }

        Plotly.newPlot('playground-chart', traces, {
            title: 'Experimental Results vs Theory',
            xaxis: { title: 'Number of Successes' },
            yaxis: { title: showTheory ? 'Probability' : 'Frequency' },
            margin: { t: 50, r: 30, b: 50, l: 50 }
        }, { responsive: true });
    }
}

// Global demo instance
let demo;

// Global functions for HTML event handlers
function switchTab(tabId) {
    if (window.demo) {
        window.demo.switchTab(tabId);
    }
}

// Bernoulli functions
function updateBernoulliP() {
    if (window.demo) window.demo.updateBernoulliP();
}
function updateBernoulliSpeed() {
    if (window.demo) window.demo.updateBernoulliSpeed();
}
function runBernoulliTrial() {
    if (window.demo) window.demo.runBernoulliTrial();
}
function runBernoulliMultiple(count) {
    if (window.demo) window.demo.runBernoulliMultiple(count);
}
function startBernoulliAuto() {
    if (window.demo) window.demo.startBernoulliAuto();
}
function resetBernoulli() {
    if (window.demo) window.demo.resetBernoulli();
}

function updateCoinCount() { 
    if (window.demo) window.demo.updateCoinCount(); 
}
function flipAllCoins() { 
    if (window.demo) window.demo.flipAllCoins(); 
}
function flipCoinsMultiple(n) { 
    if (window.demo) window.demo.flipCoinsMultiple(n); 
}
function resetCoins() { 
    if (window.demo) window.demo.resetCoins(); 
}

function updateLotteryN() { 
    if (window.demo) window.demo.updateLotteryN(); 
}
function updateLotteryP() { 
    if (window.demo) window.demo.updateLotteryP(); 
}
function drawLottery() { 
    if (window.demo) window.demo.drawLottery(); 
}
function autoLottery(n) { 
    if (window.demo) window.demo.autoLottery(n); 
}
function resetLottery() { 
    if (window.demo) window.demo.resetLottery(); 
}

function updateCalcN() { 
    if (window.demo) window.demo.updateCalcN(); 
}
function updateCalcP() { 
    if (window.demo) window.demo.updateCalcP(); 
}
function updateCalcK() { 
    if (window.demo) window.demo.updateCalcK(); 
}

function loadScenario(type, element) { 
    if (window.demo) window.demo.loadScenario(type, element); 
}

function updatePlayground() { 
    if (window.demo) window.demo.updatePlayground(); 
}
function runExperiment() { 
    if (window.demo) window.demo.runExperiment(); 
}
function compareDistributions() { 
    if (window.demo) window.demo.compareDistributions(); 
}
function clearPlayground() { 
    if (window.demo) window.demo.clearPlayground(); 
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎰 Initializing Binomial Distribution Demo...');
    
    // Create demo instance
    window.demo = new BinomialDemo();
    
    // Set up event listeners for buttons that might not be working
    document.querySelectorAll('.tab-button').forEach((button, index) => {
        button.addEventListener('click', function() {
            const tabIds = ['coin-flip', 'lottery', 'calculator', 'scenarios', 'playground'];
            if (window.demo) {
                window.demo.switchTab(tabIds[index]);
            }
        });
    });
    
    // Set up slider event listeners
    const coinSlider = document.getElementById('coin-count');
    if (coinSlider) {
        coinSlider.addEventListener('input', function() {
            if (window.demo) window.demo.updateCoinCount();
        });
    }
    
    const lotteryNSlider = document.getElementById('lottery-n');
    if (lotteryNSlider) {
        lotteryNSlider.addEventListener('input', function() {
            if (window.demo) window.demo.updateLotteryN();
        });
    }
    
    const lotteryPSlider = document.getElementById('lottery-p');
    if (lotteryPSlider) {
        lotteryPSlider.addEventListener('input', function() {
            if (window.demo) window.demo.updateLotteryP();
        });
    }
    
    const calcNSlider = document.getElementById('calc-n');
    if (calcNSlider) {
        calcNSlider.addEventListener('input', function() {
            if (window.demo) window.demo.updateCalcN();
        });
    }
    
    const calcPSlider = document.getElementById('calc-p');
    if (calcPSlider) {
        calcPSlider.addEventListener('input', function() {
            if (window.demo) window.demo.updateCalcP();
        });
    }
    
    const calcKSlider = document.getElementById('calc-k');
    if (calcKSlider) {
        calcKSlider.addEventListener('input', function() {
            if (window.demo) window.demo.updateCalcK();
        });
    }
    
    const playNSlider = document.getElementById('play-n');
    if (playNSlider) {
        playNSlider.addEventListener('input', function() {
            if (window.demo) window.demo.updatePlayground();
        });
    }
    
    const playPSlider = document.getElementById('play-p');
    if (playPSlider) {
        playPSlider.addEventListener('input', function() {
            if (window.demo) window.demo.updatePlayground();
        });
    }
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (!window.demo) return;
        
        if (e.code === 'Space' && window.demo.activeTab === 'coin-flip') {
            e.preventDefault();
            window.demo.flipAllCoins();
        }
        if (e.code === 'Enter' && window.demo.activeTab === 'lottery') {
            e.preventDefault();
            window.demo.drawLottery();
        }
    });

    // Button animations
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', function() {
            this.style.transform = 'scale(0.95)';
            setTimeout(() => this.style.transform = '', 100);
        });
    });
    
    console.log('✅ Demo initialized successfully!');
});

// Educational console messages
console.log('🎰 Welcome to the Binomial Distribution Lab!');
console.log('💡 Tip: Use SPACE to flip coins, ENTER to draw lottery!');
console.log('📊 Watch how the experimental results approach the theoretical distribution!');

let interactionCount = 0;
document.addEventListener('click', () => {
    interactionCount++;
    if (interactionCount === 20) {
        console.log('🎯 Great! You\'re exploring the binomial distribution! Try different values of n and p!');
    }
    if (interactionCount === 50) {
        console.log('📈 The Law of Large Numbers: More experiments = closer to theory!');
    }
});