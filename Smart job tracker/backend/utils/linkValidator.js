const https = require('https');
const http = require('http');

function checkUrl(url) {
  return new Promise((resolve) => {
    if (!url || typeof url !== 'string' || !url.startsWith('http')) {
      return resolve(false);
    }
    
    // Some youtube links or complex URLs return 400s or block HEAD requests from node
    // A simple validation: if it parses, we assume valid for now unless it explicitly 404s
    try {
      const parsedUrl = new URL(url);
      const client = parsedUrl.protocol === 'https:' ? https : http;
      
      const req = client.request({
        hostname: parsedUrl.hostname,
        path: parsedUrl.pathname + parsedUrl.search,
        method: 'HEAD',
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
      }, (res) => {
        // Anything not 404 is considered 'not completely broken' for now
        // A lot of CDNs return 403 for HEAD
        if (res.statusCode === 404) {
          resolve(false);
        } else {
          resolve(true);
        }
      });
      
      req.on('error', () => resolve(false));
      req.setTimeout(3000, () => {
        req.abort();
        resolve(true); // Timeout usually means server exists but is slow, don't flag as broken
      });
      req.end();
    } catch(e) {
      resolve(false);
    }
  });
}

exports.validateLinksForResource = async (resource) => {
  const brokenLinks = [];
  const urlsToCheck = [
    resource.docsUrl, 
    resource.youtubeCourse, 
    resource.practicePlatform, 
    resource.interviewPrep
  ].filter(Boolean);

  for (const url of urlsToCheck) {
    const isValid = await checkUrl(url);
    if (!isValid) {
      brokenLinks.push(url);
    }
  }

  resource.brokenLinks = brokenLinks;
  resource.isVerified = brokenLinks.length === 0;
  resource.lastValidated = new Date();
  await resource.save();
  
  return resource;
};
