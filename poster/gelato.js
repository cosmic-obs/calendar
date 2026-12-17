// Browser counterpart to gelato.py. A single opaque, losslessly compressed
// sRGB image and a fixed PDF/X-4 page. No upload or third-party PDF service.
async function gelatoPDF(canvas) {
  const encode = s => new TextEncoder().encode(s);
  const compress = blob => new Response(blob.stream().pipeThrough(new CompressionStream('deflate'))).blob();
  async function profile(file, hash) {
    const response = await fetch(file);
    if (!response.ok) throw new Error('Cannot load ' + file);
    const bytes = await response.arrayBuffer();
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    if (Array.from(digest, b => b.toString(16).padStart(2, '0')).join('') !== hash) throw new Error('Invalid ' + file);
    return compress(new Blob([bytes]));
  }
  const [rgb, cmyk] = await Promise.all([
    profile('sRGB-v2-micro.icc', '0a8a33aea66a6f154a5642ebe168ef287e73265d9f7b51c42a45e6eedbacda7a'),
    profile('GRACoL2006_Coated1v2.icc', '7f822b354f3f4081e3b1dadd381c9f16d583257d1574e583be7d0e3433a6b45b')
  ]);

  // Read strips to limit memory. Repeat the outer pixels for 4 mm on each
  // side, leaving the artwork untouched (including tinted paper styles).
  const ctx = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  const pad = Math.round(4 * 300 / 25.4), width = w + pad * 2, height = h + pad * 2;
  const zip = new CompressionStream('deflate'), writer = zip.writable.getWriter();
  const packed = new Response(zip.readable).blob();
  for (let y = 0; y < h; y += 128) {
    const rows = Math.min(128, h - y), pixels = ctx.getImageData(0, y, w, rows).data;
    const strip = new Uint8Array(width * rows * 3);
    for (let j = 0, dest = 0; j < rows; j++) {
      for (let x = -pad; x < w + pad; x++) {
        const src = (j * w + Math.max(0, Math.min(w - 1, x))) * 4;
        strip[dest++] = pixels[src]; strip[dest++] = pixels[src + 1]; strip[dest++] = pixels[src + 2];
      }
    }
    if (!y) for (let i = 0; i < pad; i++) await writer.write(strip.subarray(0, width * 3));
    await writer.write(strip);
    if (y + rows === h) for (let i = 0; i < pad; i++) await writer.write(strip.subarray(-width * 3));
  }
  await writer.close();
  const image = await packed;

  // Byte offsets in the cross-reference table include the binary streams.
  const parts = [new Blob(['%PDF-1.6\n%', new Uint8Array([226, 227, 207, 211]), '\n'])];
  let offset = parts[0].size;
  const offsets = ['0000000000 65535 f \n'];
  function object(id, dict, data) {
    if (id !== offsets.length) throw new Error('Invalid PDF object order');
    offsets.push(String(offset).padStart(10, '0') + ' 00000 n \n');
    const stream = data ? ['/Length ' + data.size + ' >>\nstream\n', data, '\nendstream'] : ['>>'];
    const part = new Blob([id + ' 0 obj\n<< ' + dict + ' ', ...stream, '\nendobj\n']);
    offset += part.size;
    parts.push(part);
  }
  const pt = mm => (mm * 72 / 25.4).toFixed(6);
  const size = pt(428) + ' ' + pt(602), box = '[0 0 ' + size + ']';
  const trim = [4, 4, 424, 598].map(pt).join(' ');
  object(1, '/Type /Catalog /Pages 2 0 R /OutputIntents [8 0 R] /Metadata 9 0 R');
  object(2, '/Type /Pages /Count 1 /Kids [3 0 R]');
  object(3, '/Type /Page /Parent 2 0 R /MediaBox ' + box + ' /CropBox ' + box + ' /BleedBox ' + box +
    ' /TrimBox [' + trim + '] /Resources << /XObject << /Poster 5 0 R >> >> /Contents 4 0 R');
  object(4, '', new Blob(['q ' + pt(428) + ' 0 0 ' + pt(602) + ' 0 0 cm /Poster Do Q']));
  object(5, '/Type /XObject /Subtype /Image /ColorSpace [/ICCBased 6 0 R] /BitsPerComponent 8 /Width ' +
    width + ' /Height ' + height + ' /Filter /FlateDecode', image);
  object(6, '/N 3 /Filter /FlateDecode', rgb);
  object(7, '/N 4 /Filter /FlateDecode', cmyk);
  object(8, '/Type /OutputIntent /S /GTS_PDFX /DestOutputProfile 7 0 R /OutputConditionIdentifier (CGATS TR 006) ' +
    '/RegistryName (http://www.color.org) /Info (GRACoL2006_Coated1v2) /OutputCondition (GRACoL 2006 Coated 1)');
  const now = new Date().toISOString().slice(0, 19) + 'Z', date = 'D:' + now.replace(/[-:T]/g, '');
  const id = crypto.randomUUID(), instance = crypto.randomUUID();
  const xml = `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:pdf="http://ns.adobe.com/pdf/1.3/"
 xmlns:pdfxid="http://www.npes.org/pdfx/ns/id/" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmlns:xmpMM="http://ns.adobe.com/xap/1.0/mm/"
 pdfxid:GTS_PDFXVersion="PDF/X-4" pdf:Trapped="False" pdf:Producer="Sky Calendar" dc:format="application/pdf"
 xmp:CreateDate="${now}" xmp:ModifyDate="${now}" xmp:MetadataDate="${now}"
 xmpMM:DocumentID="uuid:${id}" xmpMM:InstanceID="uuid:${instance}">
<dc:title><rdf:Alt><rdf:li xml:lang="x-default">Sky Calendar A2</rdf:li></rdf:Alt></dc:title>
</rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`;
  object(9, '/Type /Metadata /Subtype /XML', new Blob([encode(xml)]));
  object(10, `/Title (Sky Calendar A2) /Producer (Sky Calendar) /CreationDate (${date}) /ModDate (${date}) /Trapped /False /GTS_PDFXVersion (PDF/X-4)`);
  const ids = [id, instance].map(s => '<' + s.replaceAll('-', '') + '>').join(' ');
  parts.push(`xref\n0 ${offsets.length}\n`, ...offsets,
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R /Info 10 0 R /ID [${ids}] >>\nstartxref\n${offset}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}
