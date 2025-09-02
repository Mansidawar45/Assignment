 const http = require("http");
const https = require("https");

const PORT = 3000;

function fetchTimeStories(callback) {
  https.get("https://time.com", (res) => {
    let data = "";
    res.on("data", (chunk) => (data += chunk));
    res.on("end", () => {
      // extract "Latest Stories" block
      const latestBlock = data.match(/<section[^>]*latest-stories[^>]*>([\s\S]*?)<\/section>/i);
      if (!latestBlock) return callback([]);

      // find story links inside
      const regex = /<a[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/g;
      let match, results = [];

      while ((match = regex.exec(latestBlock[1])) !== null && results.length < 6) {
        results.push({
          title: match[2].replace(/<[^>]+>/g, "").trim(),
          link: "https://time.com" + match[1]
        });
      }

      callback(results);
    });
  }).on("error", (err) => {
    console.error("Error fetching:", err);
    callback([]);
  });
}

const server = http.createServer((req, res) => {
  if (req.url === "/getTimeStories") {
    fetchTimeStories((stories) => {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(stories));
    });
  } else {
    res.writeHead(404);
    res.end("Not Found");
  }
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
