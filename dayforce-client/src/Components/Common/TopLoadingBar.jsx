import React, { useEffect, useState } from "react";
import axios from "axios";

/**
 * Global top loading bar that activates automatically whenever any Axios request is in flight.
 */
const TopLoadingBar = () => {
  const [activeRequests, setActiveRequests] = useState(0);
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const reqInterceptor = axios.interceptors.request.use(
      (config) => {
        setActiveRequests((count) => count + 1);
        return config;
      },
      (error) => {
        setActiveRequests((count) => Math.max(0, count - 1));
        return Promise.reject(error);
      }
    );

    const resInterceptor = axios.interceptors.response.use(
      (response) => {
        setActiveRequests((count) => Math.max(0, count - 1));
        return response;
      },
      (error) => {
        setActiveRequests((count) => Math.max(0, count - 1));
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.request.eject(reqInterceptor);
      axios.interceptors.response.eject(resInterceptor);
    };
  }, []);

  useEffect(() => {
    let timer;
    let hideTimer;

    if (activeRequests > 0) {
      setVisible(true);
      setProgress((prev) => (prev < 25 ? 25 : prev));
      document.body.style.cursor = "progress";
      timer = setInterval(() => {
        setProgress((prev) => (prev < 90 ? prev + Math.max(1, (90 - prev) * 0.15) : 90));
      }, 150);
    } else if (visible) {
      document.body.style.cursor = "";
      setProgress(100);
      hideTimer = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 250);
    }

    return () => {
      if (timer) clearInterval(timer);
      if (hideTimer) clearTimeout(hideTimer);
      if (activeRequests === 0) {
        document.body.style.cursor = "";
      }
    };
  }, [activeRequests, visible]);

  if (!visible) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[99999] h-1 bg-[#02242a]/80 pointer-events-none">
      <div
        className="h-full bg-gradient-to-r from-[#38bdf8] via-[#e8dc79] to-[#22c55e] transition-all duration-200 ease-out shadow-[0_0_8px_rgba(232,220,121,0.7)]"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
};

export default TopLoadingBar;
