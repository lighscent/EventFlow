const express = require('express');

// Forgejo/Gitea pushes list every changed file; large commits exceed express.json's 100kb default.
const jsonParser = express.json({ limit: '5mb' });

module.exports = { jsonParser };
