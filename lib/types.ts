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
