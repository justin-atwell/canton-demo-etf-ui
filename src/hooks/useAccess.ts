import { useState, useEffect } from 'react';

const STORAGE_KEY = 'canton_etf_access';
const ACCESS_CODE = import.meta.env.VITE_ACCESS_CODE ?? 'canton-devnet-2026';

function isValidCode(input: string): boolean {
  return input.trim().toLowerCase() === ACCESS_CODE.toLowerCase();
}

function checkUrlToken(): boolean {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token');
  if (token && isValidCode(token)) {
    // Persist so reload doesn't require the token again
    localStorage.setItem(STORAGE_KEY, '1');
    // Clean the token out of the URL without triggering a reload
    const clean = window.location.pathname + window.location.hash;
    window.history.replaceState(null, '', clean);
    return true;
  }
  return false;
}

function checkStorage(): boolean {
  return localStorage.getItem(STORAGE_KEY) === '1';
}

export function useAccess() {
  const [granted, setGranted] = useState<boolean>(() => checkUrlToken() || checkStorage());
  const [error, setError] = useState(false);

  // If the token arrives after mount (edge case) re-check on effect
  useEffect(() => {
    if (!granted) {
      const ok = checkUrlToken() || checkStorage();
      if (ok) setGranted(true);
    }
  }, []);

  const submit = (input: string) => {
    if (isValidCode(input)) {
      localStorage.setItem(STORAGE_KEY, '1');
      setError(false);
      setGranted(true);
    } else {
      setError(true);
    }
  };

  const revoke = () => {
    localStorage.removeItem(STORAGE_KEY);
    setGranted(false);
    setError(false);
  };

  return { granted, error, submit, revoke };
}