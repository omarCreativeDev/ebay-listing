export interface AccountContextType {
  ebayId: Variant;
  setEbayId: (id: Variant) => void;
}

export type Variant = 'tcg_gems' | 'poke_relics';
