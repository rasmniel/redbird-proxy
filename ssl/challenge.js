require('dotenv').config();
const http = require('http');
const express = require('express');
const fs = require('fs');

const app = express();
const out = process.stdout;
const ACME_CHALLENGE = './acme-challenge';
const SECOND = 1000;

let time = 30;
let validation = '';
const countdown = setInterval(() => {
    // Reset output.
    out.clearLine(-1);
    out.cursorTo(0);

    // Countdown until finding.
    if (time-- <= 0) {
        clearTimeout(countdown);
        out.write(`Failed to find file: ${ACME_CHALLENGE}`)
        process.exit(0)
    }

    // Find the acme-challenge file.
    if (fs.existsSync(ACME_CHALLENGE))
        validation = fs.readFileSync(ACME_CHALLENGE, 'utf-8').trim();
    else {
        out.write(`Starting acme-challenge handler in ${time}`);
        return;
    }

    // Read the validation from the acme-challenge file.
    clearTimeout(countdown);
    const [token] = validation.split('.');
    out.write(`Found challenge! Starting handler... ${token}\n`)

    // Set up the expected route.
    // Notice the '?' character which is included in the request.
    app.get('/.well-known/acme-challenge/' + token + '?', (req, res) => {
        // Serve the validation string as a downloadable file.
        res.setHeader('Content-Disposition', 'attachment');
        res.setHeader('Content-Type', 'plain/text');
        res.send(validation);

        // Shut down a while after the incoming validation.
        out.write('Challenge successfully served! Shutting down in 30 seconds...\n');
        setTimeout(() => process.exit(0), 30 * SECOND)
    });

    // Start http server.
    const httpServer = http.createServer(app);
    httpServer.listen(80, () => out.write('HTTP acme-challenge waiting...\n'));
}, SECOND);
