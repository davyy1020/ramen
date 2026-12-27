import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { BagDrawer } from './components/BagDrawer';
import { CraftScrollMovie } from './components/CraftScrollMovie';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroShowcase } from './components/HeroShowcase';
import { JapaneseMarquee } from './components/JapaneseMarquee';
import { ManifestoScrub } from './components/ManifestoScrub';
import { MenuExplorer } from './components/MenuExplorer';
import { OutletSection } from './components/OutletSection';
import { PromotionsAndApp } from './components/PromotionsAndApp';
import { ScrollBowlTransition } from './components/ScrollBowlTransition';
import { Toast } from './components/Toast';
import { UdonBuilder, type BuilderEntryPrompt } from './components/UdonBuilder';
import { HERO_SLIDES, getMenuItemById, type HeroSlide } from './data/menu';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useSectionNavigation } from './hooks/useSectionNavigation';
import { smoothScrollToElement, useSmoothScroll } from './hooks/useSmoothScroll';
import { builderReducer, initialBuilderState, type BuilderAction } from './state/builder';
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
  const hasUserTouchedBuilderRef = useRef(false);
  const lastScrollSyncedSlideRef = useRef<string | null>(null);
  const activeHeroIndexRef = useRef(activeHeroIndex);
  const builderBaseIdRef = useRef(builderState.baseId);
  activeHeroIndexRef.current = activeHeroIndex;
  builderBaseIdRef.current = builderState.baseId;

  const reducedMotion = useReducedMotion();
  const activeSection = useSectionNavigation();
  const bagCount = getCartCount(cart);

  const handleUserBuilderDispatch = useCallback((action: BuilderAction) => {
    hasUserTouchedBuilderRef.current = true;
    dispatchBuilder(action);
  }, []);

  // State continuity: scrolling manually from Hero -> Builder syncs untouched Builder base
  // to the active Hero dish instead of silently landing on Kake, while preserving customized bowls.
  const syncUntouchedBuilderOnScroll = useCallback((progress: number) => {
    if (progress < 0.35 || hasUserTouchedBuilderRef.current) return;
    const slide = HERO_SLIDES[activeHeroIndexRef.current] ?? HERO_SLIDES[0];
    if (lastScrollSyncedSlideRef.current === slide.id) return;
    lastScrollSyncedSlideRef.current = slide.id;

    if (slide.builderBaseId) {
      if (builderBaseIdRef.current !== slide.builderBaseId) {
        dispatchBuilder({ type: 'CHOOSE_BASE', baseId: slide.builderBaseId });
      }
      setBuilderPrompt({
        kind: 'base-applied',
        requestedBaseId: slide.builderBaseId,
        requestedLabel: slide.headline,
      });
    } else {
      setBuilderPrompt({
        kind: 'choose-base',
        requestedBaseId: null,
        requestedLabel: slide.headline,
      });
    }
  }, []);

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

  const scrollToElement = useCallback((id: string) => {
    smoothScrollToElement(id, 1.0);
  }, []);

  // Synchronize Hero CTA with Builder without silently overriding existing user toppings or hiding base mismatches
  const handleBuildFromHero = useCallback(
    (slide: HeroSlide) => {
      hasUserTouchedBuilderRef.current = true;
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
    hasUserTouchedBuilderRef.current = true;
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

  useSmoothScroll(reducedMotion, isAnyModalOpen);

  return (
    <>
      <div className="v12-app-shell" inert={isAnyModalOpen || undefined}>
        <a href="#main-content" className="skip-link">
          Langsung ke konten utama
        </a>

        <Header
          activeSection={activeSection}
          bagCount={bagCount}
          reducedMotion={reducedMotion}
          onOpenBag={handleOpenBag}
        />

        <main id="main-content">
          <CraftScrollMovie reducedMotion={reducedMotion} />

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
            dispatchBuilder={handleUserBuilderDispatch}
            builderBowlRef={builderBowlRef}
            bowlHiddenByScroll={handoffActive}
            reducedMotion={reducedMotion}
            entryPrompt={builderPrompt}
            onDismissEntryPrompt={() => setBuilderPrompt(null)}
            onSummaryOpenChange={setSummaryModalOpen}
            onSaveCombination={handleSaveCustom}
            onOpenBag={handleOpenBag}
          />

          <JapaneseMarquee
            variant="lacquer"
            reducedMotion={reducedMotion}
            items={[
              'SANUKI HANDMADE UDON',
              'KUAH DASHI HANGAT',
              'TEMPURA RENYAH',
              '手打ちうどん',
              'DARI DAPUR KE MEJA',
            ]}
          />

          <ManifestoScrub reducedMotion={reducedMotion} />

          <MenuExplorer
            reducedMotion={reducedMotion}
            onAddMenu={handleAddMenu}
            externalSearchRequest={menuSearchRequest}
          />

          <JapaneseMarquee
            variant="washi"
            reverse
            reducedMotion={reducedMotion}
            items={[
              'ADONAN SEGAR HARIAN',
              'KALDU OTENTIK JEPANG',
              'RACIK SESUAI SELERA',
              '出来立ての味',
              'HANGAT DI SETIAP SUAPAN',
            ]}
          />

          <PromotionsAndApp reducedMotion={reducedMotion} />
          <OutletSection reducedMotion={reducedMotion} />
        </main>

        <Footer reducedMotion={reducedMotion} />

        {/* V14 Unified Photorealistic Reversible Scroll Bowl Tilt + Parting Noren Handoff */}
        <ScrollBowlTransition
          heroBowlRef={heroBowlRef}
          builderBowlRef={builderBowlRef}
          activeHeroIndex={activeHeroIndex}
          builderBaseId={builderState.baseId}
          builderSideIds={builderState.sideIds}
          reducedMotion={reducedMotion}
          onHandoffActiveChange={setHandoffActive}
          onScrollProgress={syncUntouchedBuilderOnScroll}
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
