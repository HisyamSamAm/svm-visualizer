let points = [];
let svm;
let canvasWidth, canvasHeight;
let phase = 0; // 0: Plotting, 1: Animating Margin, 2: Interactive
let animationFrame = 0;
let animatedHyperplane = { w0: 0, w1: 0, b: 0 };
let introRandomLines = [];

// Colors
let colorBlue, colorOrange, colorBlueGlow, colorOrangeGlow;

// DOM Elements
let currentPhaseEl, statBlueEl, statOrangeEl, statSvEl, narrativeEl;
let selectedTool = 1; // 1 for Blue, -1 for Orange

function setup() {
    let canvas = createCanvas(windowWidth, windowHeight);
    canvas.parent('canvas-container');
    
    // Init SVM
    svm = new LinearSVM(0.1, 0.01, 20000); // Massive epochs to guarantee convergence for uncentered points
    
    // Setup Colors
    colorBlue = color(0, 210, 255);
    colorBlueGlow = color(0, 210, 255, 100);
    colorOrange = color(255, 59, 0);
    colorOrangeGlow = color(255, 59, 0, 100);

    // DOM Elements
    currentPhaseEl = document.getElementById('current-phase');
    statBlueEl = document.getElementById('stat-blue');
    statOrangeEl = document.getElementById('stat-orange');
    statSvEl = document.getElementById('stat-sv');
    narrativeEl = document.getElementById('narrative-text');

    // Event Listeners for Controls
    document.querySelectorAll('input[name="tool"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            selectedTool = parseInt(e.target.value);
        });
    });

    document.getElementById('btn-train').addEventListener('click', () => {
        let bCount = points.filter(p => p.label === 1).length;
        let oCount = points.filter(p => p.label === -1).length;
        if (bCount > 0 && oCount > 0) {
            document.getElementById('btn-train').style.display = 'none';
            trainModelAnimated();
        }
    });

    document.getElementById('btn-replay').addEventListener('click', startAnimationSeq);
    document.getElementById('btn-clear').addEventListener('click', () => {
        points = [];
        svm.isTrained = false;
        svm.supportVectors = [];
        updateStats();
        phase = 2;
        updateNarrative("Kanvas dibersihkan. Silakan klik untuk menambahkan titik baru.");
        currentPhaseEl.innerText = "Interactive";
        document.getElementById('status-loader').style.display = 'none';
        document.getElementById('btn-train').style.display = 'none';
    });

    // Handle Window Resize
    window.addEventListener('resize', () => {
        resizeCanvas(windowWidth, windowHeight);
    });

    startAnimationSeq();
}

function startAnimationSeq() {
    points = [];
    svm.isTrained = false;
    phase = 0;
    introRandomLines = [];
    currentPhaseEl.innerText = "Plotting Data...";
    updateNarrative("Tahap 1: Menyebarkan data latih ke dalam bidang koordinat 2D.");
    
    // Generate initial synthetic data
    let numPoints = 30;
    
    for (let i = 0; i < numPoints; i++) {
        let label = (i < numPoints / 2) ? 1 : -1;
        let x, y;
        
        if (label === 1) {
            // Blue points top-left-ish
            x = width/2 - 100 - random(50, 300);
            y = height/2 - random(50, 300);
        } else {
            // Orange points bottom-right-ish
            x = width/2 + 100 + random(50, 300);
            y = height/2 + random(50, 300);
        }

        let pt = {
            x: x, y: y,
            displayX: x + random(-50, 50), // Start with slight offset
            displayY: y + random(-50, 50),
            label: label,
            alpha: 0,
            size: 0,
            isSV: false
        };
        points.push(pt);
        
        // GSAP Animation to pop points in
        gsap.to(pt, {
            alpha: 255,
            size: 12,
            displayX: x,
            displayY: y,
            duration: 1,
            delay: i * 0.05,
            ease: "back.out(1.7)"
        });
    }

    // Schedule next phase
    setTimeout(() => {
        trainModelAnimated();
    }, (numPoints * 0.05 * 1000) + 1500);
    
    updateStats();
}

function trainModelAnimated() {
    phase = 1;
    currentPhaseEl.innerText = "Finding Hyperplane";
    document.getElementById('status-loader').style.display = 'block'; // Show loader
    updateNarrative("Tahap 2: Menganalisa letak data dan melatih model SVM secara interaktif...");
    
    // Prepare SVM training data
    let data = points.map(p => [(p.x - width/2)/100, (p.y - height/2)/100]); // Normalize
    let labels = points.map(p => p.label);
    
    // Train SVM and record history for animation
    svm.train(data, labels, true);
    
    if (svm.history.length > 0) {
        animateHyperplaneTraining();
    } else {
        finishTraining();
    }
}

function animateHyperplaneTraining() {
    let history = svm.history;
    let tl = gsap.timeline({
        onComplete: finishTraining
    });

    // Start with random lines
    animatedHyperplane.w0 = random(-1, 1);
    animatedHyperplane.w1 = random(-1, 1);
    animatedHyperplane.b = random(-1, 1);

    // Animate through history steps
    let steps = Math.min(50, history.length); // Limit steps for smooth anim
    let stepSize = Math.floor(history.length / steps);
    
    for(let i=0; i<history.length; i+=stepSize) {
        let state = history[i];
        tl.to(animatedHyperplane, {
            w0: state.w[0],
            w1: state.w[1],
            b: state.b,
            duration: 0.1,
            ease: "linear"
        });
    }
    
    // Ensure final state is exact
    tl.to(animatedHyperplane, {
        w0: svm.w[0],
        w1: svm.w[1],
        b: svm.b,
        duration: 0.5,
        ease: "power2.out"
    });
}

