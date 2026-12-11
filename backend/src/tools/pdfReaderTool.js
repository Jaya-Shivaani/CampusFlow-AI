import pdfParse from 'pdf-parse/lib/pdf-parse.js';

export async function pdfReaderTool({ buffer, fileName }) {
  if (!buffer || !Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error('Invalid PDF input: file buffer is empty.');
  }

  try {
    const data = await pdfParse(buffer);
    const extractedText = (data.text || '').trim();

    if (!extractedText || extractedText.length < 20) {
      throw new Error(
        `PDF "${fileName || 'document.pdf'}" contains no readable text (it may be scanned or empty).`
      );
    }

    return {
      fileName: fileName || 'document.pdf',
      pageCount: data.numpages || 1,
      characterCount: extractedText.length,
      text: extractedText,
    };
  } catch (err) {
    throw new Error(`PDF parsing failed for "${fileName || 'document.pdf'}": ${err.message}`);
  }
}
