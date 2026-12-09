(function () {
  window.LearnMate = window.LearnMate || {};

  function decodePdfLiteral(str) {
    return str
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, '\r')
      .replace(/\\t/g, '\t')
      .replace(/\\\(/g, '(')
      .replace(/\\\)/g, ')')
      .replace(/\\\\/g, '\\')
      .replace(/\\([0-7]{1,3})/g, function (_, oct) {
        return String.fromCharCode(parseInt(oct, 8));
      });
  }

  function extractTextOperators(contentStr) {
    var chunks = [];
    var btRegex = /BT[\s\S]*?ET/g;
    var blockMatch;
    while ((blockMatch = btRegex.exec(contentStr)) !== null) {
      var block = blockMatch[0];
      var lines = [];
      // Match (...) Tj or [(...) ...] TJ
      var tjArrayRegex = /\[([^\]]+)\]\s*TJ/g;
      var arrMatch;
      var foundArray = false;
      while ((arrMatch = tjArrayRegex.exec(block)) !== null) {
        foundArray = true;
        var inner = arrMatch[1];
        var strRegex = /\((?:\\.|[^\\()])*\)/g;
        var sMatch;
        var assembled = '';
        while ((sMatch = strRegex.exec(inner)) !== null) {
          assembled += decodePdfLiteral(sMatch[0].slice(1, -1));
        }
        if (assembled.trim()) lines.push(assembled);
      }

      var singleTjRegex = /\((?:\\.|[^\\()])*\)\s*(?:Tj|'|")/g;
      var singleMatch;
      while ((singleMatch = singleTjRegex.exec(block)) !== null) {
        var rawParen = singleMatch[0].match(/^\((?:\\.|[^\\()])*\)/);
        if (rawParen) {
          var decoded = decodePdfLiteral(rawParen[0].slice(1, -1));
          if (decoded.trim()) lines.push(decoded);
        }
      }

      if (lines.length) {
        chunks.push(lines.join(foundArray ? ' ' : '\n'));
      }
    }
    return chunks.join('\n').replace(/\s+\n/g, '\n').trim();
  }

  async function inflateBytes(uint8) {
    if (typeof DecompressionStream === 'undefined') {
      return null;
    }
    var formats = ['deflate', 'deflate-raw'];
    for (var i = 0; i < formats.length; i++) {
      try {
        var ds = new DecompressionStream(formats[i]);
        var writer = ds.writable.getWriter();
        writer.write(uint8);
        writer.close();
        var buf = await new Response(ds.readable).arrayBuffer();
        return new TextDecoder('latin1').decode(buf);
      } catch (_) {
        // try next format
      }
    }
    return null;
  }

  async function extractPdfFallback(arrayBuffer) {
    var bytes = new Uint8Array(arrayBuffer);
    var rawLatin = new TextDecoder('latin1').decode(bytes);
    var collected = [];

    // 1. Check uncompressed BT/ET blocks directly in raw PDF
    var directText = extractTextOperators(rawLatin);
    if (directText) {
      collected.push(directText);
    }

    // 2. Scan stream ... endstream blocks and attempt FlateDecode decompression
    var pos = 0;
    while (pos < rawLatin.length) {
      var streamIdx = rawLatin.indexOf('stream', pos);
      if (streamIdx === -1) break;

      var start = streamIdx + 6;
      if (rawLatin[start] === '\r' && rawLatin[start + 1] === '\n') start += 2;
      else if (rawLatin[start] === '\n' || rawLatin[start] === '\r') start += 1;

      var endIdx = rawLatin.indexOf('endstream', start);
      if (endIdx === -1) break;

      // Trim trailing newline before endstream
      var endTrimmed = endIdx;
      if (rawLatin[endTrimmed - 1] === '\n') endTrimmed -= 1;
      if (rawLatin[endTrimmed - 1] === '\r') endTrimmed -= 1;

      if (endTrimmed > start) {
        var slice = bytes.slice(start, endTrimmed);
        var inflated = await inflateBytes(slice);
        if (inflated) {
          var txt = extractTextOperators(inflated);
          if (txt) collected.push(txt);
        }
      }
      pos = endIdx + 9;
    }

    var merged = collected.join('\n\n').replace(/\n{3,}/g, '\n\n').trim();
    return merged;
  }

  async function extractFileText(file) {
    if (!file) throw new Error('No file provided.');
    var name = file.name || 'notes';
    var lower = name.toLowerCase();

    if (lower.endsWith('.txt') || lower.endsWith('.md') || file.type === 'text/plain') {
      var text = await file.text();
      if (!text.trim()) {
        throw new Error('The uploaded text file is empty.');
      }
      return {
        fileType: 'TXT',
        text: text.trim(),
        extractor: 'Native Text Reader'
      };
    }

    if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
      var buffer = await file.arrayBuffer();

      // Primary: PDF.js if loaded from CDN
      if (window.pdfjsLib && window.pdfjsLib.getDocument) {
        try {
          if (window.pdfjsLib.GlobalWorkerOptions && !window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc =
              'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
          }
          var doc = await window.pdfjsLib.getDocument({ data: buffer }).promise;
          var parts = [];
          for (var p = 1; p <= doc.numPages; p++) {
            var page = await doc.getPage(p);
            var tc = await page.getTextContent();
            var pageStr = tc.items.map(function (item) { return item.str || ''; }).join(' ').trim();
            if (pageStr) parts.push(pageStr);
          }
          var joined = parts.join('\n\n').trim();
          if (joined) {
            return {
              fileType: 'PDF',
              text: joined,
              extractor: 'PDF.js'
            };
          }
        } catch (_) {
          // Fall back to pure-JS extractor below
        }
      }

      // Secondary: Built-in zero-dependency PDF stream parser
      var fallbackText = await extractPdfFallback(buffer);
      if (fallbackText && fallbackText.length >= 10) {
        return {
          fileType: 'PDF',
          text: fallbackText,
          extractor: 'Built-in PDF Stream Extractor'
        };
      }

      throw new Error('Could not extract selectable text from this PDF. If it is a scanned image-only PDF, please upload a text-based PDF or TXT file.');
    }

    throw new Error('Unsupported file type. Please upload a .PDF or .TXT file.');
  }

  window.LearnMate.pdfExtractor = {
    extractFileText: extractFileText
  };
})();
