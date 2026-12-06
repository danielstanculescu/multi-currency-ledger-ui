import { useMemo, useState } from 'react';
import type { Account } from '../types/ledger';

interface AccountsTableProps {
    accounts: Account[];
    isAdmin: boolean;
}

export function AccountsTable({ accounts, isAdmin }: AccountsTableProps) {
    const [searchTerm, setSearchTerm] = useState('');
    const [currencyFilter, setCurrencyFilter] = useState('ALL');
    const [showClearingShards, setShowClearingShards] = useState(false);

    const filteredAccounts = useMemo(() => {
        return accounts.filter((a) => {
            if (isAdmin && !showClearingShards && a.ownerName.startsWith('FX_CLEARING_')) {
                return false;
            }
            if (currencyFilter !== 'ALL' && a.currency !== currencyFilter) {
                return false;
            }
            if (searchTerm.trim() !== '') {
                const query = searchTerm.toLowerCase();
                const matchesOwner = a.ownerName.toLowerCase().includes(query);
                const matchesId = a.id.toLowerCase().includes(query);
                if (!matchesOwner && !matchesId) return false;
            }
            return true;
        });
    }, [accounts, isAdmin, showClearingShards, currencyFilter, searchTerm]);

    return (
        <div className="card shadow-sm mb-4">
            <div className="card-header bg-white py-3">
                <div className="row g-2 align-items-center">
                    <div className="col-md-4 fw-semibold">
                        {isAdmin ? 'All Ledger Accounts (Admin View)' : 'My Accounts'}{' '}
                        <span className="badge bg-light text-dark border ms-1">{filteredAccounts.length}</span>
                    </div>

                    <div className="col-md-4">
                        <input
                            type="search"
                            className="form-control form-control-sm"
                            placeholder="Search owner or account UUID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="col-md-2">
                        <select
                            className="form-select form-select-sm"
                            value={currencyFilter}
                            onChange={(e) => setCurrencyFilter(e.target.value)}
                        >
                            <option value="ALL">All Currencies</option>
                            <option value="CHF">CHF</option>
                            <option value="EUR">EUR</option>
                            <option value="USD">USD</option>
                        </select>
                    </div>

                    {isAdmin && (
                        <div className="col-md-2">
                            <div className="form-check form-switch mb-0">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id="toggleClearingShards"
                                    checked={showClearingShards}
                                    onChange={(e) => setShowClearingShards(e.target.checked)}
                                />
                                <label className="form-check-label small text-muted" htmlFor="toggleClearingShards">
                                    FX Shards
                                </label>
                            </div>
                        </div>
                    )}
                </div>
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
                    {filteredAccounts.length === 0 ? (
                        <tr>
                            <td colSpan={5} className="text-center text-muted py-4">
                                No matching accounts found.
                            </td>
                        </tr>
                    ) : (
                        filteredAccounts.map((a) => (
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