const MAX_SIDE = 1600;

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('decode'));
    };
    img.src = url;
  });
}

async function decodePhoto(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      try {
        return await createImageBitmap(file);
      } catch {
        return loadImageElement(file);
      }
    }
  }
  return loadImageElement(file);
}

function isAcceptedPhoto(file) {
  const type = (file?.type || '').toLowerCase();
  const name = (file?.name || '').toLowerCase();
  if (type === 'image/jpeg' || type === 'image/png' || type === 'image/webp') return true;
  if (type === 'image/heic' || type === 'image/heif') return true;
  if (name.endsWith('.jpg') || name.endsWith('.jpeg') || name.endsWith('.png') || name.endsWith('.webp')) return true;
  if (name.endsWith('.heic') || name.endsWith('.heif')) return true;
  return false;
}

// Shrink to a JPEG whose longer side is at most 1600px. Never enlarges.
export async function prepareProductPhoto(file) {
  if (!file || !isAcceptedPhoto(file)) {
    const error = new Error('type');
    error.code = 415;
    throw error;
  }

  let source;
  try {
    source = await decodePhoto(file);
  } catch {
    const error = new Error('decode');
    error.code = 415;
    throw error;
  }

  const width = source.width || source.naturalWidth || 0;
  const height = source.height || source.naturalHeight || 0;
  if (!width || !height) {
    if (source.close) source.close();
    const error = new Error('decode');
    error.code = 415;
    throw error;
  }

  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext('2d');
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  if (source.close) source.close();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
  if (!blob) {
    const error = new Error('encode');
    error.code = 415;
    throw error;
  }
  return blob;
}
