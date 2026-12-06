import type { JournalEntry } from '../types/ledger';

interface JournalEntriesTableProps {
    entries: JournalEntry[];
}

export function JournalEntriesTable({ entries }: JournalEntriesTableProps) {
    return (
        <div className="card shadow-sm mb-4">
            <div className="card-header fw-semibold">Global Double-Entry Journal Audit Log (Admin Only)</div>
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
                    {entries.length === 0 ? (
                        <tr>
                            <td colSpan={4} className="text-center text-muted py-4">No journal entries recorded yet.</td>
                        </tr>
                    ) : (
                        entries.map((entry) => (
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
