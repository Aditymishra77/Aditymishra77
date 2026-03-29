const fs = require('fs');
const path = require('path');
const { performance } = require('perf_hooks');

const ITERATIONS = 10000;
const testFilePath = path.join(__dirname, 'benchmark_test.pdf');

// Setup
fs.writeFileSync(testFilePath, 'dummy content for benchmark');

async function measureEventLoopLag(workFunction) {
    return new Promise((resolve) => {
        let maxLag = 0;
        let running = true;

        // Timer to measure event loop lag
        let lastTick = performance.now();
        const interval = setInterval(() => {
            const now = performance.now();
            const lag = now - lastTick - 5; // Expected 5ms
            if (lag > maxLag) maxLag = lag;
            lastTick = now;
        }, 5);

        // Run the actual work
        workFunction().then((time) => {
            running = false;
            clearInterval(interval);
            resolve({ time, maxLag });
        });
    });
}

async function runSyncBenchmark() {
    const start = performance.now();
    let size = 0;
    for (let i = 0; i < ITERATIONS; i++) {
        if (fs.existsSync(testFilePath)) {
            const stats = fs.statSync(testFilePath);
            if (stats.size > 0) {
                size = stats.size;
            }
        }
    }
    const end = performance.now();
    return end - start;
}

async function runAsyncBenchmark() {
    const start = performance.now();
    let size = 0;
    for (let i = 0; i < ITERATIONS; i++) {
        try {
            const stats = await fs.promises.stat(testFilePath);
            if (stats.size > 0) {
                size = stats.size;
            }
        } catch (error) {
            // file doesn't exist
        }
    }
    const end = performance.now();
    return end - start;
}

async function run() {
    console.log(`Running benchmark with ${ITERATIONS} iterations to measure event loop blocking...`);

    // Warmup
    await runSyncBenchmark();
    await runAsyncBenchmark();

    // Actual run
    const syncResult = await measureEventLoopLag(runSyncBenchmark);
    console.log(`\nSync method (existsSync + statSync):`);
    console.log(`  Execution time: ${syncResult.time.toFixed(2)} ms`);
    console.log(`  Max event loop lag: ${syncResult.maxLag.toFixed(2)} ms (Blocks the entire node process)`);

    const asyncResult = await measureEventLoopLag(runAsyncBenchmark);
    console.log(`\nAsync method (promises.stat):`);
    console.log(`  Execution time: ${asyncResult.time.toFixed(2)} ms`);
    console.log(`  Max event loop lag: ${asyncResult.maxLag.toFixed(2)} ms (Allows other operations to run)`);

    // Cleanup
    fs.unlinkSync(testFilePath);
}

run().catch(console.error);
