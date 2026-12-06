import { useEffect, useMemo, useState } from 'react';
import type { Account } from '../types/ledger';

const FX_RATES: Record<string, number> = {
    CHF_EUR: 1.087,
    EUR_CHF: 0.919,
    CHF_USD: 1.176,
    USD_CHF: 0.849,
    EUR_USD: 1.082,
    USD_EUR: 0.924,
};

interface TransferFormProps {
    accounts: Account[];
    onTransfer: (fromId: string, toId: string, amount: number, description: string) => Promise<void>;
}

export function TransferForm({ accounts, onTransfer }: TransferFormProps) {
    const [fromAccountId, setFromAccountId] = useState('');
    const [toAccountId, setToAccountId] = useState('');
    const [amount, setAmount] = useState('50.00');
    const [description, setDescription] = useState('Payment Transfer');

    const selectableAccounts = useMemo(
        () => accounts.filter((a) => !a.ownerName.startsWith('FX_CLEARING_')),
        [accounts]
    );

    useEffect(() => {
        if (selectableAccounts.length > 0 && !fromAccountId) {
            setFromAccountId(selectableAccounts[0].id);
        }
    }, [selectableAccounts, fromAccountId]);

    const fxPreview = useMemo(() => {
        const src = accounts.find((a) => a.id === fromAccountId);
        const dst = accounts.find((a) => a.id === toAccountId);
        const parsed = parseFloat(amount);

        if (!src || !dst || isNaN(parsed) || parsed <= 0) {
            return null;
        }
        if (src.currency === dst.currency) {
            return {
                label: `Same-currency settlement: ${parsed.toFixed(4)} ${src.currency} (Rate: 1.0000)`,
                isCrossCurrency: false,
            };
        }
        const rate = FX_RATES[`${src.currency}_${dst.currency}`];
        if (!rate) return null;

        const converted = (parsed * rate).toFixed(4);
        return {
            label: `FX Rate ${src.currency}/${dst.currency}: ${rate.toFixed(4)} → Recipient receives ${converted} ${dst.currency}`,
            isCrossCurrency: true,
        };
    }, [accounts, fromAccountId, toAccountId, amount]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await onTransfer(fromAccountId, toAccountId.trim(), parseFloat(amount), description);
    };

    return (
        <div className="card shadow-sm h-100">
            <div className="card-header fw-semibold bg-white">Execute Payment / FX Transfer</div>
            <div className="card-body">
                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label className="form-label">From Account</label>
                        <select
                            className="form-select"
                            value={fromAccountId}
                            onChange={(e) => setFromAccountId(e.target.value)}
                            required
                        >
                            <option value="">-- Select Source --</option>
                            {selectableAccounts.map((a) => (
                                <option key={a.id} value={a.id}>
                                    {a.ownerName} ({a.currency} {a.balance.toFixed(2)})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="mb-3">
                        <label className="form-label">To Account (Quick Select or Paste UUID)</label>
                        <select
                            className="form-select mb-2"
                            value={selectableAccounts.some((a) => a.id === toAccountId) ? toAccountId : ''}
                            onChange={(e) => setToAccountId(e.target.value)}
                        >
                            <option value="">-- Quick Select Visible Account --</option>
                            {selectableAccounts
                                .filter((a) => a.id !== fromAccountId)
                                .map((a) => (
                                    <option key={a.id} value={a.id}>
                                        {a.ownerName} ({a.currency} {a.balance.toFixed(2)})
                                    </option>
                                ))}
                        </select>
                        <input
                            className="form-control"
                            value={toAccountId}
                            onChange={(e) => setToAccountId(e.target.value)}
                            placeholder="Destination Account UUID"
                            required
                        />
                    </div>

                    <div className="row g-2 mb-3">
                        <div className="col-5">
                            <label className="form-label">Debit Amount</label>
                            <input
                                type="number"
                                step="0.01"
                                className="form-control"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                required
                            />
                        </div>
                        <div className="col-7">
                            <label className="form-label">Description</label>
                            <input
                                className="form-control"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {fxPreview && (
                        <div className={`alert py-2 px-3 small mb-3 ${fxPreview.isCrossCurrency ? 'alert-info' : 'alert-secondary'}`}>
                            {fxPreview.label}
                        </div>
                    )}

                    <button type="submit" className="btn btn-success w-100 fw-semibold">
                        Submit Idempotent Transfer
                    </button>
                </form>
            </div>
        </div>
    );
}
