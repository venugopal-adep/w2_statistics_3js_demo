class NormalPlayground {
	constructor() {
		this.svg = d3.select('#main-svg');
		this.width = 0;
		this.height = 0;
		this.mean = 0;
		this.std = 1;
		this.currentMode = 'shape';
		this.samples = [];
		this.animationRunning = false;
		this.empiricalVisible = true;
		this.sphereStacks = {}; // Track sphere positions in each bin
		this.sphereRadius = 8; // Radius of each sphere
		this.binWidth = 0.3; // Width of each histogram bin
		
		this.init();
		this.setupEventListeners();
		this.updateCurve();
	}

	init() {
		// Get dimensions
		const rect = document.getElementById('main-svg').getBoundingClientRect();
		this.width = rect.width;
		this.height = rect.height;

		// Setup scales
		this.xScale = d3.scaleLinear()
			.domain([-6, 6])
			.range([50, this.width - 50]);

		this.yScale = d3.scaleLinear()
			.domain([0, 0.5])
			.range([this.height - 50, 50]);

		// Create curve group
		this.curveGroup = this.svg.append('g').attr('class', 'curve-group');
		
		// Create empirical rule group (below curve)
		this.empiricalGroup = this.svg.append('g').attr('class', 'empirical-group');
		
		// Create sample dots group
		this.sampleGroup = this.svg.append('g').attr('class', 'sample-group');

		// Create probability area group
		this.probGroup = this.svg.append('g').attr('class', 'prob-group');

		// Add axes
		this.addAxes();
	}

	addAxes() {
		// X-axis
		const xAxis = d3.axisBottom(this.xScale)
			.tickSize(5)
			.tickFormat(d => d === 0 ? 'μ' : (d > 0 ? `+${d}σ` : `${d}σ`));

		this.svg.append('g')
			.attr('class', 'x-axis')
			.attr('transform', `translate(0, ${this.height - 50})`)
			.call(xAxis)
			.selectAll('text')
			.style('fill', 'rgba(255,255,255,0.7)')
			.style('font-size', '12px');

		this.svg.selectAll('.x-axis path, .x-axis line')
			.style('stroke', 'rgba(255,255,255,0.3)');

		// Y-axis
		const yAxis = d3.axisLeft(this.yScale)
			.tickSize(5)
			.ticks(5);

		this.svg.append('g')
			.attr('class', 'y-axis')
			.attr('transform', 'translate(50, 0)')
			.call(yAxis)
			.selectAll('text')
			.style('fill', 'rgba(255,255,255,0.7)')
			.style('font-size', '12px');

		this.svg.selectAll('.y-axis path, .y-axis line')
			.style('stroke', 'rgba(255,255,255,0.3)');
	}

	setupEventListeners() {
		// Sliders
		document.getElementById('mean-slider').addEventListener('input', (e) => {
			this.mean = parseFloat(e.target.value);
			this.updateDisplays();
			this.updateCurve();
		});

		document.getElementById('std-slider').addEventListener('input', (e) => {
			this.std = parseFloat(e.target.value);
			this.updateDisplays();
			this.updateCurve();
		});

		// Mode buttons
		document.querySelectorAll('.mode-btn').forEach(btn => {
			btn.addEventListener('click', (e) => {
				this.setMode(e.target.dataset.mode);
			});
		});

		// Probability inputs
		// Probability inputs + sliders
		const probFromInput = document.getElementById('prob-from');
		const probToInput = document.getElementById('prob-to');
		const probFromSlider = document.getElementById('prob-from-slider');
		const probToSlider = document.getElementById('prob-to-slider');
		const probFromDisplay = document.getElementById('prob-from-display');
		const probToDisplay = document.getElementById('prob-to-display');

		const syncAndClamp = () => {
			let from = parseFloat(probFromInput.value);
			let to = parseFloat(probToInput.value);
			if (isNaN(from)) from = -6;
			if (isNaN(to)) to = 6;
			if (from > to) {
				// keep them ordered: if user crosses, swap
				const tmp = from; from = to; to = tmp;
			}
			// Clamp to slider bounds
			from = Math.max(-6, Math.min(6, from));
			to = Math.max(-6, Math.min(6, to));
			probFromInput.value = from.toFixed(1);
			probToInput.value = to.toFixed(1);
			probFromSlider.value = from;
			probToSlider.value = to;
			probFromDisplay.textContent = from.toFixed(1);
			probToDisplay.textContent = to.toFixed(1);
			this.updateProbability();
		};

		probFromInput.addEventListener('input', syncAndClamp);
		probToInput.addEventListener('input', syncAndClamp);

		probFromSlider.addEventListener('input', (e) => {
			probFromInput.value = parseFloat(e.target.value).toFixed(1);
			syncAndClamp();
		});

		probToSlider.addEventListener('input', (e) => {
			probToInput.value = parseFloat(e.target.value).toFixed(1);
			syncAndClamp();
		});

		// Window resize
		window.addEventListener('resize', () => {
			this.resize();
		});
	}

	setMode(mode) {
		// Update active button
		document.querySelectorAll('.mode-btn').forEach(btn => {
			btn.classList.toggle('active', btn.dataset.mode === mode);
		});

		// Hide all mode-specific elements
		document.getElementById('sample-controls').classList.add('hidden');
		document.getElementById('prob-zone').classList.add('hidden');
		document.getElementById('transform-controls').classList.add('hidden');
		document.getElementById('empirical-controls').classList.add('hidden');

		// Show relevant elements
		switch(mode) {
			case 'shape':
				document.getElementById('empirical-controls').classList.remove('hidden');
				this.updateInfoPanel('🎨 Shape Your Bell Curve', 'Drag the sliders to change the shape! Toggle the empirical rule to see the 68-95-99.7 probability regions.');
				break;
			case 'sample':
				document.getElementById('sample-controls').classList.remove('hidden');
				this.updateInfoPanel('🎲 Generate Random Samples', 'Click buttons to generate random samples from your distribution. Watch how they cluster around the mean!');
				break;
			case 'probability':
				document.getElementById('prob-zone').classList.remove('hidden');
				this.updateInfoPanel('🎯 Find Probability Areas', 'Set the range to see what percentage of data falls within those bounds. The shaded area shows the probability!');
				this.updateProbability();
				break;
			case 'transform':
				document.getElementById('transform-controls').classList.remove('hidden');
				this.updateInfoPanel('⚡ Transform Your Distribution', 'Apply mathematical transformations to see how they change the bell curve shape and position!');
				break;
			default:
				this.updateInfoPanel('🎨 Shape Your Bell Curve', 'Drag the sliders to change the shape! Mean moves it left/right, Standard Deviation makes it wider/narrower.');
		}

		this.currentMode = mode;
		this.updateCurve();
	}

	updateInfoPanel(title, text) {
		document.getElementById('info-title').textContent = title;
		document.getElementById('info-text').textContent = text;
	}

	updateDisplays() {
		// Update slider displays
		document.getElementById('mean-display').textContent = this.mean.toFixed(1);
		document.getElementById('std-display').textContent = this.std.toFixed(1);
		document.getElementById('mean-value').textContent = this.mean.toFixed(1);
		document.getElementById('std-value').textContent = this.std.toFixed(1);

		// Update stats overlay
		document.getElementById('stats-mean').textContent = this.mean.toFixed(1);
		document.getElementById('stats-std').textContent = this.std.toFixed(1);
		document.getElementById('stats-var').textContent = (this.std * this.std).toFixed(1);
		
		const range68 = [this.mean - this.std, this.mean + this.std];
		document.getElementById('stats-68').textContent = `[${range68[0].toFixed(1)}, ${range68[1].toFixed(1)}]`;
	}

	normalPDF(x) {
		const coefficient = 1 / (this.std * Math.sqrt(2 * Math.PI));
		const exponent = -0.5 * Math.pow((x - this.mean) / this.std, 2);
		return coefficient * Math.exp(exponent);
	}

	updateCurve() {
		// Generate curve data
		const data = [];
		for (let x = -6; x <= 6; x += 0.1) {
			data.push({
				x: x,
				y: this.normalPDF(x)
			});
		}

		// Update y-scale based on current distribution
		const maxY = this.normalPDF(this.mean);
		this.yScale.domain([0, maxY * 1.2]);

		// Create line generator
		const line = d3.line()
			.x(d => this.xScale(d.x))
			.y(d => this.yScale(d.y))
			.curve(d3.curveBasis);

		// Create area generator
		const area = d3.area()
			.x(d => this.xScale(d.x))
			.y0(this.yScale(0))
			.y1(d => this.yScale(d.y))
			.curve(d3.curveBasis);

		// Update or create curve path
		let curvePath = this.curveGroup.select('.curve-path');
		if (curvePath.empty()) {
			curvePath = this.curveGroup.append('path').attr('class', 'curve-path');
		}

		curvePath
			.datum(data)
			.transition()
			.duration(500)
			.ease(d3.easeQuadInOut)
			.attr('d', line);

		// Update or create curve area
		let curveArea = this.curveGroup.select('.curve-area');
		if (curveArea.empty()) {
			curveArea = this.curveGroup.append('path').attr('class', 'curve-area');
		}

		curveArea
			.datum(data)
			.transition()
			.duration(500)
			.ease(d3.easeQuadInOut)
			.attr('d', area);

		// Add standard deviation markers
		this.addStdMarkers();

		// Update empirical rule if visible
		if (this.empiricalVisible && this.currentMode === 'shape') {
			this.showEmpirical();
		} else {
			this.hideEmpirical();
		}
	}

	addStdMarkers() {
		// Remove old markers
		this.curveGroup.selectAll('.std-marker').remove();

		// Add new markers for -2σ, -1σ, μ, +1σ, +2σ with contrasting colors
		const markers = [
			{ x: this.mean - 2*this.std, label: '-2σ', color: '#ff0088' },
			{ x: this.mean - this.std, label: '-1σ', color: '#00ccff' },
			{ x: this.mean, label: 'μ', color: '#ffff00' },
			{ x: this.mean + this.std, label: '+1σ', color: '#00ccff' },
			{ x: this.mean + 2*this.std, label: '+2σ', color: '#ff0088' }
		];

		markers.forEach(marker => {
			if (marker.x >= -6 && marker.x <= 6) {
				// Vertical line
				this.curveGroup.append('line')
					.attr('class', 'std-marker')
					.attr('x1', this.xScale(marker.x))
					.attr('x2', this.xScale(marker.x))
					.attr('y1', this.yScale(0))
					.attr('y2', this.yScale(this.normalPDF(marker.x)))
					.style('stroke', marker.color)
					.style('stroke-width', 2)
					.style('stroke-dasharray', '3,3')
					.style('opacity', 0.6);

				// Label
				this.curveGroup.append('text')
					.attr('class', 'std-marker')
					.attr('x', this.xScale(marker.x))
					.attr('y', this.yScale(this.normalPDF(marker.x)) - 10)
					.text(marker.label)
					.style('fill', marker.color)
					.style('font-size', '12px')
					.style('font-weight', '600')
					.style('text-anchor', 'middle');
			}
		});
	}

	updateProbability() {
		if (this.currentMode !== 'probability') return;

		const from = parseFloat(document.getElementById('prob-from').value) || -1;
		const to = parseFloat(document.getElementById('prob-to').value) || 1;

		// Calculate probability using error function approximation
		const prob = this.calculateProbability(from, to);
		document.getElementById('prob-area').textContent = prob.toFixed(3);

		// Update shaded area
		this.updateShadedArea(from, to);
	}

	calculateProbability(from, to) {
		// Simple numerical integration
		let sum = 0;
		const steps = 1000;
		const dx = (to - from) / steps;

		for (let i = 0; i < steps; i++) {
			const x = from + i * dx;
			sum += this.normalPDF(x) * dx;
		}

		return Math.min(1, Math.max(0, sum));
	}

	updateShadedArea(from, to) {
		// Remove old shaded area
		this.probGroup.selectAll('.shaded-area').remove();

		// Create new shaded area data
		const data = [];
		for (let x = from; x <= to; x += 0.05) {
			if (x >= -6 && x <= 6) {
				data.push({ x: x, y: this.normalPDF(x) });
			}
		}

		if (data.length > 0) {
			const area = d3.area()
				.x(d => this.xScale(d.x))
				.y0(this.yScale(0))
				.y1(d => this.yScale(d.y))
				.curve(d3.curveBasis);

			this.probGroup.append('path')
				.datum(data)
				.attr('class', 'shaded-area')
				.attr('d', area)
				.style('fill', '#ff6b6b')
				.style('opacity', 0.6)
				.style('stroke', '#ff6b6b')
				.style('stroke-width', 2);
		}
	}

	showEmpirical() {
		// Remove old empirical bands
		this.empiricalGroup.selectAll('.empirical-band').remove();
		this.empiricalGroup.selectAll('.empirical-label').remove();

		// Define the three bands: ±1σ (68%), ±2σ (95%), ±3σ (99.7%)
		const bands = [
			{ 
				from: this.mean - 3*this.std, 
				to: this.mean + 3*this.std, 
				color: '#ff6b6b',
				percentage: '99.7%',
				label: '±3σ'
			},
			{ 
				from: this.mean - 2*this.std, 
				to: this.mean + 2*this.std, 
				color: '#ffd93d',
				percentage: '95%',
				label: '±2σ'
			},
			{ 
				from: this.mean - this.std, 
				to: this.mean + this.std, 
				color: '#6bcf7f',
				percentage: '68%',
				label: '±1σ'
			}
		];

		// Draw each band
		bands.forEach((band, index) => {
			if (band.from >= -6 && band.to <= 6) {
				// Create data for this band
				const data = [];
				for (let x = band.from; x <= band.to; x += 0.05) {
					data.push({ x: x, y: this.normalPDF(x) });
				}

				if (data.length > 0) {
					const area = d3.area()
						.x(d => this.xScale(d.x))
						.y0(this.yScale(0))
						.y1(d => this.yScale(d.y))
						.curve(d3.curveBasis);

					this.empiricalGroup.append('path')
						.datum(data)
						.attr('class', 'empirical-band')
						.attr('d', area)
						.style('fill', band.color)
						.style('opacity', 0.25)
						.style('stroke', band.color)
						.style('stroke-width', 1.5);

					// Add label with percentage
					const midX = (band.from + band.to) / 2;
					const midY = this.normalPDF(midX);
					
					this.empiricalGroup.append('text')
						.attr('class', 'empirical-label')
						.attr('x', this.xScale(midX))
						.attr('y', this.yScale(midY * 0.5))
						.text(`${band.percentage}`)
						.style('fill', band.color)
						.style('font-size', '16px')
						.style('font-weight', 'bold')
						.style('text-anchor', 'middle')
						.style('text-shadow', '0 0 3px rgba(0,0,0,0.8)');

					// Add sigma label
					this.empiricalGroup.append('text')
						.attr('class', 'empirical-label')
						.attr('x', this.xScale(midX))
						.attr('y', this.yScale(midY * 0.5) + 18)
						.text(band.label)
						.style('fill', 'white')
						.style('font-size', '12px')
						.style('font-weight', '600')
						.style('text-anchor', 'middle')
						.style('text-shadow', '0 0 3px rgba(0,0,0,0.8)');
				}
			}
		});
	}

	hideEmpirical() {
		this.empiricalGroup.selectAll('.empirical-band')
			.transition()
			.duration(300)
			.style('opacity', 0)
			.remove();
		
		this.empiricalGroup.selectAll('.empirical-label')
			.transition()
			.duration(300)
			.style('opacity', 0)
			.remove();
	}

	resize() {
		const rect = document.getElementById('main-svg').getBoundingClientRect();
		this.width = rect.width;
		this.height = rect.height;

		this.xScale.range([50, this.width - 50]);
		this.yScale.range([this.height - 50, 50]);

		this.svg.selectAll('*').remove();
		this.init();
		this.updateCurve();

		if (this.currentMode === 'probability') {
			this.updateProbability();
		}
	}
}

