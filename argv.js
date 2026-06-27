/**
 * Reads process.argv for arguments.
 * Query an argument to get its value.
 * If no value is specified for the argument,
 * return a boolean representation of the
 * argument's inclusion in the run command.
 *
 * @example for arguments: --key=value --no-value
 * argv('key') // returns "value"
 * argv('no-value') // returns true
 * argv('value') // returns false
 *
 * @param {string} query - The argument to query.
 *
 * @returns {*} The value of the queried argument or
 * true if a value was not specified, and
 * false if the queried argument was not included.
 */
module.exports = (query) => {
    let arg = false;
    process.argv.forEach((key) => {
        if (key.startsWith(`--${query}`)) {
            arg = true;
            const value = key.split('=')[1];
            if (value) arg = value;
        }
    });
    return arg;
};