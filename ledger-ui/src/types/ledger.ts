export interface UserSession {
    authenticated: boolean;
    username?: string;
    subject?: string;
    roles?: string[];
}

export interface Account {
    id: string;
    ownerSubject: string;
    ownerName: string;
    currency: string;
    balance: number;
    version: number;
}

export interface Posting {
    id: string;
    accountId: string;
    direction: 'DEBIT' | 'CREDIT';
    amount: number;
    currency: string;
}

export interface JournalEntry {
    id: string;
    idempotencyKey: string;
    description: string;
    createdAt: string;
    postings: Posting[];
}

export interface FxQuote {
    fromCurrency: string;
    toCurrency: string;
    rate: number;
    sourceAmount: number;
    convertedAmount: number;
}

export interface FxRateItem {
    id: string;
    currencyPair: string;
    midRate: number;
    spreadBps: number;
    effectiveRate: number;
    updatedBy: string;
    createdAt: string;
}