// Sample generation functions with shiny spheres
function generateSamples(count) {
	const playground = window.normalPlayground;
	
	// Clear existing samples
	playground.sampleGroup.selectAll('.sphere-group').remove();
	playground.sphereStacks = {};

	// Generate new samples using Box-Muller transform
	const samples = [];
	for (let i = 0; i < count; i++) {
		const u1 = Math.random();
		const u2 = Math.random();
		const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
		const sample = playground.mean + playground.std * z;
		samples.push(sample);
	}

	// Add spheres with stacking animation
	samples.forEach((sample, i) => {
		if (sample >= -6 && sample <= 6) {
			setTimeout(() => {
				addSphere(sample, i);
			}, i * 80);
		}
	});
}

function addSphere(value, index) {
	const playground = window.normalPlayground;
	
	// Determine which bin this sphere belongs to
	const binIndex = Math.round(value / playground.binWidth);
	
	// Initialize stack for this bin if needed
	if (!playground.sphereStacks[binIndex]) {
		playground.sphereStacks[binIndex] = 0;
	}
	
	const stackHeight = playground.sphereStacks[binIndex];
	const x = playground.xScale(binIndex * playground.binWidth);
	const baseY = playground.yScale(0);
	const finalY = baseY - (stackHeight * playground.sphereRadius * 2) - playground.sphereRadius;
	
	// Choose gradient based on height for variety - vibrant contrasting colors
	const gradients = ['sphereGradient', 'sphereGradient2', 'sphereGradient3', 'sphereGradient4', 'sphereGradient5'];
	const gradientId = gradients[stackHeight % 5];
	
	// Create sphere group
	const sphereGroup = playground.sampleGroup.append('g')
		.attr('class', 'sphere-group')
		.attr('transform', `translate(${x}, ${-50})`);
	
	// Add shadow (ellipse at bottom)
	sphereGroup.append('ellipse')
		.attr('class', 'sphere-shadow')
		.attr('cx', 0)
		.attr('cy', playground.sphereRadius + 2)
		.attr('rx', playground.sphereRadius * 0.8)
		.attr('ry', playground.sphereRadius * 0.3)
		.style('opacity', 0);
	
	// Add main sphere body with gradient
	sphereGroup.append('circle')
		.attr('class', 'sphere-main')
		.attr('cx', 0)
		.attr('cy', 0)
		.attr('r', playground.sphereRadius)
		.style('fill', `url(#${gradientId})`)
		.style('filter', 'url(#sphereGlow)');
	
	// Add specular highlight for shininess
	sphereGroup.append('circle')
		.attr('class', 'sphere-highlight')
		.attr('cx', -playground.sphereRadius * 0.3)
		.attr('cy', -playground.sphereRadius * 0.3)
		.attr('r', playground.sphereRadius * 0.4)
		.style('fill', 'url(#specular)')
		.style('pointer-events', 'none');
	
	// Animate the drop with bounce
	sphereGroup.transition()
		.duration(800)
		.ease(d3.easeBounceOut)
		.attr('transform', `translate(${x}, ${finalY})`);
	
	// Fade in shadow
	sphereGroup.select('.sphere-shadow')
		.transition()
		.delay(600)
		.duration(200)
		.style('opacity', 0.4);
	
	// Add subtle pulse on landing
	sphereGroup.select('.sphere-main')
		.transition()
		.delay(800)
		.duration(300)
		.style('filter', 'url(#sphereGlow) brightness(1.3)')
		.transition()
		.duration(300)
		.style('filter', 'url(#sphereGlow) brightness(1)');
	
	// Increment stack height
	playground.sphereStacks[binIndex]++;
}

