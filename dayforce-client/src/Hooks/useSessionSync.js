import { useEffect } from 'react';

const useSessionSync = () => {
  useEffect(() => {
    const handleStorageEvent = (event) => {
      if (event.key === 'getSessionStorage') {
        // Someone is asking for our session storage
        localStorage.setItem('sessionStorageData', JSON.stringify(sessionStorage));
        localStorage.removeItem('sessionStorageData'); // Clear it immediately so others don't pick it up later
      } else if (event.key === 'sessionStorageData' && !sessionStorage.length) {
        // We are receiving session storage data and we don't have any
        const data = JSON.parse(event.newValue);
        for (let key in data) {
          sessionStorage.setItem(key, data[key]);
        }
        // Force refresh or just let the app continue? 
        // Usually, the app will re-render or the ProtectedRoute will check sessionStorage again.
      }
    };

    window.addEventListener('storage', handleStorageEvent);

    // If we have no session storage, ask others for it
    if (!sessionStorage.length) {
      localStorage.setItem('getSessionStorage', Date.now());
    }

    return () => {
      window.removeEventListener('storage', handleStorageEvent);
    };
  }, []);
};

export default useSessionSync;
