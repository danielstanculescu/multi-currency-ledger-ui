import { GATEWAY_URL } from '../api/ledgerApi';
import type { UserSession } from '../types/ledger';

interface NavbarProps {
    session: UserSession;
    isAdmin: boolean;
}

export function Navbar({ session, isAdmin }: NavbarProps) {
    return (
        <nav className="navbar navbar-dark bg-dark px-4 mb-4">
            <div className="container-fluid">
        <span className="navbar-brand fw-semibold">
          Multi-Currency Ledger{' '}
            <span className={`badge ms-2 ${isAdmin ? 'bg-warning text-dark' : 'bg-info text-dark'}`}>
            {isAdmin ? 'ADMIN' : 'USER'}
          </span>
        </span>
                <div className="d-flex align-items-center gap-3 text-light">
                    <small>User: <strong>{session.username}</strong></small>
                    <a href={`${GATEWAY_URL}/logout`} className="btn btn-outline-light btn-sm">
                        Logout
                    </a>
                </div>
            </div>
        </nav>
    );
}
