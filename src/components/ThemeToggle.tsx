import styles from './ThemeToggle.module.css';

export type Theme = 'light' | 'dark' | 'auto';

type Props = {
  theme: Theme;
  onChange: (t: Theme) => void;
};

const OPTIONS: { value: Theme; icon: string; label: string }[] = [
  { value: 'light', icon: '☀', label: '浅色' },
  { value: 'dark', icon: '☾', label: '深色' },
  { value: 'auto', icon: '◐', label: '跟随系统' },
];

export function ThemeToggle({ theme, onChange }: Props) {
  return (
    <div className={styles.group} role="radiogroup" aria-label="主题">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={theme === opt.value}
          className={`${styles.btn} ${theme === opt.value ? styles.btnActive : ''}`}
          onClick={() => onChange(opt.value)}
          title={opt.label}
        >
          <span className={styles.icon}>{opt.icon}</span>
        </button>
      ))}
    </div>
  );
}
