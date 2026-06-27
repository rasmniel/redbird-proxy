# Redbird Proxy

Reverse proxy using redbird for host routing and certificate renewal.

## Deprecation

As of september 2024, this project has been deprecated in favor of the open source project Caddy.
Caddy is a no-ssl server which solves the same problem as this reverse proxy and then some.
This now repository includes the legacy service files used to run the proxy on respective systems.

### Legacy TODO

- node 10/12/13? node 14 seems to cause the ssl errors...? Test versions.
- Check ssl function errors.
    - Regenerate all certificates? Maybe not useful...
- Fixes: https://github.com/OptimalBits/redbird/issues/254
- Fixes: https://github.com/nodejs/node/issues/35824
- Test blacklist by brute force.
    - Does the proxy still log banned requests?
    - Is there data synchronicity issues for the .blacklist file between concurrent requests?
    - May consider actually responding with a message, urging the hacker to leave as there is nothing to gain here.
- Consider forking Redbird and updating from le-store-certbot to le-store-fs.
    - Note other modules that should be upgraded away from node 12.

## .hosts

The proxy uses a host file with a simple format using whitespace to separate keys and values.
Any amount of whitespace is allowed between the values.
Trailing whitespace will be trimmed and empty lines will be skipped.
Commenting is also possible using the `#` character.
Example of the format of a .hosts file:

```
127.0.0.0   localhost   
domain.com  https://domain.com
source      target
```

## Production: true

In order for generated certificates to work, they must be generated with the production flag set to true.
HOWEVER, using the production flag while sending multiple failing requests may result in being banned from letsencrypt!
Therefore, the flag should absolutely only be used when the proxy works and there is a working connection to the host.

## Deprecation issue: le-store

Old certbot store handles a deprecated data payload which is no longer included, and breaks on creating certificates.
To avoid this, disable the following invocation on line 288 in the file `node_modules/le-store-certbot/index.js`:

```
return mkdirpAsync(archiveDir).then(function () {
  return PromiseA.all([
    sfs.writeFileAsync(certArchive, pems.cert, 'ascii')
  , sfs.writeFileAsync(chainArchive, pems.chain, 'ascii')
  , sfs.writeFileAsync(fullchainArchive, [ pems.cert, pems.chain ].join('\n'), 'ascii')
  , sfs.writeFileAsync(privkeyArchive, pems.privkey, 'ascii')
//  , sfs.writeFileAsync(bundleArchive, pems.bundle, 'ascii')
  ]);
})...
```

The feature supported on this line is supposedly deprecated, and the entire process works fine without it.
At the time of writing, the issue has not yet been fixed: https://github.com/OptimalBits/redbird/issues/259

# Node 12

Currently, there are issues with the proxy for node versions after 12 (13 may work also).
The best solution to this is simply to comply to the version constraint.
The proxy project should remain fairly simple even long term, so node 12 should be passable for a long time.
It may become necessary to fork the package in order to make the required upgrades - or move on to greener pastures.

# greenlock-express

The redbird library is small and partially unmaintained.
It what it needs to do, but may not receive compatibility support in the future.
In the future it may become beneficial to change the SSL to using greenlock express.
https://www.npmjs.com/package/greenlock-express