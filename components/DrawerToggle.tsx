type Props = {
  open: boolean;
  onToggle: () => void;
};

export default function DrawerToggle({ open, onToggle }: Props) {
  return (
    <button type="button" className="drawer-toggle" aria-expanded={open} onClick={onToggle}>
      {open ? 'Close drawers' : 'Open drawers'}
      <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="12" fill="var(--espresso)" />
        <path d="M7 10l5 5 5-5" fill="none" stroke="#fff5e4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
