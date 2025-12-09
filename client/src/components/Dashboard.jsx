import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import { AlertCircle, FileAudio, CheckCircle2, FolderOpen, Loader2 } from 'lucide-react';

const socket = io('http://localhost:3000');

export default function Dashboard() {
    const [inputDir, setInputDir] = useState('C:/TURUTA/input_audios');
    const [outputDir, setOutputDir] = useState('C:/TURUTA/output_audios');
    const [status, setStatus] = useState(null);
    const [logs, setLogs] = useState([]);
    const [processing, setProcessing] = useState(false);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        socket.on('connect', () => {
            console.log('Connected to websocket');
        });

        socket.on('log', (msg) => {
            setLogs(prev => [...prev.slice(-19), msg]);
        });

        socket.on('job_status', (data) => {
            setStatus(data.status);
            setProgress(data.progress);
        });

        socket.on('job_complete', (data) => {
            setStatus('Processing Completed!');
            setProcessing(false);
            setProgress(100);
            setLogs(prev => [...prev, `Done. Errors: ${data.errors.length}`]);
        });

        socket.on('error', (data) => {
            setLogs(prev => [...prev, `ERROR: ${data.message}`]);
        });

        return () => {
            socket.off('connect');
            socket.off('log');
            socket.off('job_status');
            socket.off('job_complete');
            socket.off('error');
        };
    }, []);

    const startProcessing = async () => {
        try {
            setProcessing(true);
            setLogs(['Starting job...']);
            setProgress(0);
            await axios.post('http://localhost:3000/api/process', {
                inputDir,
                outputDir
            });
        } catch (err) {
            console.error(err);
            setLogs(prev => [...prev, `Failed to start: ${err.response?.data?.error || err.message}`]);
            setProcessing(false);
        }
    };

    return (
        <div className="grid gap-6">
            <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
                <h2 className="text-2xl font-semibold leading-none tracking-tight mb-4">Configuration</h2>
                <div className="grid gap-4">
                    <div className="grid gap-2">
                        <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Input Folder</label>
                        <div className="flex gap-2">
                            <input
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={inputDir}
                                onChange={(e) => setInputDir(e.target.value)}
                            />
                        </div>
                        <p className="text-xs text-muted-foreground">Absolute path to folder containing .mp3/.wav files</p>
                    </div>

                    <div className="grid gap-2">
                        <label className="text-sm font-medium leading-none">Output Folder</label>
                        <input
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                            value={outputDir}
                            onChange={(e) => setOutputDir(e.target.value)}
                        />
                    </div>

                    <button
                        onClick={startProcessing}
                        disabled={processing}
                        className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 w-full sm:w-auto"
                    >
                        {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {processing ? 'Processing...' : 'Start Unification'}
                    </button>
                </div>
            </div>

            <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
                <h2 className="text-2xl font-semibold leading-none tracking-tight mb-4">Status</h2>
                {status && (
                    <div className="mb-4">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium">{status}</span>
                            <span className="text-sm text-muted-foreground">{Math.round(progress)}%</span>
                        </div>
                        <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                            <div className="h-full bg-primary transition-all duration-500" style={{ width: `${progress}%` }}></div>
                        </div>
                    </div>
                )}

                <div className="bg-muted p-4 rounded-md h-64 overflow-y-auto font-mono text-xs">
                    {logs.length === 0 && <span className="text-muted-foreground">Waiting for logs...</span>}
                    {logs.map((log, i) => (
                        <div key={i} className="mb-1">{log}</div>
                    ))}
                </div>
            </div>
        </div>
    );
}
