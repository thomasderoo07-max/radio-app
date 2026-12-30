'use strict';
// Rekent de vingerafdruk uit in een aparte thread: loopt er iets vast, dan blijft de app gewoon draaien.
const { parentPort, workerData } = require('worker_threads');
const { recognizeBytes } = require('./vendor/shazamio-core/shazamio-core.js');
const [sig] = recognizeBytes(new Uint8Array(workerData), 0, 10);
parentPort.postMessage(sig ? { uri: sig.uri, samplems: sig.samplems } : null);
