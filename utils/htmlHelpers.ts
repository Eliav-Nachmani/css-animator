/**
 * Standardizes filename cleaning logic.
 * allows alphanumeric, dots, underscores, hyphens, and SPACES.
 * Everything else becomes an underscore.
 */
export const getCleanFilename = (url: string): string => {
  let filename = url.split('/').pop()?.split('?')[0] || 'image.png';
  try {
    filename = decodeURIComponent(filename);
  } catch (e) {
    // Keep original if decode fails
  }
  
  // Replace characters that are NOT alphanumeric, dot, underscore, hyphen, or space
  // This preserves spaces so we can encode them later as %20
  filename = filename.replace(/[^a-zA-Z0-9._\- ]/g, '_');
  
  // Ensure valid extension
  if (!filename.match(/\.[a-zA-Z0-9]+$/)) {
      filename += '.png';
  }
  return filename;
};

/**
 * Generates a unique filename by appending a counter if the name already exists in the set.
 */
export const getUniqueFilename = (filename: string, existingNames: Set<string>): string => {
  let nameParts = filename.split('.');
  const ext = nameParts.length > 1 ? nameParts.pop() : 'png';
  const base = nameParts.join('.');
  
  let finalName = filename;
  let counter = 1;
  
  while(existingNames.has(finalName)) {
      finalName = `${base}_${counter}.${ext}`;
      counter++;
  }
  return finalName;
};

/**
 * Sanitizes a folder or path segment by replacing reserved characters 
 * that interfere with URL formatting with hyphens.
 */
export const sanitizePathSegment = (segment: string): string => {
  if (!segment) return '';
  // List of reserved characters to replace with hyphens per user request:
  // ?, #, [, ], @, :, /, !, $, &, ', (, ), *, +, ,, ;, =
  return segment.replace(/[?#\[\]@:/!$&'()*+,;=]/g, '-');
};
