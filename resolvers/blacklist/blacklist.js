const fs = require('fs');
const offensive = require('./offensive.json');
const path = process.env.BLACKLIST_PATH;

const blacklist = (() => {
    if (!path) {
        console.warn('Cannot initialize blacklist file without a BLACKLIST_PATH.')
        return [];
    }

    if (!fs.existsSync(path)) {
        fs.writeFileSync(path, '\n');
        return [];
    }

    const list = fs.readFileSync(path, 'utf-8');
    return list.split('\n');
})();

const getClient = (request) => {
    const remote = request.socket.remoteAddress;
    const xfwd = (request.headers['x-forwarded-for'] || '').split(',')[0];
    return (remote || xfwd || '').toLowerCase() || undefined;
};

const isBanned = (client) => blacklist.includes(client);

const isOffensive = (url) => !!offensive.find((d) => {
    url = (url || '').toLowerCase();
    if (!url) return true;
    else return url.includes(d);
});

const ban = (name) => {
    if (blacklist.includes(name)) return;
    blacklist.push(name);
    fs.appendFileSync(path, name + '\n');
    console.log(`@ Banned client "${name}"!`);
};

const hang = (request) => request.socket.end();
const kill = (request) => request.destroy();

module.exports = function (host, url, request) {
    const client = getClient(request);
    if (!client || isBanned(client)) kill(request);
    else if (isOffensive(url)) {
        ban(client);
        kill(request);
    }
}