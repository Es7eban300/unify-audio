const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { scanDirectory, processBatch } = require('./processor');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

app.use(cors());
app.use(express.json());

const PORT = 3000;
let processingJob = {
    active: false,
    totalFiles: 0,
    processedBatches: 0,
    errors: []
};

// Start processing
app.post('/api/process', async (req, res) => {
    const { inputDir, outputDir } = req.body;

    if (!fs.existsSync(inputDir)) {
        return res.status(400).json({ error: 'Input directory does not exist' });
    }

    if (processingJob.active) {
        return res.status(400).json({ error: 'Job already in progress' });
    }

    // Ensure output dir exists
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    const allFiles = scanDirectory(inputDir);
    if (allFiles.length === 0) {
        return res.status(400).json({ error: 'No audio files found (.mp3, .wav)' });
    }

    // Notebook LM limit: 50 files max.
    // We need to divide total files into AT MOST 50 batches.
    // Strategy: 
    // 1. Calculate ideal batch size: CEIL(TotalFiles / 50).
    // 2. This ensures we never have more than 50 output files.

    const totalFiles = allFiles.length;
    // If we have fewer than 50 files, we can technically just copy them, 
    // but "Unify" implies we WANT to merge them to reduce count if logical?
    // User req says: "unificar... en un máximo de 50 archivos finales"
    // If user has 8000 files, batch size = 8000/50 = 160 files per output.

    const TARGET_OUTPUT_COUNT = 50;
    const batchSize = Math.ceil(totalFiles / TARGET_OUTPUT_COUNT);

    processingJob = {
        active: true,
        totalFiles: totalFiles,
        totalBatches: Math.ceil(totalFiles / batchSize),
        processedBatches: 0,
        errors: []
    };

    res.json({ message: 'Started processing', job: processingJob });

    // Start background processing
    // Process sequentially to avoid spawning 50 ffmpeg processes at once if CPU is weak
    // Or maybe a limited concurrency queue. Let's do sequential for safety & stability first.

    (async () => {
        try {
            let currentBatch = [];
            let batchIndex = 1;

            for (let i = 0; i < allFiles.length; i++) {
                currentBatch.push(allFiles[i]);

                if (currentBatch.length >= batchSize || i === allFiles.length - 1) {
                    io.emit('job_status', {
                        status: `Processing batch ${batchIndex}/${processingJob.totalBatches}`,
                        progress: (batchIndex / processingJob.totalBatches) * 100
                    });

                    try {
                        await processBatch(currentBatch, outputDir, batchIndex, io);
                    } catch (e) {
                        processingJob.errors.push({ batch: batchIndex, error: e.message });
                        io.emit('error_log', `Batch ${batchIndex} failed: ${e.message}`);
                    }

                    processingJob.processedBatches++;
                    batchIndex++;
                    currentBatch = [];
                }
            }

            io.emit('job_complete', { errors: processingJob.errors });
        } catch (err) {
            console.error("Global job error", err);
            io.emit('job_error', { error: err.message });
        } finally {
            processingJob.active = false;
        }
    })();
});

// Simple status endpoint
app.get('/api/status', (req, res) => {
    res.json(processingJob);
});

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
