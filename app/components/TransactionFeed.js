import SchefterTransactionFeed from './SchefterTransactionFeed';
import { getEditionData } from '../../lib/edition-data';
import { getTransactionWire } from '../../lib/transaction-wire.mjs';

export default async function TransactionFeed() {
  let edition;
  try {
    edition = await getEditionData('league-of-ordinary-gentlemen');
  } catch (error) {
    console.error('Could not load LOOG transaction wire', error);
  }
  const wire = getTransactionWire(edition);
  if (!wire.fresh) return <div className="parodyNote">CURRENT TRANSACTIONS ARE TEMPORARILY UNAVAILABLE.</div>;
  return <SchefterTransactionFeed transactions={wire.transactions} maxItems={20}/>;
}
