import { Component } from 'react';
import { useLocation } from 'react-router-dom';
import { SectionTitle, container, primaryButton } from './ui';

class Boundary extends Component {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    // A new address gets a new try. The first check skips the update in which the page failed.
    componentDidUpdate(previousProps, previousState) {
        const { failed } = this.state;
        if (previousState.failed && failed && previousProps.pathname !== this.props.pathname) {
            this.setState({ failed: false });
        }
    }

    render() {
        return this.state.failed ? this.props.fallback : this.props.children;
    }
}

const loadError = (
    <main id="main" tabIndex={-1} className={`${container} min-h-[60svh] py-24 outline-none`}>
        <SectionTitle as="h1">This page did not load</SectionTitle>
        <p className="mt-4 max-w-[50ch] text-sub text-ink">
            Reload the page to try again. If it still does not load, check your connection.
        </p>
        <button
            type="button"
            onClick={() => window.location.reload()}
            className={`mt-8 ${primaryButton}`}
        >
            Reload the page
        </button>
    </main>
);

/**
 * Keeps the header and footer on the screen when a page fails. The usual cause is a page script
 * that a new deploy removed while the visitor had the old site open.
 */
export default function ErrorBoundary({ fallback = loadError, children }) {
    const { pathname } = useLocation();
    return (
        <Boundary pathname={pathname} fallback={fallback}>
            {children}
        </Boundary>
    );
}
