import React, {
    useMemo,
    useState,
    useEffect,
    Suspense,
} from "react";
import { Canvas } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { Leva } from "leva";
// --- DATA IMPORT REMOVED: Managed dynamically via context ---
import MiniMap from "../MiniMap";
import { DEFAULT_CONFIG, CONFIG } from "./gridConfig";
import { rigState, calculateGridDimensions, matchesFilter } from "./gridState";
import { useGridConfig } from "./useGridConfig";
import { Rig } from "./Rig";
import { GridCanvas } from "./GridCanvas";
import { UnifiedControlBar } from "../GridUI";
import Header from "../Header";
import { TopologyBackground } from "../TopologyBackground";
import "../HoloCardMaterial"; // Registers <holoCardMaterial /> with R3F
import { ShopProvider, useShop } from "../../context/ShopContext";
import ProductDetailPanel from "../ProductDetailPanel";
import CartDrawer from "../CartDrawer";
import AdminDashboard from "../AdminDashboard";

// --- CONTENT COMPONENT ---
function ShoeGridContent() {
    const [zoomTarget, setZoomTarget] = useState(null);
    const [initialZoom] = useState(DEFAULT_CONFIG.zoomOut);
    const [currentZoom, setCurrentZoom] = useState(DEFAULT_CONFIG.zoomOut);
    const controls = useGridConfig();

    // Context Integration
    const {
        searchQuery,
        wishlist,
        wishlistMode,
        activeShoe,
        setActiveShoe,
        colorFilter,
        setColorFilter,
        resolvedTheme,
        shoesCatalog,
    } = useShop();

    // --- Grid Stack State ---
    const [gridLayers, setGridLayers] = useState([]);
    const [activeCollectionIdx, setActiveCollectionIdx] = useState(0);

    // Initialize layers once shoesCatalog is populated
    useEffect(() => {
        if (gridLayers.length === 0 && shoesCatalog.length > 0) {
            setGridLayers([
                {
                    id: "init",
                    items: shoesCatalog.filter((s) => s.brand === "Nike"),
                    mode: "enter",
                    startTime: 0,
                }
            ]);
        }
    }, [shoesCatalog]);

    // Track zoom state for UI components
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentZoom(rigState.zoom);
        }, 50); // Update every 50ms
        return () => clearInterval(interval);
    }, []);

    // Sync R3F activeId to activeShoe in ShopContext
    const activeLayer = gridLayers[gridLayers.length - 1] || { items: [] };
    useEffect(() => {
        const interval = setInterval(() => {
            const activeId = rigState.activeId;
            if (activeId !== null && activeLayer && activeLayer.items && activeLayer.items[activeId]) {
                const shoe = activeLayer.items[activeId];
                if (!activeShoe || activeShoe.product_url !== shoe.product_url) {
                    setActiveShoe(shoe);
                }
            } else if (activeId === null && activeShoe !== null) {
                setActiveShoe(null);
            }
        }, 50);
        return () => clearInterval(interval);
    }, [activeLayer, activeShoe, setActiveShoe]);

    // Sync activeShoe clear to R3F activeId
    useEffect(() => {
        if (activeShoe === null && rigState.activeId !== null) {
            rigState.activeId = null;
        }
    }, [activeShoe]);

    const hasActiveSelection = activeShoe !== null;
    const isZoomedIn = currentZoom <= CONFIG.zoomIn + 0.5;

    // Responsive zoom for mobile viewports
    useEffect(() => {
        const updateResponsiveZoom = () => {
            const width = window.innerWidth;
            let newZoomOut;
            if (width < 480) {
                newZoomOut = 48; // Phone
            } else if (width < 768) {
                newZoomOut = 38; // Tablet portrait
            } else {
                newZoomOut = DEFAULT_CONFIG.zoomOut; // Desktop default (31)
            }
            CONFIG.zoomOut = newZoomOut;
            if (rigState.zoom > CONFIG.zoomIn + 2) {
                rigState.zoom = newZoomOut;
                setCurrentZoom(newZoomOut);
            }
        };
        updateResponsiveZoom();
        window.addEventListener("resize", updateResponsiveZoom);
        return () => window.removeEventListener("resize", updateResponsiveZoom);
    }, []);

    // Filter state for Nike collection
    const [nikeFilter, setNikeFilter] = useState("all");

    // Collections - Nike, New Balance, Under $150
    const collectionsData = useMemo(() => {
        const nike = shoesCatalog.filter((s) => s.brand === "Nike");
        const newBalanceFull = shoesCatalog.filter(
            (s) => s.brand === "New Balance"
        );
        const newBalanceHalf = newBalanceFull.slice(0, Math.ceil(newBalanceFull.length / 2));
        const newBalance = [
            ...newBalanceHalf,
            ...newBalanceHalf.map((s, i) => ({
                ...s,
                product_url: `${s.product_url}-dup-${i}`,
            })),
        ];
        const budget = shoesCatalog.filter((s) => {
            const price = parseInt(
                s.price?.replace(/[$,]/g, "") || "999"
            );
            return price < 150;
        });
        return [nike, newBalance, budget];
    }, [shoesCatalog]);

    const handleCollectionSwitch = (index) => {
        if (index === activeCollectionIdx) return;
        const now = Date.now();
        setGridLayers((prev) => {
            const exitingLayers = prev.map((layer) =>
                layer.mode === "enter"
                    ? { ...layer, mode: "exit", startTime: now }
                    : layer
            );
            const newLayer = {
                id: `grid-${index}-${now}`,
                items: collectionsData[index],
                mode: "enter",
                startTime: now,
            };
            return [...exitingLayers, newLayer];
        });
        setActiveCollectionIdx(index);
        setNikeFilter("all");
        setColorFilter([]);
        rigState.target.set(0, 2, 0);
        rigState.activeId = null;
        setTimeout(() => {
            setGridLayers((prev) =>
                prev.filter((layer) => layer.mode === "enter")
            );
        }, CONFIG.cleanupTimeout);
    };

    const handleFilterChange = (filter) => {
        if (filter === nikeFilter) return;
        setNikeFilter(filter);
        rigState.activeId = null;
    };

    useEffect(() => {
        if (zoomTarget === "OUT") {
            rigState.zoom = CONFIG.zoomOut;
            setCurrentZoom(CONFIG.zoomOut);
            rigState.target.set(0, 2, 0);
        } else if (typeof zoomTarget === "number") {
            rigState.zoom = zoomTarget;
            setCurrentZoom(zoomTarget);
        }
        setZoomTarget(null);
    }, [zoomTarget]);

    // Calculate filtered item count for active grid
    const filteredItemCount = useMemo(() => {
        if (!activeLayer || !activeLayer.items) return 0;
        const typeFilter = activeCollectionIdx === 0 ? nikeFilter : "all";
        return activeLayer.items.filter((item) =>
            matchesFilter(item, typeFilter, colorFilter, searchQuery, wishlist, wishlistMode)
        ).length;
    }, [activeLayer, activeCollectionIdx, nikeFilter, colorFilter, searchQuery, wishlist, wishlistMode]);

    const activeDims = calculateGridDimensions(
        filteredItemCount
    );

    // Resolve Theme-Specific Colors for the 3D Scene
    const themeBgColor = resolvedTheme === "dark" ? "#0f0f11" : "#f0f0f0";
    const themeLineColor = resolvedTheme === "dark" ? "#222226" : "#e0e0e0";
    const themeLineOpacity = resolvedTheme === "dark" ? 0.35 : 0.45;

    return (
        <div
            style={{
                width: "100vw",
                height: "100vh",
                backgroundColor: themeBgColor,
                position: "relative",
                overflow: "hidden",
                touchAction: "none",
                transition: "background-color 0.4s ease",
            }}
        >
            <Leva collapsed={true} hidden={false} />
            <Header />
            <Canvas
                camera={{ position: [0, 0, initialZoom], fov: 45 }}
                dpr={[1, 2]}
                gl={{
                    antialias: true,
                    toneMapping: THREE.NoToneMapping,
                }}
            >
                <Rig
                    gridW={activeDims.width}
                    gridH={activeDims.height}
                />
                <TopologyBackground
                    isZoomedIn={isZoomedIn}
                    color={themeLineColor}
                    opacity={themeLineOpacity}
                    speed={CONFIG.bgSpeed}
                    scale={CONFIG.bgScale}
                    lineThickness={CONFIG.bgLineThickness}
                />
                <fog
                    attach="fog"
                    args={[
                        themeBgColor,
                        controls?.fogNear ?? DEFAULT_CONFIG.fogNear,
                        controls?.fogFar ?? DEFAULT_CONFIG.fogFar,
                    ]}
                />
                <Suspense fallback={null}>
                    {gridLayers.map((layer, layerIdx) => (
                        <GridCanvas
                            key={layer.id}
                            items={layer.items}
                            gridVisible={layer.mode === "enter"}
                            transitionStartTime={layer.startTime}
                            interactive={layer.mode === "enter"}
                            filter={
                                activeCollectionIdx === 0
                                    ? nikeFilter
                                    : "all"
                            }
                            colorFilter={colorFilter}
                            searchQuery={searchQuery}
                            wishlist={wishlist}
                            wishlistMode={wishlistMode}
                        />
                    ))}
                </Suspense>
            </Canvas>
            <MiniMap
                gridDims={activeDims}
                rigState={rigState}
                config={CONFIG}
                totalItems={filteredItemCount}
                isZoomedIn={isZoomedIn}
            />
            <UnifiedControlBar
                currentCollection={activeCollectionIdx}
                onSwitch={handleCollectionSwitch}
                setZoomTrigger={setZoomTarget}
                isZoomedIn={isZoomedIn}
                hasActiveSelection={hasActiveSelection}
                nikeFilter={nikeFilter}
                onFilterChange={handleFilterChange}
            />
            
            {/* HTML Overlays for E-commerce features */}
            <ProductDetailPanel />
            <CartDrawer />
            <AdminDashboard />

            {/* Copyright Tag */}
            <div
                style={{
                    position: "fixed",
                    bottom: "20px",
                    left: "32px",
                    fontSize: "10px",
                    fontWeight: "500",
                    letterSpacing: "0.05em",
                    color: "var(--foreground)",
                    opacity: 0.4,
                    zIndex: 5,
                    pointerEvents: "none",
                    fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
                }}
            >
                2026 Dan All rights reserved
            </div>
        </div>
    );
}

// --- MAIN EXPORT WRAPPER ---
export default function ShoeGrid() {
    return (
        <ShopProvider>
            <ShoeGridContent />
        </ShopProvider>
    );
}
