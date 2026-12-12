// រក្សាទុកទិន្នន័យចូល Cookie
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

// លុប Cookie មួយចេញ
export function deleteCookie(name) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
}

// រក្សាទុកការកំណត់រួម (ភាសា និង Dark/Light Mode) សម្រាប់គ្រប់ទំព័រ
export function saveUserPreferences(prefs) {
  const current = getCookie('sv_mart_prefs') || { lang: 'en', darkMode: true };
  setCookie('sv_mart_prefs', { ...current, ...prefs }, 30);
}

export function getUserPreferences() {
  return getCookie('sv_mart_prefs') || { lang: 'en', darkMode: true };
}

// រក្សាទុក Session ពេល Admin ឬ Cashier ចូលប្រើប្រាស់ (Login)
export function setStaffSession(staffData, rememberMe = true) {
  setCookie('sv_mart_staff_session', staffData, rememberMe ? 7 : 1);
}

export function getStaffSession() {
  return getCookie('sv_mart_staff_session');
}

export function clearStaffSession() {
  deleteCookie('sv_mart_staff_session');
}