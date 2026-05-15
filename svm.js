/**
 * A simple implementation of Linear Support Vector Machine using Gradient Descent (Pegasos-like)
 */
class LinearSVM {
    constructor(learningRate = 0.1, lambda = 0.01, iterations = 20000) {
        this.lr = learningRate;
        this.lambda = lambda; // Regularization parameter (critical for maximizing margin)
        this.epochs = iterations;
        this.w = [0, 0]; // Weights for 2D data
        this.b = 0;      // Bias
        this.isTrained = false;
        this.supportVectors = [];
        this.history = []; // Keep track of w and b for animation
    }

    // data: array of [x, y], labels: array of 1 or -1
    train(data, labels, recordHistory = false) {
        if (data.length === 0 || labels.length === 0) return;
        
        // Reset weights if not continuing
        this.w = [0, 0]; // Start exactly at 0 to avoid bias in angle
        this.b = 0;
        this.history = [];

        const n = data.length;

        // Mathematical Trick: Center the data.
        // Gradient Descent struggles to find the bias (b) when data is far from the origin.
        // By centering the data, optimal b becomes very close to 0, ensuring perfect convergence.
        let cx = 0, cy = 0;
        for (let i = 0; i < n; i++) {
            cx += data[i][0];
            cy += data[i][1];
        }
        cx /= n;
        cy /= n;

        let centeredData = data.map(d => [d[0] - cx, d[1] - cy]);

        for (let epoch = 1; epoch <= this.epochs; epoch++) {
            // Batch Gradient Descent for perfect stability
            let eta = this.lr; 
            
            let gradW0 = 0;
            let gradW1 = 0;
            let gradB = 0;

            for (let i = 0; i < n; i++) {
                const x = centeredData[i];
                const y = labels[i];
                
                // Margin calculation in centered space
                const margin = y * (this.w[0] * x[0] + this.w[1] * x[1] + this.b);

                // Hinge loss condition
                if (margin < 1) {
                    gradW0 += -y * x[0];
                    gradW1 += -y * x[1];
                    gradB += -y;
                }
            }

            // Average gradients over all data points
            gradW0 /= n;
            gradW1 /= n;
            gradB /= n;

            // Add regularization to weights
            gradW0 += this.lambda * this.w[0];
            gradW1 += this.lambda * this.w[1];

            // Update weights and bias
            this.w[0] -= eta * gradW0;
            this.w[1] -= eta * gradW1;
            this.b -= eta * gradB;

            // Record history every N epochs for animation
            if (recordHistory && epoch % 10 === 0) {
                // Adjust b back to original coordinate space before saving
                let trueB = this.b - this.w[0]*cx - this.w[1]*cy;
                this.history.push({
                    w: [...this.w],
                    b: trueB
                });
            }
        }

        // Adjust final bias back to the original uncentered coordinate space
        // w.x_centered + b_centered = w.(x - cx) + b_centered = w.x + (b_centered - w.cx)
        this.b = this.b - this.w[0]*cx - this.w[1]*cy;

        this.isTrained = true;

        // Find Support Vectors using the original data and adjusted bias
        this.supportVectors = [];
        const threshold = 1.05; // Tighter visual threshold for SVs
        for (let i = 0; i < n; i++) {
            const x = data[i];
            const y = labels[i];
            const margin = y * (this.w[0] * x[0] + this.w[1] * x[1] + this.b);
            
            // Support vectors lie on or inside the margin (margin <= 1)
            // But for visualization, we highlight points close to 1
            if (margin > 0 && margin <= threshold) {
                this.supportVectors.push({ index: i, point: x, label: y, margin: margin });
            }
        }
    }

    // Get y value for a given x on the hyperplane
    // w0*x + w1*y + b = offset
    // y = (offset - b - w0*x) / w1
    getY(x, offset = 0) {
        if (Math.abs(this.w[1]) < 1e-5) return 0; // Prevent div by zero
        return (offset - this.b - this.w[0] * x) / this.w[1];
    }
}
