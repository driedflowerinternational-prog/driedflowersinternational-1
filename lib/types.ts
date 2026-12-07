export type Product = {
  id: string;
  name: string;
  cat: string;
  desc: string;
  feats: string[];
  uses: string[];
  spec: string;
  imgs: string[];
  extra?: { f: string; c: string }[];
  featured?: boolean;
  aliases?: string[];
};

export type Collection = { id: string; name: string; cover: string; intro: string };

export type Opts = { finish: string; colour: string; custom: string; stick: string; length: string; bunch: string; qty: string; note: string };
export type Entry = { k: string; id: string; o: Opts | null };
export type Finish = { k: string; n: string; colours?: [string, string][]; pine?: boolean };