function finishTraining() {
    phase = 2;
    currentPhaseEl.innerText = "Interactive Mode";
    document.getElementById('status-loader').style.display = 'none'; // Hide loader
    updateNarrative("Tahap 3: Model Optimal. Margin terbentuk. Klik kanvas untuk menambah data baru!");
    
    // Highlight Support Vectors
    points.forEach(p => p.isSV = false);
    svm.supportVectors.forEach(sv => {
        if(points[sv.index]) {
            points[sv.index].isSV = true;
            gsap.to(points[sv.index], {
                size: 20,
                duration: 0.5,
                yoyo: true,
                repeat: 3
            });
        }
    });
    
    updateStats();
}

function draw() {
    background(11, 13, 23, 200); // Trail effect
    
    // Draw Grid
    drawGrid();

    // Draw Hyperplane & Margins if in phase 1 or 2
    if (phase === 1 && svm.history.length > 0) {
        drawHyperplane(animatedHyperplane.w0, animatedHyperplane.w1, animatedHyperplane.b);
    } else if (phase === 2 && svm.isTrained) {
        drawHyperplane(svm.w[0], svm.w[1], svm.b, true);
    }

    // Draw Points
    noStroke();
    for (let pt of points) {
        let baseColor = pt.label === 1 ? colorBlue : colorOrange;
        let glowColor = pt.label === 1 ? colorBlueGlow : colorOrangeGlow;

        // Glow
        fill(red(glowColor), green(glowColor), blue(glowColor), pt.alpha * 0.5);
        circle(pt.displayX, pt.displayY, pt.size * 2.5);

        // SV Highlight
        if (pt.isSV && phase === 2) {
            stroke(0, 255, 136, 150); // SV Neon Green
            strokeWeight(3);
            noFill();
            circle(pt.displayX, pt.displayY, pt.size * 2 + sin(frameCount * 0.1) * 5);
            noStroke();
        }

        // Core
        fill(red(baseColor), green(baseColor), blue(baseColor), pt.alpha);
        circle(pt.displayX, pt.displayY, pt.size);
    }
}

function drawGrid() {
    stroke(255, 255, 255, 10);
    strokeWeight(1);
    let spacing = 50;
    for (let x = 0; x < width; x += spacing) {
        line(x, 0, x, height);
    }
    for (let y = 0; y < height; y += spacing) {
        line(0, y, width, y);
    }
}

function drawHyperplane(w0, w1, b, showMargins = false) {
    let normSq = w0*w0 + w1*w1;
    if (normSq < 1e-10) return; // Don't draw if weights are zero

    let drawLineWithOffset = (offset) => {
        // Find closest point on line to origin in model coords
        // w0*x + w1*y = offset - b
        let factor = (offset - b) / normSq;
        let px_m = w0 * factor;
        let py_m = w1 * factor;
        
        // Convert to screen coords
        let screenPx = px_m * 100 + width/2;
        let screenPy = py_m * 100 + height/2;

        // Line direction in model coords is (-w1, w0)
        let dirX = -w1 * 100;
        let dirY = w0 * 100;

        // Draw a very long line (multiply direction by 50 to cover screen)
        line(screenPx - dirX * 50, screenPy - dirY * 50, screenPx + dirX * 50, screenPy + dirY * 50);
    };

    // Draw Main Line
    stroke(255, 255, 255, phase === 1 ? 150 : 255);
    strokeWeight(2);
    drawLineWithOffset(0);

    if (showMargins) {
        // Draw Margins (offset = 1 and -1)
        stroke(255, 255, 255, 80);
        strokeWeight(1);
        drawingContext.setLineDash([5, 5]);
        
        drawLineWithOffset(1);
        drawLineWithOffset(-1);

        drawingContext.setLineDash([]);
    }
}

function mousePressed() {
    // Only allow adding points in interactive phase, and ignore if clicking UI panel
    if (phase !== 2) return;
    
    // Basic check to see if clicking on the panel (right side usually)
    let panel = document.querySelector('.panel');
    let rect = panel.getBoundingClientRect();
    if (mouseX > rect.left && mouseX < rect.right && mouseY > rect.top && mouseY < rect.bottom) {
        return; 
    }

    // Add point
    let pt = {
        x: mouseX, y: mouseY,
        displayX: mouseX, displayY: mouseY,
        label: selectedTool,
        alpha: 255,
        size: 0,
        isSV: false
    };
    
    points.push(pt);
    
    // Animate point
    gsap.to(pt, {
        size: 12,
        duration: 0.5,
        ease: "back.out(2)"
    });

    svm.isTrained = false; // Hide hyperplane when new points are added
    svm.supportVectors = [];
    points.forEach(p => p.isSV = false);

    updateStats();
    
    let bCount = points.filter(p => p.label === 1).length;
    let oCount = points.filter(p => p.label === -1).length;
    
    // Tampilkan tombol Analyze & Train jika ada kedua kelas
    if (bCount > 0 && oCount > 0) {
        document.getElementById('btn-train').style.display = 'block';
        updateNarrative("Data siap. Klik 'Analyze & Train' untuk mencari garis pemisah optimal.");
    }
}

// retrainModel function is removed as we now use trainModelAnimated via the button



function updateStats() {
    let bCount = points.filter(p => p.label === 1).length;
    let oCount = points.filter(p => p.label === -1).length;
    statBlueEl.innerText = bCount;
    statOrangeEl.innerText = oCount;
    statSvEl.innerText = phase === 2 ? svm.supportVectors.length : 0;
}

function updateNarrative(text) {
    narrativeEl.style.opacity = 0;
    setTimeout(() => {
        narrativeEl.innerText = text;
        narrativeEl.style.opacity = 1;
    }, 300);
}
