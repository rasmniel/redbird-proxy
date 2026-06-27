require('dotenv').config({path: __dirname + '/.env'});
const fs = require('fs');
const redbird = require('redbird');

const log = require('./log');
const resolvers = require('./resolvers');
const argv = require('./argv');

const {env} = process;
const ssl = argv('ssl');
const port = argv('port') || env.PORT;
const production = env.NODE_ENV === 'production';
const certificates = __dirname + (production ? '/certs' : '/dry_certs');

const hostFile = __dirname + '/.hosts';
if (!fs.existsSync(hostFile))
    throw new Error('@ Host error: Could not find .hosts file.');

const logFile = __dirname + '/.logs';
if (!fs.existsSync(logFile))
    throw new Error('@ Log error: Could not find .logs file.')

const hosts = fs.readFileSync(hostFile, 'utf-8');
const email = env.EMAIL;
const acmeChallenge = env.ACME_CHALLENGE_PORT;

if (production) {
    // Ensure production environment is configured with minimum requirements.
    if (!ssl) throw new Error('@ Production error: ' +
        'Cannot launch production environment without SSL.');

    if (!(email && email.includes('@')))
        throw new Error(`@ Production error: Invalid email "${email}"!`);

    if (!acmeChallenge) throw new Error('@ Production error:' +
        'Environment variable ACME_CHALLENGE_PORT is missing! ' +
        'Certificates cannot be created and will not be renewed.');
}

// Override default error handler declared on line 153 in redbird/lib/proxy.js
const onProxyError = (error, req, res) => {
    if (error.message !== 'socket hang up') {
        console.log('@ Custom error handler\n', error);
        fs.appendFileSync(logFile, JSON.stringify(error) + '\n');
    }

    // Keep refusing the connection, if the host does.
    if (['ECONNREFUSED'].includes(error.code))
        res.writeHead(502);
    else if (!res.headersSent)
        res.writeHead(500);

    // In some rare cases, we may reach this point with the response already having ended.
    // This crashes the proxy in any case, which must not happen.
    if (!res.headersSent)
        res.end(error.code);
};

console.log(`@ Launching ${env.NODE_ENV} environment on port ${port}`);
if (ssl) {
    if (production) console.log('@ -> SSL is available on default port 443');
    else console.log('@ -> Testing SSL on port 443...\n' +
        '@ -> This WILL FAIL if port 80 is not publicly available.');
}
console.log('------------------------------------------------------\n');

// Create a redbird proxy server.
const proxy = redbird({
    port: production ? 80 : port,
    xfwd: true,
    ssl: ssl ? {
        //http2: true,
        port: 443,
    } : null,
    letsencrypt: ssl ? {
        path: certificates,
        port: acmeChallenge,
    } : null,
    bunyan: log,
    // Resolvers are executed in reverse order.
    resolvers: resolvers.reverse(),
    // Replace faulty error handler.
    errorHandler: onProxyError,
});

const options = {
    ssl: ssl ? {letsencrypt: {email, production}} : null
};

// Programmatically set up redbird proxies using the host file.
for (let host of hosts.split('\n')) {
    host = host.trim();
    // Skip empty and commented hosts.
    if (!host || host.startsWith('#')) continue;

    // Register proxy.
    const [src, target] = host.split(/\s+/);
    if (src && target) {
        console.log(`Registering ${src} -> ${target}`);
        proxy.register(src, target, options);
    } else
        // Skip broken hosts instead of stopping.
        console.warn(`Incomplete host entry detected: ` + host);
}
