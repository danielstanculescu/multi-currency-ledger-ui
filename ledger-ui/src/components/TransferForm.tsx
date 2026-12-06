import { useEffect, useState } from 'react';
import type { Account } from '../types/ledger';

interface TransferFormProps {
    accounts: Account[];
    onTransfer: (fromId: string, toId: string, amount: number, description: string) => Promise<void>;
}

export function TransferForm({ accounts, onTransfer }: TransferFormProps) {
    const [fromAccountId, setFromAccountId] = useState('');
    const [toAccountId, setToAccountId] = useState('');
    const [amount, setAmount] = useState('50.00');
    const [description, setDescription] = useState('Payment Transfer');

    useEffect(() => {
        if (accounts.length > 0 && !fromAccountId) {
            setFromAccountId(accounts[0].id);
        }
    }, [accounts, fromAccountId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await onTransfer(fromAccountId, toAccountId.trim(), parseFloat(amount), description);
    };

    return (
        <div className="card shadow-sm h-100">
            <div className="card-header fw-semibold">Execute Payment / FX Transfer</div>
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
                            {accounts.map((a) => (
                                <option key={a.id} value={a.id}>
                                    {a.ownerName} ({a.currency} {a.balance.toFixed(2)})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="mb-3">
                        <label className="form-label">To Account (Select or Paste UUID)</label>
                        <select
                            className="form-select mb-2"
                            value={accounts.some((a) => a.id === toAccountId) ? toAccountId : ''}
                            onChange={(e) => setToAccountId(e.target.value)}
                        >
                            <option value="">-- Quick Select Visible Account --</option>
                            {accounts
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
                            <label className="form-label">Amount</label>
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
                    <button type="submit" className="btn btn-success w-100">Submit Transfer</button>
                </form>
            </div>
        </div>
    );
}
