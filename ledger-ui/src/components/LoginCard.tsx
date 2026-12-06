import { GATEWAY_URL } from '../api/ledgerApi';

export function LoginCard() {
    return (
        <div className="container d-flex justify-content-center align-items-center min-vh-100">
            <div className="card shadow-sm p-4 text-center" style={{ maxWidth: 420, width: '100%' }}>
                <h3 className="mb-2">Multi-Currency Ledger</h3>
                <p className="text-muted mb-4">
                    Sign in via Keycloak OAuth2 Gateway to manage accounts and transfers.
                </p>
                <a href={`${GATEWAY_URL}/oauth2/authorization/keycloak`} className="btn btn-dark w-100">
                    Login with Keycloak
                </a>
            </div>
        </div>
    );
}