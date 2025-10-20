// Compact, tab-indented Uniform Distribution interactive demo
class UniformDistributionDemo {
 	constructor() {
 		this.drawnCards = [];
 		this.deck = this._makeDeck();

 		this.minW = 2.0;
 		this.maxW = 5.0;
 		this.weightSamples = [];

 		this.roulette = [];

 		this._initPlots();
 		this._initUI();
 	}

 	_makeDeck() {
 		const suits = ['\u2660','\u2665','\u2666','\u2663'];
 		const ranks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
 		const d = [];
 		for (let s of suits) for (let r of ranks) d.push({id: r+s, r, s});
 		return d;
 	}

 	_initUI() {
 		document.getElementById('min-weight-slider').value = this.minW;
 		document.getElementById('max-weight-slider').value = this.maxW;
 		document.getElementById('min-weight-value').textContent = this.minW.toFixed(1);
 		document.getElementById('max-weight-value').textContent = this.maxW.toFixed(1);

 		this._renderDeckHint();
 	}

 	_renderDeckHint() {
 		document.getElementById('card-display').innerHTML = '<div style="color:#7f8c8d; padding:28px; text-align:center;">Click "Draw 1 Card" to begin</div>';
 	}

 	_initPlots() {
 		this._makeDiscretePlot();
 		this._makeContinuousPlot();
 		this._makeRoulettePlot();
 		this._makeComparisonPlot();
 	}

 	// ---------- Discrete (cards) ----------
 	drawCard() {
 		if (this.deck.length === 0) return this._toast('Deck empty — reset to continue');
 		const i = Math.floor(Math.random()*this.deck.length);
 		const c = this.deck.splice(i,1)[0];
 		this.drawnCards.push(c);
 		this._updateCardUI();
 		this._updateDiscretePlot();
 	}

 	drawMany(n){
 		for (let k=0;k<n && this.deck.length>0;k++) this.drawCard();
 	}

 	resetCards(){
 		this.drawnCards = [];
 		this.deck = this._makeDeck();
 		this._renderDeckHint();
 		this._updateDiscretePlot(true);
 		document.getElementById('cards-drawn').textContent = '0';
 		document.getElementById('unique-cards').textContent = '0';
 		document.getElementById('most-frequent-suit').textContent = '-';
 	}

 	_updateCardUI(){
 		const display = document.getElementById('card-display');
 		const items = this.drawnCards.slice(-12).map(c=>{
 			const color = (c.s==='\u2665'||c.s==='\u2666')? '#e74c3c':'#2c3e50';
 			return `<div class="playing-card drawn" style="color:${color}">${c.r}<br>${c.s}</div>`;
 		}).join('');
 		display.innerHTML = items;

 		document.getElementById('cards-drawn').textContent = this.drawnCards.length;
 		document.getElementById('unique-cards').textContent = new Set(this.drawnCards.map(x=>x.id)).size;
 		const counts = {};
 		this.drawnCards.forEach(x=>counts[x.s]=(counts[x.s]||0)+1);
 		const most = Object.keys(counts).reduce((a,b)=>counts[a]>counts[b]?a:b,'-');
 		document.getElementById('most-frequent-suit').textContent = most || '-';
 	}

 	_makeDiscretePlot(){
 		const suits=['\u2660','\u2665','\u2666','\u2663'];
 		const theo = {x:suits,y:[0.25,0.25,0.25,0.25],type:'bar',name:'Theoretical',marker:{color:'#6ab7ff'}};
 		const obs = {x:suits,y:[0,0,0,0],type:'bar',name:'Observed',marker:{color:'#ff7b7b'}};
 		Plotly.newPlot('discrete-chart',[theo,obs],{title:'Suits: theoretical vs observed',barmode:'group'});
 	}

 	_updateDiscretePlot(force=false){
 		if (this.drawnCards.length===0 && !force) return;
 		const suits=['\u2660','\u2665','\u2666','\u2663'];
 		const freq=suits.map(s=>this.drawnCards.filter(c=>c.s===s).length);
 		const total = this.drawnCards.length||1;
 		const probs = freq.map(f=>f/total);
 		Plotly.restyle('discrete-chart',{y:[[0.25,0.25,0.25,0.25],probs]});
 	}

 	// ---------- Continuous (weights) ----------
 	setMinW(v){
 		this.minW = parseFloat(v);
 		document.getElementById('min-weight-value').textContent = this.minW.toFixed(1);
 		if (this.minW>=this.maxW){ this.maxW = this.minW+1; document.getElementById('max-weight-slider').value=this.maxW; document.getElementById('max-weight-value').textContent=this.maxW.toFixed(1);} 
 		this._updateContinuousPlot();
 	}

