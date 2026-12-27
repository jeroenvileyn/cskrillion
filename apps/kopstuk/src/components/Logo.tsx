export function Logo({ big = false }: { big?: boolean }) {
  return (
    <span className={big ? "ks-logo big" : "ks-logo"}>
      kop<b>stuk</b>
    </span>
  );
}
