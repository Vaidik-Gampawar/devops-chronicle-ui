import BrandLogo from "@/components/layout/BrandLogo";
import { useEffect, useRef } from "react";
import { ArrowLeft, RefreshCw, Terminal } from "lucide-react";
import { releaseIntro } from "@/lib/release-intro";
export default function Recovery({ reload }: { reload: () => void }) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    releaseIntro();
    title.current?.focus();
  }, []);
  return (
    <main className="recovery-page">
      <section className="recovery-panel">
        <BrandLogo iconOnly priority />
        <div className="eyebrow">
          <Terminal size={14} /> A SMALL DETOUR
        </div>
        <h1 ref={title} tabIndex={-1}>
          Let’s try that again.
        </h1>
        <p>
          This page couldn’t open. Check your connection, then reload to get the
          latest version.
        </p>
        <p className="recovery-note">
          Any drafts already saved in this browser stay on this device.
        </p>
        <div>
          <button
            type="button"
            className="button button-primary"
            onClick={reload}
          >
            <RefreshCw size={16} /> Reload page
          </button>
          <a className="button button-outline" href="/">
            <ArrowLeft size={15} /> Go to homepage
          </a>
        </div>
      </section>
    </main>
  );
}
