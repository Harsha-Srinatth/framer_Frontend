// Format response text - remove stars, make headings bold and clear
export const formatResponse = (text) => {
  if (!text) return '';
  
  // Split into lines
  const lines = text.split('\n');
  const processedLines = [];
  
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();
    
    if (!line) {
      processedLines.push('<br />');
      continue;
    }
    
    // Check for heading patterns: **HEADING:** or **HEADING**
    const headingMatch = line.match(/^\*\*([^*:]+):?\*\*$/);
    if (headingMatch) {
      const headingText = headingMatch[1].trim();
      processedLines.push(`<h3 class="text-xl font-bold text-green-700 mt-6 mb-3 pb-2 border-b-2 border-green-200">${headingText}</h3>`);
      continue;
    }
    
    // Check for lines that look like headings (all caps, short)
    if (line.match(/^[A-Z\s]{3,}:?$/) && line.length < 60 && !line.includes('*')) {
      processedLines.push(`<h3 class="text-xl font-bold text-green-700 mt-6 mb-3 pb-2 border-b-2 border-green-200">${line.replace(':', '')}</h3>`);
      continue;
    }
    
    // Check for numbered list items (for TOP 3 REASONS)
    const numberedMatch = line.match(/^(\d+)\.\s*(.+)$/);
    if (numberedMatch) {
      const reason = numberedMatch[2].trim();
      processedLines.push(`<div class="flex items-start gap-2 mb-2"><span class="font-bold text-green-600">${numberedMatch[1]}.</span><span class="text-gray-700">${reason}</span></div>`);
      continue;
    }
    
    // Remove any remaining markdown formatting
    line = line
      .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-gray-800">$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1');
    
    // Regular content line
    if (line) {
      // Check if it's a bullet point
      if (line.startsWith('- ') || line.startsWith('* ')) {
        processedLines.push(`<li class="ml-4 mb-2 text-gray-700 list-disc">${line.substring(2)}</li>`);
      } else {
        processedLines.push(`<p class="mb-3 text-gray-700 leading-relaxed">${line}</p>`);
      }
    }
  }
  
  return processedLines.join('\n');
};

// Extract top 3 factors from response text
export const extractTopFactors = (text) => {
  if (!text) return [];
  
  const factors = [];
  const lines = text.split('\n');
  let inTopReasons = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    if (line.includes('TOP 3 REASONS') || line.includes('TOP 3')) {
      inTopReasons = true;
      continue;
    }
    
    if (inTopReasons) {
      // Check for numbered list
      const match = line.match(/^\d+\.\s*(.+)$/);
      if (match) {
        factors.push(match[1].trim());
      } else if (line.startsWith('**') && factors.length > 0) {
        // End of section
        break;
      }
    }
  }
  
  return factors.slice(0, 3);
};

