import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

interface RouterContextValue {
  pathname: string;
  search: string;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterContextValue>({
  pathname: '/',
  search: '',
  navigate: () => {},
});

function normalizePath(rawPath: string): string {
  if (!rawPath || rawPath === '/') return '/';
  const cleaned = rawPath.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

function splitUrl(rawUrl: string): { path: string; search: string } {
  const qIndex = rawUrl.indexOf('?');
  if (qIndex === -1) {
    return { path: normalizePath(rawUrl), search: '' };
  }
  return {
    path: normalizePath(rawUrl.slice(0, qIndex)),
    search: rawUrl.slice(qIndex),
  };
}

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [pathname, setPathname] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return normalizePath(window.location.pathname);
    }
    return '/';
  });
  const [search, setSearch] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return window.location.search || '';
    }
    return '';
  });

  useEffect(() => {
    const onPopState = () => {
      setPathname(normalizePath(window.location.pathname));
      setSearch(window.location.search || '');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const { path: cleanPath, search: nextSearch } = splitUrl(to);
    const fullTarget = `${cleanPath}${nextSearch}`;
    const currentFull = `${normalizePath(window.location.pathname)}${window.location.search || ''}`;
    if (currentFull !== fullTarget) {
      window.history.pushState({}, '', fullTarget);
    }
    setPathname(cleanPath);
    setSearch(nextSearch);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  return (
    <RouterContext.Provider value={{ pathname, search, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  return useContext(RouterContext);
}

export interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
  params?: Record<string, string>;
}

export const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  ({ to, params, onClick, children, ...rest }, ref) => {
    const { navigate } = useRouter();
    let resolvedHref = to;
    if (params) {
      for (const [key, val] of Object.entries(params)) {
        resolvedHref = resolvedHref.replace(`$${key}`, val);
      }
    }

    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
      onClick?.(e);
      if (
        !e.defaultPrevented &&
        e.button === 0 &&
        !e.metaKey &&
        !e.altKey &&
        !e.ctrlKey &&
        !e.shiftKey
      ) {
        e.preventDefault();
        navigate(resolvedHref);
      }
    };

    return (
      <a ref={ref} href={resolvedHref} onClick={handleClick} {...rest}>
        {children}
      </a>
    );
  }
);

Link.displayName = 'Link';
