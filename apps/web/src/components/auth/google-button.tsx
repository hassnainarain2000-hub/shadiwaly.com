'use client';

import Script from 'next/script';
import { useEffect, useRef } from 'react';

type GoogleApi = {
  accounts: {
    id: {
      initialize: (options: { client_id: string; callback: (response: { credential: string }) => void }) => void;
      renderButton: (element: HTMLElement, options: Record<string, unknown>) => void;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleApi;
  }
}

type GoogleButtonProps = {
  clientId: string;
  locale: string;
  onCredential: (credential: string) => void;
};

export function GoogleButton({ clientId, locale, onCredential }: GoogleButtonProps) {
  const holder = useRef<HTMLDivElement>(null);
  const handler = useRef(onCredential);
  handler.current = onCredential;

  useEffect(() => {
    let stopped = false;

    const mount = () => {
      if (stopped || !holder.current || !window.google) {
        return;
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => handler.current(response.credential),
      });
      window.google.accounts.id.renderButton(holder.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        logo_alignment: 'left',
        width: 380,
        locale,
      });
    };

    mount();
    const timer = window.setInterval(() => {
      if (window.google) {
        mount();
        window.clearInterval(timer);
      }
    }, 250);

    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, [clientId, locale]);

  return (
    <>
      <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" />
      <div ref={holder} className="flex min-h-11 justify-center" />
    </>
  );
}
