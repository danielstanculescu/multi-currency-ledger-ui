import { useMemo } from 'react';
import type { Account } from '../types/ledger';

interface SummaryCardsProps {
    accounts: Account[];
    journalCount: number;
    isAdmin: boolean;
}

export function SummaryCards({ accounts, journalCount, isAdmin }: SummaryCardsProps) {
    const customerAccounts = useMemo(
        () => accounts.filter((a) => !a.ownerName.startsWith('FX_CLEARING_')),
        [accounts]
    );

    const totalsByCurrency = useMemo(() => {
        const totals: Record<string, number> = {};
        for (const acc of customerAccounts) {
            totals[acc.currency] = (totals[acc.currency] || 0) + acc.balance;
        }
        return totals;
    }, [customerAccounts]);

    return (
        <div className="row g-3 mb-4">
            <div className="col-sm-6 col-lg-3">
                <div className="card shadow-sm border-0 h-100">
                    <div className="card-body">
                        <div className="text-uppercase text-muted small fw-semibold mb-1">
                            {isAdmin ? 'Customer Accounts' : 'My Accounts'}
                        </div>
                        <div className="fs-4 fw-bold text-dark">{customerAccounts.length}</div>
                    </div>
                </div>
            </div>

            {Object.entries(totalsByCurrency).map(([currency, total]) => (
                <div className="col-sm-6 col-lg-3" key={currency}>
                    <div className="card shadow-sm border-0 h-100">
                        <div className="card-body">
                            <div className="text-uppercase text-muted small fw-semibold mb-1">
                                Liquidity ({currency})
                            </div>
                            <div className="fs-4 fw-bold text-dark">
                                {total.toLocaleString('de-CH', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                })}{' '}
                                <span className="fs-6 text-muted">{currency}</span>
                            </div>
                        </div>
                    </div>
                </div>
            ))}

            {isAdmin && (
                <div className="col-sm-6 col-lg-3">
                    <div className="card shadow-sm border-0 h-100">
                        <div className="card-body">
                            <div className="text-uppercase text-muted small fw-semibold mb-1">
                                Settled Journal Entries
                            </div>
                            <div className="fs-4 fw-bold text-primary">{journalCount}</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
