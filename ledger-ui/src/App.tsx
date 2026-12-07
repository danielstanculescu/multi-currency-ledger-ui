import { useEffect, useState } from 'react';
import { ledgerApi } from './api/ledgerApi';
import { AccountsTable } from './components/AccountsTable';
import { CreateAccountForm } from './components/CreateAccountForm';
import { JournalEntriesTable } from './components/JournalEntriesTable';
import { LoginCard } from './components/LoginCard';
import { Navbar } from './components/Navbar';
import { TransferForm } from './components/TransferForm';
import type { Account, JournalEntry, UserSession, FxRateItem } from './types/ledger';
import { SummaryCards } from './components/SummaryCards';
import {FxRateDesk} from "./components/FxRateDesk.tsx";

export function App() {
  const [session, setSession] = useState<UserSession>({ authenticated: false });
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [fxRates, setFxRates] = useState<FxRateItem[]>([]);

  const isAdmin = session.roles?.includes('ADMIN') ?? false;

  const refreshData = async () => {
    try {
      const me = await ledgerApi.getSession();
      setSession(me);
      if (!me.authenticated) return;

      const accList = await ledgerApi.getAccounts();
      setAccounts(accList);

      if (me.roles?.includes('ADMIN')) {
        setFxRates(await ledgerApi.getFxRates());
        const journalList = await ledgerApi.getJournalEntries();
        setEntries(journalList);
      }
    } catch (err) {
      setFeedback({ type: 'danger', text: (err as Error).message });
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleCreateAccount = async (ownerName: string, currency: string, initialBalance: number) => {
    setFeedback(null);
    try {
      await ledgerApi.createAccount(ownerName, currency, initialBalance);
      setFeedback({ type: 'success', text: 'Account created successfully.' });
      await refreshData();
    } catch (err) {
      setFeedback({ type: 'danger', text: (err as Error).message });
    }
  };

  const handleTransfer = async (fromId: string, toId: string, amount: number, description: string) => {
    setFeedback(null);
    try {
      const result = await ledgerApi.submitPayment(fromId, toId, amount, description);
      setFeedback({
        type: 'success',
        text: `Payment ${result.status} — Journal ID: ${result.journalEntryId}`,
      });
      await refreshData();
    } catch (err) {
      setFeedback({ type: 'danger', text: (err as Error).message });
    }
  };

  const handlePublishRate = async (currencyPair: string, midRate: number, spreadBps: number) => {
    setFeedback(null);
    try {
      const result = await ledgerApi.updateFxRate(currencyPair, midRate, spreadBps);
      setFeedback({
        type: 'success',
        text: `Published a new ${result.currencyPair} rate at midRate: ${result.midRate}, spreadBps: ${result.spreadBps} -> effectiveRate: ${result.effectiveRate}`
      })
      await refreshData();
    } catch (err) {
      setFeedback({type: 'danger', text: (err as Error).message});
    }
  };

  if (!session.authenticated) {
    return <LoginCard />;
  }

  return (
      <div className="bg-light min-vh-100 pb-5">
        <Navbar session={session} isAdmin={isAdmin} />

        <div className="container">
          {feedback && (
              <div className={`alert alert-${feedback.type} alert-dismissible fade show`} role="alert">
                {feedback.text}
                <button type="button" className="btn-close" onClick={() => setFeedback(null)} />
              </div>
          )}

          <SummaryCards
              accounts={accounts}
              journalCount={entries.length}
              isAdmin={isAdmin}
          />

          <div className="row g-4 mb-4">
            <div className="col-md-5">
              <CreateAccountForm defaultOwner={session.username || 'user'} onCreate={handleCreateAccount} />
            </div>
            <div className="col-md-7">
              <TransferForm accounts={accounts} onTransfer={handleTransfer} />
            </div>
          </div>

          <AccountsTable accounts={accounts} isAdmin={isAdmin} />

          <FxRateDesk rates={fxRates} onPublishRate={handlePublishRate} />

          {isAdmin && <JournalEntriesTable entries={entries} />}
        </div>
      </div>
  );
}

export default App;