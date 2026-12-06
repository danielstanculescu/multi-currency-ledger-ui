import { GATEWAY_URL } from '../api/ledgerApi';

export function LoginCard() {
    return (
        <div className="container d-flex justify-content-center align-items-center min-vh-100">
            <div className="card shadow-sm p-4" style={{ maxWidth: 460, width: '100%' }}>
                <div className="text-center mb-3">
          <span className="badge bg-primary-subtle text-primary border border-primary-subtle mb-2">
            FINMA / FAPI Aligned • PKCE + MFA
          </span>
                    <h3 className="mb-1">SwissLedger Treasury</h3>
                    <p className="text-muted small mb-0">
                        Zero-credential frontend protected by Spring Cloud Gateway BFF &amp; Keycloak OIDC.
                    </p>
                </div>

                <hr />

                <div className="mb-3">
                    <div className="small fw-semibold text-uppercase text-muted mb-2">
                        Retail &amp; Corporate Customers
                    </div>
                    <a href={`${GATEWAY_URL}/oauth2/authorization/keycloak`} className="btn btn-dark w-100 mb-2">
                        Customer Sign In / Self-Registration
                    </a>
                    <div className="text-muted small text-center">
                        Enforces 12+ char policy &amp; mandatory TOTP / WebAuthn MFA
                    </div>
                </div>

                <div className="mt-4 pt-3 border-top">
                    <div className="small fw-semibold text-uppercase text-muted mb-2">
                        Internal Bank Operations
                    </div>
                    <a
                        href={`${GATEWAY_URL}/oauth2/authorization/keycloak?kc_idp_hint=corporate-sso`}
                        className="btn btn-outline-secondary w-100"
                    >
                        Corporate Staff SSO (Federated Admin)
                    </a>
                </div>
            </div>
        </div>
    );
}
