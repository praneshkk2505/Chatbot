const { exec } = require('child_process');
require('dotenv').config();

const apiKey = process.env.GOOGLE_API_KEY;
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

exec(`curl -s "${url}"`, (error, stdout, stderr) => {
    if (error) {
        console.error(`exec error: ${error}`);
        return;
    }
    try {
        const data = JSON.parse(stdout);
        if (data.models) {
            console.log("Available Models:");
            data.models.forEach(m => console.log(m.name));
        } else {
            console.log("No models found or error:", data);
        }
    } catch (e) {
        console.error("JSON Parse Error:", e);
        console.log("Raw Output:", stdout);
    }
});
