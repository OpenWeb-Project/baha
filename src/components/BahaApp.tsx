import { lazy, Suspense, useEffect, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { Github, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { configureStorage, resetDemoData } from "../baha-app/storage.js";

// Initialize browser storage and identity before importing the migrated workspace.
const App = lazy(() => import("../baha-app/Entry.jsx"));

export function BahaApp() {
  return <ClientOnly fallback={null}><Workspace /></ClientOnly>;
}

function Workspace() {
  const [ready, setReady] = useState(false);
  const [version, setVersion] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  useEffect(() => {
    let storage = null;
    try { storage = window.localStorage; } catch { /* Memory-only fallback. */ }
    configureStorage({ storage });
    const globals = globalThis as { __bahaWorkspaceName?: string; __bahaUserName?: string };
    globals.__bahaWorkspaceName = "Fredwin Cycling Product (Demo)";
    globals.__bahaUserName = "Demo User";
    setReady(true);
  }, []);

  function reset() {
    resetDemoData();
    setVersion((value) => value + 1);
    setConfirmReset(false);
  }

  if (!ready) return null;
  return (
    <div className="demo-showcase">
      <header className="demo-topbar" aria-label="Open source demo">
        <span className="demo-label">Demo Mode · Open Source Project</span>
        <div className="demo-actions">
          <Button variant="ghost" size="icon" className="demo-reset" title="Reset to default demo data" aria-label="Reset to default demo data" onClick={() => setConfirmReset(true)}><RotateCcw /></Button>
          <Button asChild size="sm" className="demo-repo"><a href="https://github.com/OpenWeb-Project/baha" target="_blank" rel="noopener noreferrer"><Github />View on GitHub / Download Code</a></Button>
          <a className="demo-openweb" href="https://openweb.co.nz/" target="_blank" rel="noopener noreferrer">Back to OpenWeb</a>
        </div>
      </header>
      <div className="demo-workspace">
        <Suspense fallback={null}><App key={version} /></Suspense>
      </div>
      {confirmReset && (
        <div className="demo-reset-overlay">
          <section className="demo-reset-dialog" role="dialog" aria-modal="true" aria-labelledby="reset-title">
            <h2 id="reset-title">Reset demo workspace?</h2>
            <p>This removes your changes in this browser and restores the default demo records.</p>
            <div className="demo-actions">
              <Button variant="outline" className="demo-cancel" autoFocus onClick={() => setConfirmReset(false)}>Cancel</Button>
              <Button className="demo-repo" onClick={reset}>Reset demo data</Button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
