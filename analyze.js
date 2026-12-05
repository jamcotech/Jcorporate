const fs = require('fs');
const zlib = require('zlib');

// CRC32 calculation for PNG
function crc32(buf) {
  let crc = -1;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (-(crc & 1) & 0xEDB88320);
    }
  }
  return (crc ^ -1) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const body = Buffer.concat([t, data]);
  const c = Buffer.alloc(4);
  c.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, c]);
}

// 1. Read pristine original header-logo.png
const srcBuf = fs.readFileSync('header-logo.png');
let pos = 8;
const idatChunks = [];
let width = 0, height = 0;

while (pos < srcBuf.length) {
  const len = srcBuf.readUInt32BE(pos);
  const type = srcBuf.slice(pos + 4, pos + 8).toString('ascii');
  if (type === 'IHDR') {
    width = srcBuf.readUInt32BE(pos + 8);
    height = srcBuf.readUInt32BE(pos + 12);
  } else if (type === 'IDAT') {
    idatChunks.push(srcBuf.slice(pos + 8, pos + 8 + len));
  }
  pos += 12 + len;
}

const raw = zlib.inflateSync(Buffer.concat(idatChunks));
const bpp = 4;
const stride = width * bpp + 1;
const uncompressed = Buffer.alloc(width * height * 4);
let prevLine = Buffer.alloc(stride);

for (let y = 0; y < height; y++) {
  const lineStart = y * stride;
  const filter = raw[lineStart];
  const curLine = Buffer.alloc(stride);
  curLine[0] = filter;

  for (let i = 1; i < stride; i++) {
    const x = raw[lineStart + i];
    const a = (i > bpp) ? curLine[i - bpp] : 0;
    const b = prevLine[i];
    const c = (i > bpp) ? prevLine[i - bpp] : 0;

    let val = 0;
    if (filter === 0) {
      val = x;
    } else if (filter === 1) {
      val = (x + a) & 0xFF;
    } else if (filter === 2) {
      val = (x + b) & 0xFF;
    } else if (filter === 3) {
      val = (x + Math.floor((a + b) / 2)) & 0xFF;
    } else if (filter === 4) {
      const p = a + b - c;
      const pa = Math.abs(p - a);
      const pb = Math.abs(p - b);
      const pc = Math.abs(p - c);
      let pr;
      if (pa <= pb && pa <= pc) pr = a;
      else if (pb <= pc) pr = b;
      else pr = c;
      val = (x + pr) & 0xFF;
    }
    curLine[i] = val;
    uncompressed[y * width * 4 + (i - 1)] = val;
  }
  prevLine = curLine;
}

// Create square white background PNG (width = height = 440px)
const dstSize = 440;
const dstScanlines = Buffer.alloc(dstSize * (dstSize * 4 + 1));
const offsetX = Math.floor((dstSize - width) / 2);
const offsetY = Math.floor((dstSize - height) / 2);

for (let y = 0; y < dstSize; y++) {
  const rowStart = y * (dstSize * 4 + 1);
  dstScanlines[rowStart] = 0; // Filter: 0 (None)
  for (let x = 0; x < dstSize; x++) {
    const pixelOffset = rowStart + 1 + x * 4;
    const sx = x - offsetX;
    const sy = y - offsetY;
    if (sx >= 0 && sx < width && sy >= 0 && sy < height) {
      const sIdx = (sy * width + sx) * 4;
      const r = uncompressed[sIdx];
      const g = uncompressed[sIdx + 1];
      const b = uncompressed[sIdx + 2];
      const a = uncompressed[sIdx + 3] / 255;
      // Blend original pixel onto pure white (255, 255, 255)
      dstScanlines[pixelOffset] = Math.round(r * a + 255 * (1 - a));
      dstScanlines[pixelOffset + 1] = Math.round(g * a + 255 * (1 - a));
      dstScanlines[pixelOffset + 2] = Math.round(b * a + 255 * (1 - a));
      dstScanlines[pixelOffset + 3] = 255; // Opaque white background
    } else {
      dstScanlines[pixelOffset] = 255;     // Pure white R
      dstScanlines[pixelOffset + 1] = 255; // Pure white G
      dstScanlines[pixelOffset + 2] = 255; // Pure white B
      dstScanlines[pixelOffset + 3] = 255; // Opaque A
    }
  }
}

// Build destination PNG
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(dstSize, 0);
ihdr.writeUInt32BE(dstSize, 4);
ihdr[8] = 8;  // bit depth
ihdr[9] = 6;  // RGBA
ihdr[10] = 0; // compression
ihdr[11] = 0; // filter
ihdr[12] = 0; // interlace

const compressed = zlib.deflateSync(dstScanlines);
const pngBuffer = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
  makeChunk('IHDR', ihdr),
  makeChunk('IDAT', compressed),
  makeChunk('IEND', Buffer.alloc(0))
]);

fs.writeFileSync('favicon.png', pngBuffer);
console.log('favicon.png generated with 100% original colors on pure white background!');

// 2. Generate SVG Favicon with Pure White Background and pristine original logo
const origBase64 = srcBuf.toString('base64');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <!-- Crisp Pure White Background -->
  <rect width="64" height="64" fill="#FFFFFF"/>
  <!-- Original JAMCO Logo with Original Colors -->
  <image href="data:image/png;base64,${origBase64}" x="4" y="4" width="56" height="56" preserveAspectRatio="xMidYMid meet"/>
</svg>`;

fs.writeFileSync('favicon.svg', svg, 'utf8');
console.log('favicon.svg generated with 100% original colors on pure white background!');




