import { useState, useEffect } from 'react';

export function PWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShow(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShow(false);
    }
    setDeferredPrompt(null);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 bg-[#111827] border border-[#334155] rounded-2xl p-4 z-[90] flex gap-3 items-center text-sm">
      <div className="flex-1">Install Kash Invest as an app for faster access and push notifications.</div>
      <button onClick={handleInstall} className="btn-primary px-5 py-2 rounded-xl whitespace-nowrap text-xs">INSTALL</button>
      <button onClick={() => setShow(false)} className="text-xs text-[#64748B]">LATER</button>
    </div>
  );
}