 	setMaxW(v){
 		this.maxW = parseFloat(v);
 		document.getElementById('max-weight-value').textContent = this.maxW.toFixed(1);
 		if (this.maxW<=this.minW){ this.minW = this.maxW-1; document.getElementById('min-weight-slider').value=this.minW; document.getElementById('min-weight-value').textContent=this.minW.toFixed(1);} 
 		this._updateContinuousPlot();
 	}

 	genWeightSamples(n){
 		this.weightSamples = Array.from({length:n},()=>this.minW+Math.random()*(this.maxW-this.minW));
 		document.getElementById('weight-samples').textContent = n;
 		const mean = (this.weightSamples.reduce((a,b)=>a+b,0)/n).toFixed(2);
 		document.getElementById('sample-mean').textContent = mean+' kg';
 		this._updateContinuousPlot();
 	}

 	calcRangeProb(){
 		const a=3, b=4;
 		if (a>=this.minW && b<=this.maxW){
 			const p = (b-a)/(this.maxW-this.minW);
 			document.getElementById('probability-range').textContent = (p*100).toFixed(1)+'%';
 			this._flashRange(a,b);
 		}else{
 			document.getElementById('probability-range').textContent = 'N/A';
 			this._toast('Range [3,4] outside bounds');
 		}
 	}

 	_showPercentiles(){
 		const p25=this.minW+0.25*(this.maxW-this.minW);
 		const p50=this.minW+0.5*(this.maxW-this.minW);
 		const p75=this.minW+0.75*(this.maxW-this.minW);
 		Plotly.relayout('continuous-chart',{shapes:[{type:'line',x0:p25,x1:p25,y0:0,y1:1/(this.maxW-this.minW),line:{dash:'dash'}},{type:'line',x0:p50,x1:p50,y0:0,y1:1/(this.maxW-this.minW),line:{dash:'dash'}},{type:'line',x0:p75,x1:p75,y0:0,y1:1/(this.maxW-this.minW),line:{dash:'dash'}}]});
 		setTimeout(()=>Plotly.relayout('continuous-chart',{shapes:[]}),4000);
 	}

 	_resetWeights(){
 		this.minW=2;this.maxW=5;this.weightSamples=[];
 		document.getElementById('min-weight-slider').value=this.minW;document.getElementById('max-weight-slider').value=this.maxW;document.getElementById('min-weight-value').textContent='2.0';document.getElementById('max-weight-value').textContent='5.0';document.getElementById('probability-range').textContent='-';document.getElementById('weight-samples').textContent='0';document.getElementById('sample-mean').textContent='-';this._updateContinuousPlot(true);
 	}

 	_makeContinuousPlot(){
 		const x=[]; const y=[]; const a=this.minW; const b=this.maxW; const dens = 1/(b-a);
 		for (let xx=a-1;xx<=b+1;xx+=0.02){ x.push(xx); y.push((xx>=a && xx<=b)?dens:0); }
 		const theo={x,y,type:'scatter',mode:'lines',fill:'tozeroy',fillcolor:'rgba(39,174,96,0.3)',line:{color:'#27ae60'}};
 		const hist={x:[],type:'histogram',histnorm:'probability density',opacity:0.7,marker:{color:'#ff7b7b'}};
 		Plotly.newPlot('continuous-chart',[theo,hist],{title:'Continuous Uniform PDF'});
 	}

 	_updateContinuousPlot(force=false){
 		const a=this.minW,b=this.maxW; const dens=1/(b-a);
 		const x=[]; const y=[]; for (let xx=a-1;xx<=b+1;xx+=0.02){ x.push(xx); y.push((xx>=a && xx<=b)?dens:0);} 
 		Plotly.restyle('continuous-chart',{x:[x,this.weightSamples],y:[y,[]]});
 	}

 	_flashRange(a,b){
 		const dens = 1/(this.maxW-this.minW);
 		const fill={x:[a,a,b,b,a],y:[0,dens,dens,0,0],fill:'toself',fillcolor:'rgba(255,193,7,0.5)',type:'scatter',mode:'none'};
 		Plotly.addTraces('continuous-chart',fill);
 		setTimeout(()=>Plotly.deleteTraces('continuous-chart',-1),2500);
 	}

 	// ---------- Roulette ----------
 	spin(){
 		this._spinAnimate();
 		setTimeout(()=>{
 			const r = Math.floor(Math.random()*38);
 			this.roulette.push(r);
 			document.getElementById('last-number').textContent = r;
 			document.getElementById('total-spins').textContent = this.roulette.length;
 			this._updateRoulettePlot();
 		},1400);
 	}

