type Stage = "boot" | "scan" | "desktop";

interface NavGuideProps {
  stage: Stage;
}

const Key = ({ children }: { children: React.ReactNode }) => <span className="nav-key">{children}</span>;

export default function NavGuide({ stage }: NavGuideProps) {
  const contextGroup =
    stage === "boot" ? (
      <div className="nav-group">
        <span className="nav-keys">
          <Key>⏎</Key>
        </span>
        POWER ON
      </div>
    ) : stage === "scan" ? (
      <div className="nav-group">
        <span className="nav-keys">
          <Key>⏎</Key>
        </span>
        CONTINUE
      </div>
    ) : (
      <div className="nav-group">
        <span className="nav-keys">
          <Key>↑</Key>
          <Key>↓</Key>
        </span>
        SELECT
      </div>
    );

  return (
    <section className="nav-plate" aria-label="Navigation instructions">
      <div className="nav-plate-title">
        System navigation
        <span>Always available</span>
      </div>

      <div className="nav-groups">
        {contextGroup}
        <div className="nav-group">
          <span className="nav-keys">
            <Key>←</Key>
            <Key>→</Key>
          </span>
          PANELS
        </div>
        <div className="nav-group">
          <span className="nav-keys">
            <Key>⏎</Key>
          </span>
          OPEN
        </div>
        <div className="nav-group">
          <span className="nav-keys">
            <Key>⌫</Key>
          </span>
          BACK
        </div>
        <div className="nav-group">
          <span className="nav-keys">
            <Key>ESC</Key>
          </span>
          CLOSE
        </div>
        <div className="nav-group">
          <span className="nav-keys">
            <Key>H</Key>
          </span>
          HOME
        </div>
        <div className="nav-group">
          <span className="nav-keys">
            <Key>R</Key>
          </span>
          RECOVERY
        </div>
        <div className="nav-group">
          <span className="nav-keys">
            <Key>S</Key>
          </span>
          SETTINGS
        </div>
      </div>

      <div className="nav-touch">
        <span>
          <b>Tap</b> select
        </span>
        <span>
          <b>Open</b> button
        </span>
        <span>
          <b>Double-tap</b> open
        </span>
        <span>
          <b>Back / Home</b> on screen
        </span>
        <span>
          Keys: ↑↓ · ⏎ · ⌫ · ESC · H · R · S
        </span>
      </div>

      <p className="nav-mouse">Mouse: click to select · double-click to open</p>
    </section>
  );
}
