// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useIsMobile } from '../hooks/use-mobile';
import { SidebarMenuSkeleton } from '../components/ui/sidebar';
import { Toaster } from '../components/ui/sonner';
import { Carousel, CarouselNext, CarouselPrevious } from '../components/ui/carousel';

const embla = vi.hoisted(() => {
  const state = { index: 0 };
  const listeners = new Map<string, Set<() => void>>();
  const api = {
    canScrollPrev: () => state.index > 0,
    canScrollNext: () => state.index < 2,
    on: (event: string, listener: () => void) => {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event)!.add(listener);
      return api;
    },
    off: (event: string, listener: () => void) => {
      listeners.get(event)?.delete(listener);
      return api;
    },
    scrollPrev: vi.fn(),
    scrollNext: vi.fn(),
  };
  return { state, listeners, api };
});

vi.mock('embla-carousel-react', () => ({ default: () => [vi.fn(), embla.api] }));
vi.mock('sonner', () => ({ Toaster: ({ theme }: { theme: string }) => <output data-theme={theme} /> }));

const roots: Root[] = [];
function mount(node: ReactNode) {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  roots.push(root);
  act(() => root.render(node));
  return container;
}

function MobileProbe() {
  return <output>{String(useIsMobile())}</output>;
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  document.documentElement.className = '';
  embla.state.index = 0;
  embla.listeners.clear();
});
afterEach(() => {
  act(() => { for (const root of roots.splice(0)) root.unmount(); });
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('UI external subscriptions', () => {
  it('reads the initial mobile viewport, reacts to changes, and removes its listener', () => {
    const media = Object.assign(new EventTarget(), { matches: true });
    vi.stubGlobal('matchMedia', vi.fn(() => media));
    const remove = vi.spyOn(media, 'removeEventListener');
    const container = mount(<MobileProbe />);
    expect(container.textContent).toBe('true');
    act(() => { media.matches = false; media.dispatchEvent(new Event('change')); });
    expect(container.textContent).toBe('false');
    act(() => roots.pop()!.unmount());
    expect(remove).toHaveBeenCalledWith('change', expect.any(Function));
  });

  it('starts with the DOM theme and updates when the root class changes', async () => {
    document.documentElement.classList.add('dark');
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
    const container = mount(<Toaster />);
    expect(container.querySelector('output')?.dataset.theme).toBe('dark');
    await act(async () => { document.documentElement.className = 'light'; });
    expect(container.querySelector('output')?.dataset.theme).toBe('light');
    act(() => roots.pop()!.unmount());
    expect(disconnect).toHaveBeenCalled();
  });

  it('keeps skeleton widths stable across rerenders', () => {
    const container = mount(<SidebarMenuSkeleton />);
    const selector = '[data-sidebar="menu-skeleton-text"]';
    const before = (container.querySelector(selector) as HTMLElement).style.getPropertyValue('--skeleton-width');
    act(() => roots[0].render(<SidebarMenuSkeleton showIcon />));
    const after = (container.querySelector(selector) as HTMLElement).style.getPropertyValue('--skeleton-width');
    expect(after).toBe(before);
    expect(parseInt(after)).toBeGreaterThanOrEqual(50);
    expect(parseInt(after)).toBeLessThan(90);
  });

  it('updates carousel controls on selection and reinitialization and cleans up both events', () => {
    const container = mount(<Carousel><CarouselPrevious /><CarouselNext /></Carousel>);
    const buttons = container.querySelectorAll('button');
    expect(buttons[0].disabled).toBe(true);
    expect(buttons[1].disabled).toBe(false);
    act(() => { embla.state.index = 2; embla.listeners.get('select')?.forEach(listener => listener()); });
    expect(buttons[0].disabled).toBe(false);
    expect(buttons[1].disabled).toBe(true);
    act(() => { embla.state.index = 0; embla.listeners.get('reInit')?.forEach(listener => listener()); });
    expect(buttons[0].disabled).toBe(true);
    expect(buttons[1].disabled).toBe(false);
    act(() => roots.pop()!.unmount());
    expect(embla.listeners.get('select')?.size).toBe(0);
    expect(embla.listeners.get('reInit')?.size).toBe(0);
  });
});
