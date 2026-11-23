import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { ensureSampleData, getRoots, parentOf } from '../services/fsService';

const ExplorerContext = createContext(null);

// Поточна коренева директорія, поточна папка та лічильник оновлень вмісту
export function ExplorerProvider({ children }) {
  const roots = useMemo(() => {
    ensureSampleData();
    return getRoots();
  }, []);
  const [rootKey, setRootKey] = useState('document');
  const [cwd, setCwd] = useState(roots[0].uri);
  const [version, setVersion] = useState(0);

  const root = roots.find((r) => r.key === rootKey);

  const openRoot = useCallback(
    (key) => {
      setRootKey(key);
      setCwd(roots.find((r) => r.key === key).uri);
    },
    [roots]
  );

  const open = useCallback((uri) => setCwd(uri), []);
  const up = useCallback(() => setCwd((c) => (c === root.uri ? c : parentOf(c))), [root]);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  // Параметри маршруту для екранів файлу / інформації: корінь + відносний шлях
  const paramsFor = useCallback(
    (item) => ({
      root: rootKey,
      path: item.uri
        .slice(root.uri.length)
        .split('/')
        .filter(Boolean)
        .map(decodeURIComponent)
        .join('/'),
      dir: item.isDirectory ? '1' : '0',
      name: item.name,
    }),
    [rootKey, root]
  );

  // Сегменти шляху для breadcrumb: [{ name, uri }]
  const breadcrumbs = useMemo(() => {
    const rel = cwd.slice(root.uri.length).split('/').filter(Boolean);
    const items = [{ name: root.label, uri: root.uri }];
    let acc = root.uri;
    for (const part of rel) {
      acc = `${acc}/${part}`;
      items.push({ name: decodeURIComponent(part), uri: acc });
    }
    return items;
  }, [cwd, root]);

  const value = useMemo(
    () => ({ roots, root, rootKey, cwd, isRoot: cwd === root.uri, breadcrumbs, version, openRoot, open, up, refresh, paramsFor }),
    [roots, root, rootKey, cwd, breadcrumbs, version, openRoot, open, up, refresh, paramsFor]
  );

  return <ExplorerContext.Provider value={value}>{children}</ExplorerContext.Provider>;
}

export function useExplorer() {
  const ctx = useContext(ExplorerContext);
  if (!ctx) throw new Error('useExplorer() має викликатися всередині <ExplorerProvider>');
  return ctx;
}
