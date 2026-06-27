# Certbot SSL
Set up SSL with LetsEncrypt on system according to:
https://itnext.io/node-express-letsencrypt-generate-a-free-ssl-certificate-and-run-an-https-server-in-5-minutes-a730fbe528ca

## Deprecated
So long as there exist a replacement for this module, it can be considered deprecated.

## Setup
When setting up SSL certificate with certbot, use the following command:

`certbot certonly --manual -d <domain>`

Also note the following:

- The server MUST expose the given challenge route to HTTP (port 80).
- The router exposing the website MUST have port 80 forwarded to the host.
- The acme-challenge file MUST NOT have trailing line-breaks.

## Automatic SSL script

It is possible to automatically renew the certificate using certbot's manual auth hook.
The criteria above must still be valid, however no finicky terminal copy/paste work has to be done.
In order to perform automatic renewal, prepare for a leisurely timed sequence:

- Run `npm run ssl` to boot the ssl server. Notice the countdown as the script runs.
- Before the countdown ends, run `npm run certbot` in another terminal window or tab.

The ssl script will handle serving the acme-challenge that will be created by the auth hook.
After the challenge is successful, restart the server to complete the process.
Note that the domain is hardcoded in the command within `npm run certbot`