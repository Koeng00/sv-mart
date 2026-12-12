// src/utils/cookieHelper.js

// រក្សាទុកទិន្នន័យចូល Cookie (កំណត់រយៈពេលជាថ្ងៃ)
export function setCookie(name, value, days = 7) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  const encodedValue = encodeURIComponent(JSON.stringify(value));
  document.cookie = `${name}=${encodedValue}; expires=${expires}; path=/; SameSite=Lax`;
}

// ទាញយកទិន្នន័យពី Cookie
export function getCookie(name) {
  const cookies = document.cookie.split('; ');
  for (let cookie of cookies) {
    const [key, val] = cookie.split('=');
    if (key === name && val) {
      try {
        return JSON.parse(decodeURIComponent(val));
      } catch {
        return null;
      }
    }
  }
  return null;
}

// លុប Cookie ពេលអតិថិជនមិនយល់ព្រម (Decline)
export function deleteCookie(name) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
}