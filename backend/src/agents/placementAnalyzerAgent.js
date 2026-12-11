import { pdfReaderTool } from '../tools/pdfReaderTool.js';
import { placementExtractorTool } from '../tools/placementExtractorTool.js';

export async function runPlacementAnalyzer({ pdfBuffer, fileName, rawText }) {
  let textToAnalyze = rawText || '';
  let pdfMeta = null;

  if (pdfBuffer) {
    pdfMeta = await pdfReaderTool({ buffer: pdfBuffer, fileName });
    textToAnalyze = pdfMeta.text;
  }

  const extracted = await placementExtractorTool({ rawText: textToAnalyze });

  return {
    rawText: textToAnalyze,
    pdfMeta,
    extracted,
  };
}
