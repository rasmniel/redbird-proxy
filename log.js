const argv = require('./argv');

const log = argv('log');

// Replicate bunyan logging levels.
const LEVEL = {
    TRACE: 10,
    DEBUG: 20,
    INFO: 30,
    WARN: 40,
    ERROR: 50,
    FATAL: 60,
};

// Default level when enabled is info.
const options = {level: LEVEL.INFO};
let enabled = true;

const disable = (reason) => {
    if (reason) console.warn(reason);
    enabled = false;
};

// If a value was passed to the argument it will be a string.
if (typeof log === 'string') {

    if (!isNaN(+log)) {
        // Numeric argument
        const n = +log;
        if (n < 10 || n > 60)
            disable('@ Numeric log level must be between 10 and 60');
        else options.level = n;

    } else {
        // String argument
        const l = log.toLowerCase();
        const levels = Object.keys(LEVEL).map((k) => k.toLowerCase());
        if (!levels.includes(l))
            disable(`@ Logging level "${log}" not supported`);
        else options.level = log;
    }

} else if (!log)
    // No value or missing argument.
    disable();

// Export false to disable bunyan.
module.exports = enabled ? options : false;