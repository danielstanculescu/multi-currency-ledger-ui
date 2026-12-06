import { useMemo, useState } from 'react';
import type { JournalEntry } from '../types/ledger';

interface JournalEntriesTableProps {
    entries: JournalEntry[];
}

export function JournalEntriesTable({ entries }: JournalEntriesTableProps) {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredEntries = useMemo(() => {
        if (!searchTerm.trim()) return entries;
        const query = searchTerm.toLowerCase();
        return entries.filter(
            (entry) =>
                entry.description.toLowerCase().includes(query) ||
                entry.id.toLowerCase().includes(query) ||
                entry.idempotencyKey.toLowerCase().includes(query)
        );
    }, [entries, searchTerm]);

    return (
        <div className="card shadow-sm mb-4">
            <div className="card-header bg-white py-3">
                <div className="row g-2 align-items-center">
                    <div className="col-md-7 fw-semibold">
                        Global Double-Entry Journal Audit Log (Admin Only){' '}
                        <span className="badge bg-light text-dark border ms-1">{filteredEntries.length}</span>
                    </div>
                    <div className="col-md-5">
                        <input
                            type="search"
                            className="form-control form-control-sm"
                            placeholder="Filter by description, Journal ID, or Idempotency Key..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                    <tr>
                        <th>Journal ID</th>
                        <th>Description</th>
                        <th>Idempotency Key</th>
                        <th>Balanced Postings</th>
                    </tr>
                    </thead>
                    <tbody>
                    {filteredEntries.length === 0 ? (
                        <tr>
                            <td colSpan={4} className="text-center text-muted py-4">
                                No matching journal entries found.
                            </td>
                        </tr>
                    ) : (
                        filteredEntries.map((entry) => (
                            <tr key={entry.id}>
                                <td><code>{entry.id}</code></td>
                                <td>{entry.description}</td>
                                <td><code>{entry.idempotencyKey}</code></td>
                                <td>
                                    {entry.postings.map((p) => (
                                        <div key={p.id} className="mb-1">
                        <span className={`badge me-2 ${p.direction === 'CREDIT' ? 'bg-success' : 'bg-danger'}`}>
                          {p.direction}
                        </span>
                                            <strong>{p.amount.toFixed(4)} {p.currency}</strong>{' '}
                                            <small className="text-muted">({p.accountId.slice(0, 8)}…)</small>
                                        </div>
                                    ))}
                                </td>
                            </tr>
                        ))
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
