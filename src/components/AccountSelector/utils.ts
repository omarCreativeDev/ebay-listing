import { Variant } from 'context/AccountContext/interfaces';
import { ACCOUNT_IDS } from './constants';

// "Soukayna (poke_relics)": the person's name plus their eBay seller id.
export const getAccountLabel = (id: Variant) => {
  const account = ACCOUNT_IDS.find((a) => a.id === id);
  return account ? `${account.name} (${account.id})` : id;
};
