import { useEffect, useMemo, useState } from 'react';
import { ledgerApi } from '../api/ledgerApi'
import type { Account, FxQuote } from '../types/ledger';

interface TransferFormProps {
    accounts: Account[];
    onTransfer: (fromId: string, toId: string, amount: number, description: string) => Promise<void>;
}

export function TransferForm({ accounts, onTransfer }: TransferFormProps) {
    const [fromAccountId, setFromAccountId] = useState('');
    const [toAccountId, setToAccountId] = useState('');
    const [amount, setAmount] = useState('50.00');
    const [description, setDescription] = useState('Payment Transfer');
    const [quote, setQuote] = useState<FxQuote | null>(null);

    const selectableAccounts = useMemo(
        () => accounts.filter((a) => !a.ownerName.startsWith('FX_CLEARING_')),
        [accounts]
    );

    useEffect(() => {
        if (selectableAccounts.length > 0 && !fromAccountId) {
            setFromAccountId(selectableAccounts[0].id);
        }
    }, [selectableAccounts, fromAccountId]);

    useEffect(() => {
        const src = accounts.find((a) => a.id === fromAccountId);
        const dst = accounts.find((a) => a.id === toAccountId);
        const parsed = parseFloat(amount);

        if (!src || !dst || isNaN(parsed) || parsed <= 0) {
            setQuote(null);
            return;
        }

        const timer = setTimeout(() => {
            ledgerApi
                .getFxQuote(src.currency, dst.currency, parsed)
                .then(setQuote)
                .catch(() => setQuote(null));
        }, 250);

        return () => clearTimeout(timer);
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

                    {quote && (
                        <div
                            className={`alert py-2 px-3 small mb-3 ${
                                quote.fromCurrency !== quote.toCurrency ? 'alert-info' : 'alert-secondary'
                            }`}
                        >
                            FX Rate {quote.fromCurrency}/{quote.toCurrency}:{' '}
                            <strong>{quote.rate.toFixed(4)}</strong> → Recipient receives{' '}
                            <strong>
                                {quote.convertedAmount.toFixed(4)} {quote.toCurrency}
                            </strong>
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
