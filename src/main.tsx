import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Global API Interceptor for Capacitor Mobile App to connect with the Hosted Backend
const originalFetch = window.fetch;
const customFetch = function (input: RequestInfo | URL, init?: RequestInit) {
  let urlStr = '';
  if (typeof input === 'string') {
    urlStr = input;
  } else if (input instanceof URL) {
    urlStr = input.toString();
  } else if (input && typeof input === 'object' && 'url' in input) {
    urlStr = (input as Request).url;
  }

  // Check if it's a relative API route
  const isRelativeApi = urlStr.startsWith('/api/') || 
                        urlStr.startsWith('http://localhost/api/') || 
                        urlStr.startsWith('https://localhost/api/') || 
                        urlStr.startsWith('capacitor://localhost/api/') || 
                        urlStr.startsWith('file:///api/');

  if (isRelativeApi) {
    const isLocalhostWebView = window.location.hostname === 'localhost';
    const isLocalProtocol = window.location.protocol === 'capacitor:' || window.location.protocol === 'file:';
    const isMobileApp = isLocalhostWebView || isLocalProtocol || /android|iphone|ipad/i.test(navigator.userAgent);
    
    if (isMobileApp) {
      // Dynamically target correct hosted backend (dev vs pre/shared)
      const devBackendUrl = 'https://ais-dev-5nggjwwflissjwn3rvlefx-104872719820.asia-southeast1.run.app';
      const prodBackendUrl = 'https://ais-pre-5nggjwwflissjwn3rvlefx-104872719820.asia-southeast1.run.app';
      const liveBackendUrl = (import.meta as any).env?.DEV ? devBackendUrl : prodBackendUrl;
      
      const apiPathIndex = urlStr.indexOf('/api/');
      const apiPath = urlStr.substring(apiPathIndex); // e.g., "/api/auth/login"
      const targetUrl = liveBackendUrl + apiPath;

      if (typeof input === 'string') {
        return originalFetch(targetUrl, init);
      } else if (input instanceof URL) {
        return originalFetch(new URL(targetUrl), init);
      } else if (input && typeof input === 'object' && 'url' in input) {
        const originalRequest = input as Request;
        const newRequest = new Request(targetUrl, originalRequest);
        return originalFetch(newRequest, init);
      }
    }
  }
  return originalFetch(input, init);
};

// Use Object.defineProperty to bypass readonly getter restrictions on window.fetch
try {
  Object.defineProperty(window, 'fetch', {
    value: customFetch,
    configurable: true,
    enumerable: true,
    writable: true
  });
} catch (err) {
  console.warn("Failed to redefine window.fetch via Object.defineProperty. Falling back to direct assignment.", err);
  try {
    window.fetch = customFetch;
  } catch (directErr) {
    console.error("Critical error setting window.fetch:", directErr);
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
