import { useLanguage } from '../i18n/index.js';
import Navbar from './Navbar';
import { Link } from './page';
import { container, groupTitleLink } from './ui';

export default function Header() {
    useLanguage();

    return (
        <header
            data-section="topbar"
            className="sticky top-0 z-50 h-16 lg:h-[72px] bg-paper border-b border-line"
        >
            <div className={`${container} flex h-full items-center gap-4`}>
                <Link to="/" className="group flex min-h-11 min-w-11 shrink-0 items-center gap-3">
                    <img
                        src="/nf-logo-128.png"
                        width="128"
                        height="128"
                        alt=""
                        className="h-11 lg:h-12 w-auto"
                    />
                    <span
                        className={
                            'hidden font-serif text-body font-semibold text-green ' +
                            `sm:block ${groupTitleLink}`
                        }
                    >
                        Nutrition Fellowship
                    </span>
                    <span className="sr-only sm:hidden">Nutrition Fellowship</span>
                </Link>

                <Navbar />
            </div>
        </header>
    );
}
