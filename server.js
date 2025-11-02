const express = require('express');
const multer = require('multer');
const fs = require('fs');
const readline = require('readline');
const path = require('path');

const app = express();
const upload = multer({ dest: 'uploads/' });

app.use(express.static(path.join(__dirname, 'public')));

// simple health endpoint
app.get('/health', (req, res) => res.send('MCP Server running'));

// handle file upload + keyword search
app.post('/search', upload.single('file'), async (req, res) => {
  try {
    const keyword = (req.body.keyword || '').toString();
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    if (!keyword) return res.status(400).json({ error: 'No keyword specified' });

    const filePath = req.file.path;
    const result = [];
    const rl = readline.createInterface({
      input: fs.createReadStream(filePath),
      crlfDelay: Infinity,
    });

    let lineNum = 0;
    for await (const line of rl) {
      lineNum++;
      if (line.includes(keyword)) {
        result.push({ line: lineNum, text: line });
      }
    }

    // cleanup uploaded file
    fs.unlink(filePath, () => {});

    res.json({ keyword, matches: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`MCP server listening on http://localhost:${port}`);
});
