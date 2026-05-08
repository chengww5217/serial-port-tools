import { useEffect, useState } from 'react';

const MOBILE_QUERY = '(max-width: 720px)';

// 720 是 SidePanel + 中央 + TopBar 配置项可以舒服并排展示的最小宽度，
// 低于该阈值就切换到「抽屉 + 紧凑顶栏 + 单列」的移动端布局。
export function useIsMobile() {
  const [mobile, setMobile] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(MOBILE_QUERY).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const apply = () => setMobile(mq.matches);
    apply();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
    const legacy = mq as MediaQueryList & {
      addListener?: (cb: () => void) => void;
      removeListener?: (cb: () => void) => void;
    };
    legacy.addListener?.(apply);
    return () => legacy.removeListener?.(apply);
  }, []);
  return mobile;
}
