import { useState } from 'react';
import type { FxRateItem } from '../types/ledger';

interface FxRateDeskProps {
    rates: FxRateItem[];
    onPublishRate: (pair: string, midRate: number, spreadBps: number) => Promise<void>;
}

export function FxRateDesk({ rates, onPublishRate }: FxRateDeskProps) {
    const [pair, setPair] = useState('CHF_EUR');
    const [midRate, setMidRate] = useState('1.0700');
    const [spreadBps, setSpreadBps] = useState('25');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await onPublishRate(pair, parseFloat(midRate), parseInt(spreadBps, 10));
    };

    return (
        <div className="card shadow-sm mb-4">
            <div className="card-header bg-white fw-semibold">
                Treasury FX Rate Desk (Admin Write-Through to Redis &amp; Audit DB)
            </div>
            <div className="card-body">
                <form onSubmit={handleSubmit} className="row g-2 align-items-end mb-4">
                    <div className="col-md-3">
                        <label className="form-label small fw-semibold">Currency Pair</label>
                        <select className="form-select form-select-sm" value={pair} onChange={(e) => setPair(e.target.value)}>
                            <option value="CHF_EUR">CHF_EUR</option>
                            <option value="EUR_CHF">EUR_CHF</option>
                            <option value="CHF_USD">CHF_USD</option>
                            <option value="USD_CHF">USD_CHF</option>
                            <option value="EUR_USD">EUR_USD</option>
                            <option value="USD_EUR">USD_EUR</option>
                        </select>
                    </div>
                    <div className="col-md-3">
                        <label className="form-label small fw-semibold">Wholesale Mid-Rate</label>
                        <input
                            type="number"
                            step="0.0001"
                            className="form-control form-control-sm"
                            value={midRate}
                            onChange={(e) => setMidRate(e.target.value)}
                            required
                        />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label small fw-semibold">Bank Spread (bps)</label>
                        <input
                            type="number"
                            min="0"
                            max="5000"
                            className="form-control form-control-sm"
                            value={spreadBps}
                            onChange={(e) => setSpreadBps(e.target.value)}
                            required
                        />
                    </div>
                    <div className="col-md-3">
                        <button type="submit" className="btn btn-dark btn-sm w-100">
                            Publish Bank Rate
                        </button>
                    </div>
                </form>

                <div className="table-responsive">
                    <table className="table table-sm table-hover align-middle mb-0">
                        <thead className="table-light">
                        <tr>
                            <th>Pair</th>
                            <th className="text-end">Mid-Rate</th>
                            <th className="text-end">Spread (bps)</th>
                            <th className="text-end">Effective Client Rate</th>
                            <th>Updated By</th>
                        </tr>
                        </thead>
                        <tbody>
                        {rates.map((r) => (
                            <tr key={r.id}>
                                <td className="fw-semibold">{r.currencyPair}</td>
                                <td className="text-end">{r.midRate.toFixed(6)}</td>
                                <td className="text-end text-muted">{r.spreadBps} bps</td>
                                <td className="text-end fw-bold text-primary">{r.effectiveRate.toFixed(6)}</td>
                                <td><code>{r.updatedBy}</code></td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}