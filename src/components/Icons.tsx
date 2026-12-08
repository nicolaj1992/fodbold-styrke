type P = { size?: number };
const s = (size = 22) => ({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true });

export const IHome = ({ size }: P) => (<svg {...s(size)}><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /></svg>);
export const ICal = ({ size }: P) => (<svg {...s(size)}><rect x="3" y="4.5" width="18" height="16.5" rx="3" /><path d="M3 9.5h18M8 2.5v4M16 2.5v4" /></svg>);
export const IDumbbell = ({ size }: P) => (<svg {...s(size)}><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" /></svg>);
export const IChart = ({ size }: P) => (<svg {...s(size)}><path d="M5 20V11M12 20V5M19 20v-6" /></svg>);
export const IGear = ({ size }: P) => (<svg {...s(size)}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>);
export const ICheck = ({ size }: P) => (<svg {...s(size)} strokeWidth={3}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>);
export const IBack = ({ size }: P) => (<svg {...s(size)}><path d="M15 18l-6-6 6-6" /></svg>);
export const INext = ({ size }: P) => (<svg {...s(size)}><path d="M9 18l6-6-6-6" /></svg>);
export const IPlay = ({ size }: P) => (<svg width={size ?? 18} height={size ?? 18} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M7 4.5v15l13-7.5z" /></svg>);
export const ISwap = ({ size }: P) => (<svg {...s(size)}><path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" /></svg>);
export const IInfo = ({ size }: P) => (<svg {...s(size)}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 7.5v.5" /></svg>);
export const IFire = ({ size }: P) => (<svg {...s(size)}><path d="M12 21c4 0 7-2.7 7-6.5 0-4-3.5-6-4-10-2.5 1.5-4 4-4 6.5-1-.5-2-2-2-3.5C7 9 5 11.5 5 14.5 5 18.3 8 21 12 21z" /></svg>);
export const IClock = ({ size }: P) => (<svg {...s(size)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>);
export const ISearch = ({ size }: P) => (<svg {...s(size)}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>);
export const IMove = ({ size }: P) => (<svg {...s(size)}><rect x="3" y="4.5" width="18" height="16.5" rx="3" /><path d="M3 9.5h18M10 15h6M13.5 12.5 16 15l-2.5 2.5" /></svg>);
