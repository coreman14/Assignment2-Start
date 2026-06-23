const exclusionList = require('metro-config/src/defaults/exclusionList');
const path = require('path');

module.exports = {
  resolver: {
    blockList: exclusionList([/\.kilo\/.*$/]),
  },
  watchFolders: [
    // Ensure the bundler always resolves any symlinked dependencies to the workspace
    path.resolve(__dirname, 'node_modules'),
  ],
};
