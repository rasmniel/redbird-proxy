require('dotenv').config();
const express = require('express');
const https = require('https');
const http = require('http');

const Certificate = require('./Certificate');
const argv = require('../../tinfoil/helpers/argv');

const port = argv('port') || 443;
const DOMAIN = argv('domain') || process.env.DOMAIN;
const cert = new Certificate(DOMAIN);

const app = express();

if (cert.exists()) {
    const httpsServer = https.createServer(cert.render(), app);
    httpsServer.listen(port, () =>
        console.log('HTTPS: Server listening on port: ' + port));
} else {
    console.warn(`SSL Certificate does not exist for domain "${DOMAIN}"`, cert.render());
    const httpServer = http.createServer(app);
    httpServer.listen(80, () =>
        console.log('HTTP: Server listening on port: ' + 80));
}
