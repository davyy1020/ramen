import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { BagDrawer } from './components/BagDrawer';
import { CraftStory } from './components/CraftStory';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroShowcase } from './components/HeroShowcase';
import { MenuExplorer } from './components/MenuExplorer';
import { OutletSection } from './components/OutletSection';
import { PromotionsAndApp } from './components/PromotionsAndApp';
import { ScrollBowlTransition } from './components/ScrollBowlTransition';
import { Toast } from './components/Toast';
import { UdonBuilder } from './components/UdonBuilder';
import { getMenuItemById } from './data/menu';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useSectionNavigation } from './hooks/useSectionNavigation';
import { builderReducer, initialBuilderState } from './state/builder';
import { cartReducer, getCartCount } from './state/cart';
import { loadCartFromStorage, saveCartToStorage } from './state/storage';

export function App() {
  const [cart, dispatchCart] = useReducer(cartReducer, undefined, () =>
    loadCartFromStorage(),
  );
  const [builderState, dispatchBuilder] = useReducer(
    builderReducer,
    initialBuilderState,
  );
  const [activeHeroIndex, setActiveHeroIndex] = useState(0);
  const [handoffActive, setHandoffActive] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const heroBowlRef = useRef<HTMLDivElement | null>(null);
  const builderBowlRef = useRef<HTMLDivElement | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const reducedMotion = useReducedMotion();
  const activeSection = useSectionNavigation();
  const bagCount = getCartCount(cart);

  useEffect(() => {
    saveCartToStorage(cart);
  }, [cart]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3600);
  }, []);

  const handleOpenBag = useCallback((triggerEl: HTMLButtonElement | null) => {
    lastTriggerRef.current = triggerEl;
    setBagOpen(true);
  }, []);

  const handleCloseBag = useCallback(() => {
    setBagOpen(false);
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  const handleSaveCustom = useCallback(
    (baseId: string, sideIds: string[]) => {
      dispatchCart({ type: 'ADD_CUSTOM', baseId, sideIds });
      const baseName = getMenuItemById(baseId)?.name ?? 'Udon';
      const suffix = sideIds.length > 0 ? ` + ${sideIds.length} bahan` : '';
      showToast(`Tersimpan ke bag demo: ${baseName}${suffix}`);
    },
    [showToast],
  );

  const handleAddMenu = useCallback(
    (menuId: string) => {
      dispatchCart({ type: 'ADD_MENU', menuId });
      const itemName = getMenuItemById(menuId)?.name ?? 'Menu';
      showToast(`Tersimpan ke bag demo: ${itemName}`);
    },
    [showToast],
  );

  return (
    <>
      <a href="#main-content" className="skip-link">
        Langsung ke konten utama
      </a>

      <Header
        activeSection={activeSection}
        bagCount={bagCount}
        onOpenBag={handleOpenBag}
      />

      <main id="main-content">
        <HeroShowcase
          activeIndex={activeHeroIndex}
          onSelectIndex={setActiveHeroIndex}
          heroBowlRef={heroBowlRef}
          bowlHiddenByScroll={handoffActive}
          reducedMotion={reducedMotion}
        />

        <UdonBuilder
          builderState={builderState}
          dispatchBuilder={dispatchBuilder}
          builderBowlRef={builderBowlRef}
          bowlHiddenByScroll={handoffActive}
          reducedMotion={reducedMotion}
          onSaveCombination={handleSaveCustom}
          onOpenBag={handleOpenBag}
        />

        <MenuExplorer reducedMotion={reducedMotion} onAddMenu={handleAddMenu} />
        <CraftStory reducedMotion={reducedMotion} />
        <PromotionsAndApp />
        <OutletSection />
      </main>

      <Footer />

      {/* V6 Scroll-Driven Shared Bowl Handoff between Hero (#home) and Builder (#build) */}
      <ScrollBowlTransition
        heroBowlRef={heroBowlRef}
        builderBowlRef={builderBowlRef}
        activeHeroIndex={activeHeroIndex}
        builderBaseId={builderState.baseId}
        builderSideIds={builderState.sideIds}
        reducedMotion={reducedMotion}
        onHandoffActiveChange={setHandoffActive}
      />

      <BagDrawer
        open={bagOpen}
        cart={cart}
        onClose={handleCloseBag}
        onIncrement={(lineId) => dispatchCart({ type: 'INCREMENT_QTY', lineId })}
        onDecrement={(lineId) => dispatchCart({ type: 'DECREMENT_QTY', lineId })}
        onRemove={(lineId) => dispatchCart({ type: 'REMOVE_LINE', lineId })}
        onClear={() => {
          dispatchCart({ type: 'CLEAR' });
          showToast('Bag demo dikosongkan');
        }}
      />

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </>
  );
}

export default App;
