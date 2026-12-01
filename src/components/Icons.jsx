export const Sprite = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
    <defs>
      <symbol id="logo" viewBox="0 0 56 56">
        <g fill="currentColor">
          <rect x="20" y="2" width="16" height="16" rx="4" transform="rotate(45 28 10)" />
          <rect x="34" y="16" width="16" height="16" rx="4" opacity=".55" transform="rotate(45 42 24)" />
          <rect x="6" y="16" width="16" height="16" rx="4" opacity=".8" transform="rotate(45 14 24)" />
          <rect x="20" y="30" width="16" height="16" rx="4" opacity=".35" transform="rotate(45 28 38)" />
        </g>
      </symbol>
      <symbol id="spin" viewBox="0 0 56 56">
        <g fill="currentColor">
          {[1, 0.3, 0.6, 0.2, 0.4, 0.5, 0.8, 0.1].map((o, i) => (
            <rect key={i} x="25" y="4" width="6" height="14" rx="3" opacity={o} transform={`rotate(${i * 45} 28 28)`} />
          ))}
        </g>
      </symbol>
      <symbol id="spark" viewBox="0 0 32 32">
        <path fill="currentColor" d="M16 4c.9 5.2 4.8 9.1 10 10-5.2.9-9.1 4.8-10 10-.9-5.2-4.8-9.1-10-10 5.2-.9 9.1-4.8 10-10z" />
        <circle fill="currentColor" cx="25" cy="25" r="2.2" />
        <circle fill="currentColor" cx="7" cy="7" r="1.6" />
      </symbol>
    </defs>
  </svg>
);

export const Use = ({ id, className }) => (
  <svg className={className} aria-hidden="true"><use href={`#${id}`} /></svg>
);

const S = (p) => ({ viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, ...p });

export const Bag = () => (
  <svg {...S()}><path d="M4.5 6.5h11l-.8 10h-9.4l-.8-10z" /><path d="M7.5 8.5V5.8a2.5 2.5 0 015 0v2.7" /></svg>
);
export const User = () => (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="8" cy="5" r="3" /><path d="M2 14.5c.6-3 3-4.5 6-4.5s5.4 1.5 6 4.5z" /></svg>
);
export const Close = () => (
  <svg {...S()}><path d="M5 5l10 10M15 5L5 15" /></svg>
);
export const Check = () => (
  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3 4.7-4.9" /></svg>
);
export const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
);
export const Moon = () => (
  <svg className="moon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M13.5 9.6A5.8 5.8 0 016.4 2.5a5.8 5.8 0 107.1 7.1z" /></svg>
);
export const Sun = () => (
  <svg className="sun" {...S()}>
    <circle cx="10" cy="10" r="3.6" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <path key={a} d="M10 1.8v1.8" transform={`rotate(${a} 10 10)`} />
    ))}
  </svg>
);
export const Truck = () => (
  <svg {...S()}><path d="M2 5.5h10v8H2zM12 8.5h3.2l2.8 2.8v2.2h-6" /><circle cx="5.5" cy="14.5" r="1.5" /><circle cx="14.5" cy="14.5" r="1.5" /></svg>
);
export const Leaf = () => (
  <svg {...S()}><path d="M4 16C4 9 8 4 16 4c0 8-5 12-12 12z" /><path d="M4 16l6-6" /></svg>
);
export const Shield = () => (
  <svg {...S()}><path d="M10 2.5l6 2.3v4.7c0 4-2.6 6.6-6 8-3.4-1.4-6-4-6-8V4.8z" /><path d="M7.5 10l1.8 1.8L13 8" /></svg>
);
export const Refresh = () => (
  <svg {...S()}><path d="M16 10a6 6 0 11-1.8-4.3M16 3.5v3h-3" /></svg>
);
export const Doctor = () => (
  <svg {...S()}><rect x="3" y="4" width="14" height="13" rx="2" /><path d="M3 8h14M7 2.5v3M13 2.5v3M8 12.5h4M10 10.5v4" /></svg>
);
export const Chat = () => (
  <svg {...S()}><path d="M3.5 4.5h13v9H8l-4.5 3z" /></svg>
);
