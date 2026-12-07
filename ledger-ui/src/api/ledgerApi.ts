import type { Account, JournalEntry, UserSession, FxQuote, FxRateItem } from '../types/ledger';

export const GATEWAY_URL = 'http://localhost:8081';

export const ledgerApi = {
    async getSession(): Promise<UserSession> {
        const res = await fetch(`${GATEWAY_URL}/bff/me`, { credentials: 'include' });
        return res.json();
    },

    async getAccounts(): Promise<Account[]> {
        const res = await fetch(`${GATEWAY_URL}/api/v1/accounts`, { credentials: 'include' });
        if (!res.ok) throw new Error(`Failed to fetch accounts (${res.status})`);
        return res.json();
    },

    async getJournalEntries(): Promise<JournalEntry[]> {
        const res = await fetch(`${GATEWAY_URL}/api/v1/journal-entries`, { credentials: 'include' });
        if (!res.ok) throw new Error(`Failed to fetch journal entries (${res.status})`);
        return res.json();
    },

    async createAccount(ownerName: string, currency: string, initialBalance: number): Promise<void> {
        const res = await fetch(`${GATEWAY_URL}/api/v1/accounts`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ownerName, currency, initialBalance }),
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.detail || `Failed to create account (${res.status})`);
        }
    },

    async submitPayment(
        fromAccountId: string,
        toAccountId: string,
        amount: number,
        description: string
    ): Promise<{ journalEntryId: string; status: string }> {
        const res = await fetch(`${GATEWAY_URL}/api/v1/payments`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                'Idempotency-Key': crypto.randomUUID(),
            },
            body: JSON.stringify({ fromAccountId, toAccountId, amount, description }),
        });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.detail || `Transfer failed (${res.status})`);
        }
        return data;
    },

    async getFxQuote(
        from: string,
        to: string,
        amount: number
    ): Promise<FxQuote> {
        const params = new URLSearchParams({
            from,
            to,
            amount: amount.toString(),
        });
        const res = await fetch(`${GATEWAY_URL}/api/v1/fx/quote?${params}`, {
            credentials: 'include',
        });
        if (!res.ok) {
            throw new Error(`Failed to fetch FX quote (${res.status})`);
        }
        return res.json();
    },

    async getFxRates(): Promise<FxRateItem[]> {
        const res = await fetch(`${GATEWAY_URL}/api/v1/fx/rates`, { credentials: 'include' });
        if (!res.ok) throw new Error(`Failed to fetch FX rates (${res.status})`);
        return res.json();
    },

    async updateFxRate(currencyPair: string, midRate: number, spreadBps: number): Promise<FxRateItem> {
        const res = await fetch(`${GATEWAY_URL}/api/v1/admin/fx-rates`, {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ currencyPair, midRate, spreadBps }),
        });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.detail || `Failed to update FX rate (${res.status})`);
        }
        return data;
    },
};