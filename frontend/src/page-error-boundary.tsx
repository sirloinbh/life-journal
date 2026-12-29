import { Component, type ReactNode } from 'react';
import { useLocation } from 'react-router';

import { Button } from './components/ui/button';
import { EmptyState } from './components/ui/empty-state';
import { ErrorIcon } from './lib/icons';
import { forgetFailedPages } from './lib/lazy-page';

// #443: a page that cannot be shown, such as one whose chunk did not load, leaves a message in its place. Without this,
// React would take the whole app away, with the menu.

type Props = { path: string; children: ReactNode };

class Boundary extends Component<Props, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidUpdate(before: Props) {
    // Another page was opened from the menu: it gets its own try.
    if (this.state.failed && before.path !== this.props.path) this.tryAgain();
  }

  tryAgain = () => {
    forgetFailedPages();
    this.setState({ failed: false });
  };

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <EmptyState
        role="alert"
        icon={<ErrorIcon />}
        title="This page could not be opened"
        description="The connection may be weak, or the app was updated since this tab was opened."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={this.tryAgain}>Try again</Button>
            {/* A tab from before an update asks for files that are gone: only a reload brings the new ones. */}
            <Button variant="outline" onClick={() => window.location.reload()}>
              Reload
            </Button>
          </div>
        }
      />
    );
  }
}

export function PageErrorBoundary({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return <Boundary path={pathname}>{children}</Boundary>;
}
