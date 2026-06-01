const http = require("http");
const fs = require("fs");
const path = require("path");
const url = require("url");

const rootDir = __dirname;
const publicDir = path.join(rootDir, "public");
const dataDir = path.join(rootDir, "data");
const leadsFile = path.join(dataDir, "leads.ndjson");

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
};

function ensureDataDir() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(payload));
}

function getContentType(filePath) {
  return mimeTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream";
}

function safeReadFile(filePath) {
  return new Promise((resolve, reject) => {
    fs.readFile(filePath, (err, data) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(data);
    });
  });
}

async function serveStatic(req, res, pathname) {
  let route = pathname;
  if (route === "/") {
    route = "/index.html";
  } else if (route === "/about") {
    route = "/about.html";
  } else if (route === "/contact") {
    route = "/contact.html";
  } else if (route === "/careers") {
    route = "/careers.html";
  } else if (route === "/bc-clean-homes-rebate") {
    route = "/bc-clean-homes-rebate.html";
  } else if (route === "/thank-you") {
    route = "/thank-you.html";
  }

  const requested = path.normalize(route).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(publicDir, requested);

  if (!filePath.startsWith(publicDir)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    const data = await safeReadFile(filePath);
    res.writeHead(200, {
      "Content-Type": getContentType(filePath),
      "Cache-Control": "no-cache",
    });
    res.end(data);
  } catch (error) {
    if (error.code === "ENOENT") {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }

    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Server error");
  }
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        reject(new Error("Payload too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function normalizeText(value) {
  if (typeof value !== "string") {
    return "";
  }
  return value.trim();
}

async function handleLeadSubmission(req, res) {
  let body;
  try {
    body = await parseBody(req);
  } catch (error) {
    sendJson(res, 400, { ok: false, message: "Invalid JSON payload." });
    return;
  }

  const lead = {
    id: `lead_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    name: normalizeText(body.name),
    email: normalizeText(body.email),
    phone: normalizeText(body.phone),
    city: normalizeText(body.city),
    postalCode: normalizeText(body.postalCode),
    serviceInterest: normalizeText(body.serviceInterest),
    propertyType: normalizeText(body.propertyType),
    heatingSystem: normalizeText(body.heatingSystem),
    projectTimeline: normalizeText(body.projectTimeline),
    notes: normalizeText(body.notes),
    consent: Boolean(body.consent),
    page: normalizeText(body.page),
    userAgent: normalizeText(req.headers["user-agent"]),
  };

  if (!lead.name || !lead.email || !lead.phone || !lead.city || !lead.consent) {
    sendJson(res, 400, {
      ok: false,
      message: "Name, email, phone, city, and consent are required.",
    });
    return;
  }

  ensureDataDir();
  fs.appendFile(leadsFile, `${JSON.stringify(lead)}\n`, (error) => {
    if (error) {
      sendJson(res, 500, { ok: false, message: "Could not save the lead." });
      return;
    }

    sendJson(res, 201, { ok: true, message: "Lead captured successfully." });
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname || "/";

  if (req.method === "POST" && pathname === "/api/leads") {
    await handleLeadSubmission(req, res);
    return;
  }

  if (req.method === "GET" || req.method === "HEAD") {
    await serveStatic(req, res, pathname);
    return;
  }

  res.writeHead(405, {
    "Content-Type": "text/plain; charset=utf-8",
    Allow: "GET, HEAD, POST",
  });
  res.end("Method not allowed");
});

const port = process.env.PORT || 3000;
server.listen(port, () => {
  console.log(`Pronexus Construction site running on http://localhost:${port}`);
});
