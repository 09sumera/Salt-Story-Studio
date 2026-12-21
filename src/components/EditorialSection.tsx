import type { ReactNode } from 'react';
export function EditorialSection({eyebrow,title,children,tone='buttermilk'}:{eyebrow:string;title:string;children:ReactNode;tone?:'buttermilk'|'blue'|'burgundy'}){return <section className={`editorial-section tone-${tone}`}><div className="container"><p className="eyebrow">{eyebrow}</p><h2 className="editorial">{title}</h2>{children}</div></section>;}
