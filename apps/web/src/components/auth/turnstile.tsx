'use client';

import Script from 'next/script';
import { useEffect, useRef } from 'react';

type TurnstileApi = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

type TurnstileProps = {
  siteKey: string;
  onToken: (token: string | null) => void;
};

export function Turnstile({ siteKey, onToken }: TurnstileProps) {
  const holder = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const handler = useRef(onToken);
  handler.current = onToken;

  useEffect(() => {
    let stopped = false;

    const mount = () => {
      if (stopped || widgetId.current || !holder.current || !window.turnstile) {
        return;
      }

      widgetId.current = window.turnstile.render(holder.current, {
        sitekey: siteKey,
        callback: (token: string) => handler.current(token),
        'expired-callback': () => handler.current(null),
        'error-callback': () => handler.current(null),
      });
    };

    mount();
    const timer = window.setInterval(() => {
      if (window.turnstile) {
        mount();
        window.clearInterval(timer);
      }
    }, 250);

    return () => {
      stopped = true;
      window.clearInterval(timer);

      if (widgetId.current && window.turnstile) {
        window.turnstile.remove(widgetId.current);
      }

      widgetId.current = null;
    };
  }, [siteKey]);

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
      />
      <div ref={holder} className="min-h-[65px]" />
    </>
  );
}
