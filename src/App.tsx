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
import { UdonBuilder, type BuilderEntryPrompt } from './components/UdonBuilder';
import { getMenuItemById, type HeroSlide } from './data/menu';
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
  const [summaryModalOpen, setSummaryModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [builderPrompt, setBuilderPrompt] = useState<BuilderEntryPrompt | null>(null);
  const [menuSearchRequest, setMenuSearchRequest] = useState<{
    query: string;
    nonce: number;
  } | null>(null);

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
    }, 3400);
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

  const scrollToElement = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el || typeof el.scrollIntoView !== 'function') return;
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    },
    [reducedMotion],
  );

  // Synchronize Hero CTA with Builder without silently overriding existing user toppings or hiding base mismatches
  const handleBuildFromHero = useCallback(
    (slide: HeroSlide) => {
      if (slide.builderBaseId) {
        if (builderState.sideIds.length > 0 && builderState.baseId !== slide.builderBaseId) {
          setBuilderPrompt({
            kind: 'confirm-switch',
            requestedBaseId: slide.builderBaseId,
            requestedLabel: slide.headline,
          });
        } else {
          dispatchBuilder({ type: 'CHOOSE_BASE', baseId: slide.builderBaseId });
          setBuilderPrompt({
            kind: 'base-applied',
            requestedBaseId: slide.builderBaseId,
            requestedLabel: slide.headline,
          });
        }
      } else {
        setBuilderPrompt({
          kind: 'choose-base',
          requestedBaseId: null,
          requestedLabel: slide.headline,
        });
      }
      scrollToElement('build');
    },
    [builderState.baseId, builderState.sideIds.length, scrollToElement],
  );

  const handleStartFromKake = useCallback(() => {
    if (builderState.sideIds.length > 0 && builderState.baseId !== 'kake') {
      setBuilderPrompt({
        kind: 'confirm-switch',
        requestedBaseId: 'kake',
        requestedLabel: 'Kake Udon',
      });
    } else {
      dispatchBuilder({ type: 'CHOOSE_BASE', baseId: 'kake' });
      setBuilderPrompt({
        kind: 'base-applied',
        requestedBaseId: 'kake',
        requestedLabel: 'Kake Udon',
      });
    }
    scrollToElement('build');
  }, [builderState.baseId, builderState.sideIds.length, scrollToElement]);

  const handleOpenMenuSearch = useCallback(
    (prefillQuery = '') => {
      setMenuSearchRequest({ query: prefillQuery, nonce: Date.now() });
      requestAnimationFrame(() => {
        const input = document.getElementById('menu-search-input');
        if (input) {
          if (typeof input.scrollIntoView === 'function') {
            input.scrollIntoView({
              behavior: reducedMotion ? 'auto' : 'smooth',
              block: 'center',
            });
          }
          window.setTimeout(
            () => {
              input.focus({ preventScroll: true });
            },
            reducedMotion ? 0 : 280,
          );
        } else {
          scrollToElement('menu');
        }
      });
    },
    [reducedMotion, scrollToElement],
  );

  const handleSaveCustom = useCallback((baseId: string, sideIds: string[]) => {
    // MealSummaryModal itself confirms "Tersimpan di perangkat ini. Pesanan belum dikirim."
    // Suppress duplicate floating Toast so nothing ever covers the modal's bottom buttons!
    setToastMessage(null);
    dispatchCart({ type: 'ADD_CUSTOM', baseId, sideIds });
  }, []);

  const handleAddMenu = useCallback(
    (menuId: string) => {
      dispatchCart({ type: 'ADD_MENU', menuId });
      const itemName = getMenuItemById(menuId)?.name ?? 'Menu';
      showToast(`Tersimpan di perangkat ini: ${itemName}`);
    },
    [showToast],
  );

  const isAnyModalOpen = bagOpen || summaryModalOpen;

  return (
    <>
      <div className="v12-app-shell" inert={isAnyModalOpen || undefined}>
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
            onBuildFromHero={handleBuildFromHero}
            onStartFromKake={handleStartFromKake}
            onOpenMenuSearch={handleOpenMenuSearch}
          />

          <UdonBuilder
            builderState={builderState}
            dispatchBuilder={dispatchBuilder}
            builderBowlRef={builderBowlRef}
            bowlHiddenByScroll={handoffActive}
            reducedMotion={reducedMotion}
            entryPrompt={builderPrompt}
            onDismissEntryPrompt={() => setBuilderPrompt(null)}
            onSummaryOpenChange={setSummaryModalOpen}
            onSaveCombination={handleSaveCustom}
            onOpenBag={handleOpenBag}
          />

          <MenuExplorer
            reducedMotion={reducedMotion}
            onAddMenu={handleAddMenu}
            externalSearchRequest={menuSearchRequest}
          />
          <CraftStory reducedMotion={reducedMotion} />
          <PromotionsAndApp />
          <OutletSection />
        </main>

        <Footer />

        {/* V12 Scroll-Driven Shared Bowl & Synchronized Chopstick Wipe Handoff */}
        <ScrollBowlTransition
          heroBowlRef={heroBowlRef}
          builderBowlRef={builderBowlRef}
          activeHeroIndex={activeHeroIndex}
          builderBaseId={builderState.baseId}
          builderSideIds={builderState.sideIds}
          reducedMotion={reducedMotion}
          onHandoffActiveChange={setHandoffActive}
        />
      </div>

      <BagDrawer
        open={bagOpen}
        cart={cart}
        onClose={handleCloseBag}
        onIncrement={(lineId) => dispatchCart({ type: 'INCREMENT_QTY', lineId })}
        onDecrement={(lineId) => dispatchCart({ type: 'DECREMENT_QTY', lineId })}
        onRemove={(lineId) => dispatchCart({ type: 'REMOVE_LINE', lineId })}
        onClear={() => {
          dispatchCart({ type: 'CLEAR' });
          showToast('Simpanan lokal dikosongkan');
        }}
      />

      {!summaryModalOpen ? (
        <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
      ) : null}
    </>
  );
}

export default App;