function animateGeneration() {
	const playground = window.normalPlayground;
	if (playground.animationRunning) return;
	
	playground.animationRunning = true;
	
	// Clear existing samples
	playground.sampleGroup.selectAll('.sphere-group').remove();
	playground.sphereStacks = {};
	
	let count = 0;
	const maxCount = 150;
	
	const interval = setInterval(() => {
		if (count >= maxCount) {
			clearInterval(interval);
			playground.animationRunning = false;
			return;
		}
		
		// Generate one sample
		const u1 = Math.random();
		const u2 = Math.random();
		const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
		const sample = playground.mean + playground.std * z;
		
		if (sample >= -6 && sample <= 6) {
			addSphere(sample, count);
		}
		
		count++;
	}, 120);
}

function clearSamples() {
	const playground = window.normalPlayground;
	
	// Animate all spheres falling away
	playground.sampleGroup.selectAll('.sphere-group')
		.transition()
		.duration(600)
		.ease(d3.easeQuadIn)
		.attr('transform', function() {
			const current = d3.select(this).attr('transform');
			const match = current.match(/translate\(([^,]+),([^)]+)\)/);
			if (match) {
				return `translate(${match[1]}, ${playground.height + 50})`;
			}
			return current;
		})
		.style('opacity', 0)
		.remove();
	
	// Reset stacks
	playground.sphereStacks = {};
}

