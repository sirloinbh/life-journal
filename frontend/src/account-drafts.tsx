import { fetchUser, signOutUrl, type User } from '@sirloinbh/auth-client';
import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from 'react';

import { authOrigin } from './auth-origin';
import { AccountMenu } from './components/account-menu/account-menu';
import { Button } from './components/ui/button';
import { ConfirmDialog } from './components/ui/confirm-dialog';
import { Spinner } from './components/ui/spinner';
import { ROOT_DOMAIN } from './lib/auth-config';
import { claimDrafts, closeDrafts, hasDrafts } from './lib/local-draft';
import { stopPushBeforeSignOut } from './push-sign-out';

// #465: unsent essay and report text in this browser belongs to one user. The gate names that user before any editor
// opens, and the sign-out asks before it removes the text. The shared sign-in (sign-in.tsx, centrally managed) keeps its
// user to itself, so this file asks /api/me once more and has its own account menu.

const DraftUser = createContext<User | null>(null);

/** Inside the SignInGate. Shows the app once kept text of another user is gone; without a sign-in there is one user. */
export function DraftGate({ children }: { children: ReactNode }) {
  const origin = authOrigin(window.location, ROOT_DOMAIN);
  return origin ? <Gate>{children}</Gate> : children;
}

function Gate({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    // The first listener added wins, and no editor is on the page before this gate opens.
    window.addEventListener('beforeunload', skipSecondQuestion);
    return () => window.removeEventListener('beforeunload', skipSecondQuestion);
  }, []);
  useEffect(() => {
    let live = true;
    void fetchUser().then((state) => {
      if (!live) return;
      if (state.status !== 'signed-in') {
        setFailed(true);
        return;
      }
      claimDrafts(state.user.id);
      setUser(state.user);
    });
    return () => {
      live = false;
    };
  }, []);
  if (user) return <DraftUser value={user}>{children}</DraftUser>;
  return (
    <main className="grid min-h-dvh place-items-center bg-background p-6 text-body-sm text-muted-foreground">
      {failed ? (
        <div role="alert" className="flex flex-col items-center gap-3">
          <p>Could not check your sign-in.</p>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <Spinner size="sm" aria-hidden />
          <p role="status">Checking your sign-in…</p>
        </div>
      )}
    </main>
  );
}

// Set once the person agreed to lose the open text: the browser then does not ask a second time.
let signingOut = false;
const skipSecondQuestion = (event: Event) => {
  if (signingOut) event.stopImmediatePropagation();
};

function signOut(origin: string) {
  closeDrafts();
  signingOut = true;
  // Back after the sign-out may bring this page back from memory, with the text still in it.
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) window.location.reload();
  });
  void stopPushBeforeSignOut().then(() =>
    window.location.assign(signOutUrl(origin, window.location.origin)),
  );
}

/** The account menu of the top bar, as in sign-in.tsx, with a question before a sign-out that would remove text. */
export function AccountActions() {
  const user = useContext(DraftUser);
  const [asking, setAsking] = useState(false);
  const trigger = useRef<HTMLElement | null>(null);
  const origin = authOrigin(window.location, ROOT_DOMAIN);
  if (!user || !origin) return null;
  const plan = user.plan ? user.plan.charAt(0).toUpperCase() + user.plan.slice(1) : undefined;
  return (
    <>
      <AccountMenu
        name={user.name ?? ''}
        email={user.email ?? ''}
        plan={plan}
        image={user.image ?? undefined}
        accountHref={`${origin}/account?returnTo=${encodeURIComponent(window.location.href)}`}
        onSignOut={() => {
          if (!hasDrafts()) {
            signOut(origin);
            return;
          }
          trigger.current = document.querySelector('[data-slot="account-menu-trigger"]');
          setAsking(true);
        }}
      />
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        returnFocusRef={trigger}
        title="Sign out and remove unsaved text?"
        description="Some essay or book report text is not saved yet. It is only in this browser, and signing out removes it."
        confirmLabel="Sign out and remove the text"
        cancelLabel="Stay signed in"
        onConfirm={() => signOut(origin)}
      />
    </>
  );
}
