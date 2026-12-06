import { useState } from 'react';

interface CreateAccountFormProps {
    defaultOwner: string;
    onCreate: (ownerName: string, currency: string, initialBalance: number) => Promise<void>;
}

export function CreateAccountForm({ defaultOwner, onCreate }: CreateAccountFormProps) {
    const [ownerName, setOwnerName] = useState('');
    const [currency, setCurrency] = useState('CHF');
    const [initialBalance, setInitialBalance] = useState('1000.00');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await onCreate(ownerName.trim() || defaultOwner, currency, parseFloat(initialBalance));
        setOwnerName('');
    };

    return (
        <div className="card shadow-sm h-100">
            <div className="card-header fw-semibold">Open New Account</div>
            <div className="card-body">
                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label className="form-label">Owner Label</label>
                        <input
                            className="form-control"
                            value={ownerName}
                            onChange={(e) => setOwnerName(e.target.value)}
                            placeholder={defaultOwner}
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Currency</label>
                        <select className="form-select" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                            <option value="CHF">CHF</option>
                            <option value="EUR">EUR</option>
                            <option value="USD">USD</option>
                        </select>
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Initial Balance</label>
                        <input
                            type="number"
                            step="0.01"
                            className="form-control"
                            value={initialBalance}
                            onChange={(e) => setInitialBalance(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="btn btn-primary w-100">Create Account</button>
                </form>
            </div>
        </div>
    );
}
