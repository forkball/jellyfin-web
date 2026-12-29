const path = require('path');
const { merge } = require('webpack-merge');

const prod = require('./webpack.prod');

// The production build plus an on-disk cache, so rebuilds only redo what changed
module.exports = merge(prod, {
    cache: {
        type: 'filesystem',
        cacheDirectory: path.resolve(__dirname, 'node_modules/.cache/webpack-custom'),
        buildDependencies: { config: [ __filename ] }
    }
});