 	spinMany(n){ for (let i=0;i<n;i++){ this.roulette.push(Math.floor(Math.random()*38)); } this._updateRoulettePlot(); document.getElementById('total-spins').textContent=this.roulette.length; }

 	resetRoulette(){ this.roulette=[]; this._makeRoulettePlot(); document.getElementById('total-spins').textContent='0'; document.getElementById('last-number').textContent='-'; document.getElementById('most-frequent-number').textContent='-'; document.getElementById('average-number').textContent='-'; }

 	_spinAnimate(){ const el=document.getElementById('roulette'); el.classList.add('spinning'); setTimeout(()=>el.classList.remove('spinning'),1300); }

 	_makeRoulettePlot(){
 		const nums = Array.from({length:38},(_,i)=>i);
 		Plotly.newPlot('roulette-chart',[{x:nums,y:Array(38).fill(1/38),type:'bar',name:'theo'},{x:nums,y:Array(38).fill(0),type:'bar',name:'obs'}],{title:'Roulette (uniform 0-37)'});
 	}

 	_updateRoulettePlot(){
 		if (this.roulette.length===0) return;
 		const freq = Array(38).fill(0); this.roulette.forEach(n=>freq[n]++);
 		const probs = freq.map(f=>f/this.roulette.length);
 		Plotly.restyle('roulette-chart',{y:[Array(38).fill(1/38),probs]});
 		const maxIdx = probs.reduce((iMax,x,i,arr)=> x>arr[iMax]?i:iMax,0);
 		document.getElementById('most-frequent-number').textContent = this.roulette.length?maxIdx:'-';
 		document.getElementById('average-number').textContent = this.roulette.length? (this.roulette.reduce((a,b)=>a+b,0)/this.roulette.length).toFixed(1):'-';
 	}

 	// ---------- Comparison ----------
 	_makeComparisonPlot(){
 		const x=[]; const u=[]; const n=[]; for (let v=-4; v<=4; v+=0.1){ x.push(v); u.push((v>=-2 && v<=2)?0.25:0); n.push((1/Math.sqrt(2*Math.PI))*Math.exp(-0.5*v*v)); }
 		Plotly.newPlot('comparison-chart',[{x,y:u,type:'scatter',mode:'lines',fill:'tozeroy',fillcolor:'rgba(52,152,219,0.25)',line:{color:'#3498db'}},{x,y:n,type:'scatter',mode:'lines',line:{color:'#e74c3c'}}],{title:'Uniform vs Normal'});
 	}

 	_toast(msg){ const el=document.createElement('div'); el.textContent=msg; el.style.cssText='position:fixed;top:18px;right:18px;padding:10px 16px;background:#6ab7ff;color:#052a4f;border-radius:8px;box-shadow:0 8px 18px rgba(0,0,0,0.08);z-index:2000;'; document.body.appendChild(el); setTimeout(()=>el.remove(),2600); }
}

// --- Bind global handlers used by HTML ---
let demo;
function drawSingleCard(){ demo.drawCard(); }
function drawMultipleCards(n){ demo.drawMany(n); }
function simulateThousandDraws(){ demo.resetCards(); demo.drawMany(1000); }
function resetCardExperiment(){ demo.resetCards(); }

function updateMinWeight(){ demo.setMinW(document.getElementById('min-weight-slider').value); }
function updateMaxWeight(){ demo.setMaxW(document.getElementById('max-weight-slider').value); }
function generateWeightSamples(n){ demo.genWeightSamples(n); }
function calculateWeightProbability(){ demo.calcRangeProb(); }
function showPercentiles(){ demo._showPercentiles(); }
function resetWeightExperiment(){ demo._resetWeights(); }

function spinRoulette(){ demo.spin(); }
function spin100Times(){ demo.spinMany(100); }
function resetRoulette(){ demo.resetRoulette(); }

// Tab navigation function
function showTab(tabName) {
	// Hide all tab panels
	const panels = document.querySelectorAll('.tab-panel');
	panels.forEach(panel => panel.classList.remove('active'));
	
	// Remove active class from all tab buttons
	const buttons = document.querySelectorAll('.tab-btn');
	buttons.forEach(btn => btn.classList.remove('active'));
	
	// Show selected tab panel
	document.getElementById(tabName + '-tab').classList.add('active');
	
	// Add active class to clicked button
	event.target.classList.add('active');
}

document.addEventListener('DOMContentLoaded', ()=>{
	demo = new UniformDistributionDemo();
	document.title = 'Uniform Demo — SPACE: draw card, ENTER: spin';
	document.addEventListener('keydown', e=>{ if (e.code==='Space'){ e.preventDefault(); drawSingleCard(); } else if (e.code==='Enter'){ e.preventDefault(); spinRoulette(); } });
});