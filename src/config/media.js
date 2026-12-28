const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const MEDIA_PROVIDER = (import.meta.env.VITE_MEDIA_PROVIDER || 'imagekit').toLowerCase();
export const IMAGEKIT_URL_ENDPOINT = (
  import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT || 'https://ik.imagekit.io/gnl3sp2hb'
).replace(/\/$/, '');
export const IMAGEKIT_PUBLIC_KEY =
  import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY || 'public_Z4rDjQxJ4Vb7VZDgIvI0scL0CTQ=';

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadToImageKit(file, folder = '/imstech') {
  if (!API_URL) throw new Error('VITE_API_URL is not configured for ImageKit signing.');
  const authRes = await fetch(`${API_URL}/api/media/imagekit-auth`);
  if (!authRes.ok) throw new Error('ImageKit auth endpoint unavailable.');
  const { token, expire, signature, publicKey } = await authRes.json();

  const formData = new FormData();
  formData.append('file', file);
  formData.append('fileName', `${Date.now()}-${file.name.replace(/\s+/g, '-')}`);
  formData.append('folder', folder);
  formData.append('publicKey', publicKey || IMAGEKIT_PUBLIC_KEY);
  formData.append('signature', signature);
  formData.append('expire', String(expire));
  formData.append('token', token);

  const res = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
    method: 'POST',
    body: formData
  });
  if (!res.ok) throw new Error('ImageKit upload failed.');
  const data = await res.json();
  return data.url;
}

export function shouldUseImageKit() {
  return MEDIA_PROVIDER === 'imagekit' && Boolean(API_URL);
}
