const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs');
const path = require('path');

// Helper to get duration of audio file
const getDuration = (filePath) => {
    return new Promise((resolve, reject) => {
        ffmpeg.ffprobe(filePath, (err, metadata) => {
            if (err) return reject(err);
            resolve(metadata.format.duration);
        });
    });
};

// Scan directory recursively for audio files
const scanDirectory = (dir, fileList = []) => {
    const files = fs.readdirSync(dir);
    files.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        if (stat.isDirectory()) {
            scanDirectory(filePath, fileList);
        } else {
            const ext = path.extname(file).toLowerCase();
            if (['.mp3', '.wav'].includes(ext)) {
                fileList.push(filePath);
            }
        }
    });
    return fileList;
};

// Process a batch of files
const processBatch = async (files, outputDir, batchIndex, socket) => {
    const outputPath = path.join(outputDir, `unified_part_${batchIndex}.mp3`);

    return new Promise((resolve, reject) => {
        const command = ffmpeg();

        files.forEach(file => {
            command.input(file);
        });

        command
            .on('start', (cmdLine) => {
                socket.emit('log', `Started processing batch ${batchIndex}`);
                console.log('Spawned Ffmpeg with command: ' + cmdLine);
            })
            .on('progress', (progress) => {
                // Approximate progress for concatenation is hard without total duration pre-calc
                // We can just emit that specific batch is working
                socket.emit('progress', { batch: batchIndex, percent: progress.percent });
            })
            .on('error', (err) => {
                console.error('Error:', err);
                socket.emit('error', { batch: batchIndex, message: err.message });
                reject(err);
            })
            .on('end', () => {
                socket.emit('log', `Finished processing batch ${batchIndex}`);
                resolve(outputPath);
            })
            .mergeToFile(outputPath, outputDir);
    });
};

module.exports = {
    scanDirectory,
    processBatch,
    getDuration
};
