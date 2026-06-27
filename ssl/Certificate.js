const fs = require('fs');

const CERT_ROOT = process.env.CERT_ROOT;

class Certificate {
    constructor(domain) {
        this.domain = domain;
        if (this.exists()) {
            this.key = this.read('privkey.pem');
            this.cert = this.read('cert.pem');
            this.ca = this.read('chain.pem');
        }
    }

    read(file) {
        const path = [CERT_ROOT, this.domain, file];
        return fs.readFileSync(path.join('/'), 'utf8');
    }

    render() {
        return {
            key: this.key,
            cert: this.cert,
            ca: this.ca,
        }
    }

    exists() {
        return fs.existsSync(CERT_ROOT);
    }
}

module.exports = Certificate;