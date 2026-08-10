import Logo from "./Logo";

function KhatmineLogo({ size = 22 }) {
  return <Logo size={size} style={{ display: "block", color: "var(--text-primary)" }} />;
}

export default function Header() {
  return (
    <div style={styles.header}>
      <div style={styles.topBar}>
        <div style={{ width: 40 }} />
        <div style={styles.brand}>
          <KhatmineLogo size={22} />
        </div>
        <div style={{ width: 40 }} />
      </div>
    </div>
  );
}

const styles = {
  header: {
    textAlign: "center",
    marginBottom: 16,
    paddingTop: 8,
  },
  topBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
};