// Transform functions
function standardize() {
	const playground = window.normalPlayground;
	document.getElementById('mean-slider').value = 0;
	document.getElementById('std-slider').value = 1;
	playground.mean = 0;
	playground.std = 1;
	playground.updateDisplays();
	playground.updateCurve();
}

function shiftRight() {
	const playground = window.normalPlayground;
	playground.mean += 0.5;
	if (playground.mean > 4) playground.mean = 4;
	document.getElementById('mean-slider').value = playground.mean;
	playground.updateDisplays();
	playground.updateCurve();
}

function stretch() {
	const playground = window.normalPlayground;
	playground.std += 0.2;
	if (playground.std > 2.5) playground.std = 2.5;
	document.getElementById('std-slider').value = playground.std;
	playground.updateDisplays();
	playground.updateCurve();
}

function compress() {
	const playground = window.normalPlayground;
	playground.std -= 0.2;
	if (playground.std < 0.2) playground.std = 0.2;
	document.getElementById('std-slider').value = playground.std;
	playground.updateDisplays();
	playground.updateCurve();
}

function reset() {
	standardize();
}

// Empirical rule toggle
function toggleEmpirical() {
	const playground = window.normalPlayground;
	playground.empiricalVisible = !playground.empiricalVisible;
	
	const btn = document.getElementById('empirical-btn');
	btn.classList.toggle('active', playground.empiricalVisible);
	
	if (playground.empiricalVisible) {
		playground.showEmpirical();
	} else {
		playground.hideEmpirical();
	}
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
	window.normalPlayground = new NormalPlayground();
});