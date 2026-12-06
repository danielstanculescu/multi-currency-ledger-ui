import type { Account } from '../types/ledger';

interface AccountsTableProps {
    accounts: Account[];
    isAdmin: boolean;
}

export function AccountsTable({ accounts, isAdmin }: AccountsTableProps) {
    return (
        <div className="card shadow-sm mb-4">
            <div className="card-header fw-semibold">
                {isAdmin ? 'All Ledger Accounts (Admin View)' : 'My Accounts'}
            </div>
            <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                    <tr>
                        <th>Account ID</th>
                        <th>Owner</th>
                        <th>Currency</th>
                        <th className="text-end">Balance</th>
                        <th className="text-center">Version</th>
                    </tr>
                    </thead>
                    <tbody>
                    {accounts.length === 0 ? (
                        <tr>
                            <td colSpan={5} className="text-center text-muted py-4">No accounts found.</td>
                        </tr>
                    ) : (
                        accounts.map((a) => (
                            <tr key={a.id}>
                                <td><code>{a.id}</code></td>
                                <td className="fw-medium">{a.ownerName}</td>
                                <td><span className="badge bg-secondary">{a.currency}</span></td>
                                <td className="text-end fw-bold">{a.balance.toFixed(4)}</td>
                                <td className="text-center text-muted">v{a.version}</td>
                            </tr>
                        ))
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
