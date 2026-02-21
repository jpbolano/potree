/**
 * Helper script to initialize Classification Paint UI
 * Use this if you get "ClippingTool not found" errors
 */

import { ClassificationPaintUI } from "./ClassificationPaintUI.js";

/**
 * Initialize paint UI with proper error handling and fallbacks
 */
export function initializePaintUI(viewer) {
    console.log("🎨 Starting Paint UI initialization...");
    
    // Validate viewer is ready
    if (!viewer) {
        console.error("❌ Viewer is null or undefined");
        return null;
    }
    
    if (!viewer.scene) {
        console.error("❌ Viewer.scene is not ready");
        console.log("   Viewer:", viewer);
        return null;
    }
    
    console.log("✅ Viewer and scene are ready");
    
    // Ensure ClippingTool exists
    ensureClippingTool(viewer);
    
    // Create Paint UI
    try {
        const paintUI = new ClassificationPaintUI(viewer);
        
        // Make globally accessible
        window.paintUI = paintUI;
        
        // Add console helpers
        setupConsoleHelpers(paintUI);
        
        console.log("✅ Paint UI initialization complete!");
        return paintUI;
        
    } catch (error) {
        console.error("❌ Failed to initialize Paint UI:", error);
        console.error("   Stack:", error.stack);
        return null;
    }
}

/**
 * Ensure ClippingTool exists in the viewer
 */
function ensureClippingTool(viewer) {
    // Check if ClippingTool already exists
    if (viewer.scene.clipTool) {
        console.log("✅ ClippingTool already exists");
        return;
    }
    
    // Try to create it
    try {
        if (typeof Potree !== 'undefined' && Potree.ClippingTool) {
            console.log("📦 Creating ClippingTool...");
            const clippingTool = new Potree.ClippingTool(viewer);
            viewer.scene.clipTool = clippingTool;
            clippingTool.setScene(viewer.scene);
            console.log("✅ ClippingTool created successfully");
        } else {
            console.warn("⚠️ Potree.ClippingTool not available");
        }
    } catch (error) {
        console.error("❌ Failed to create ClippingTool:", error);
    }
}

/**
 * Setup console helper functions
 */
function setupConsoleHelpers(paintUI) {
    window.paintTest = {
        enable: () => {
            console.log("🖱️ Calling paintUI.togglePaintMode(true)");
            paintUI.togglePaintMode(true);
        },
        disable: () => {
            console.log("🖱️ Calling paintUI.togglePaintMode(false)");
            paintUI.togglePaintMode(false);
        },
        setMapping: (sources, target) => {
            console.log(`🖱️ Setting mapping: [${sources}] → ${target}`);
            if (paintUI.paintExtension) {
                paintUI.paintExtension.setClassificationMapping(sources, target);
                paintUI.updateStatus(`📝 Mapping: [${sources}] → ${target}`);
            } else {
                console.error("❌ Paint extension not available");
            }
        },
        draw: () => {
            console.log("🖱️ Calling startPaintPolygon");
            paintUI.startPaintPolygon();
        },
        status: () => {
            const settings = paintUI.getSettings();
            console.log("📊 Current settings:", settings);
            return settings;
        },
        debug: () => {
            console.log("🔍 Debug Info:");
            console.log("  Paint UI:", paintUI);
            console.log("  Paint Extension:", paintUI.paintExtension);
            console.log("  Viewer:", paintUI.viewer);
            console.log("  ClippingTool:", paintUI.viewer.scene ? paintUI.viewer.scene.clipTool : 'N/A');
            console.log("  Panel visible:", paintUI.panel && paintUI.panel.style.display !== 'none');
            console.log("  Panel in DOM:", document.getElementById('paint-ui-panel') !== null);
        },
        // Direct UI button testing
        clickEnable: () => {
            console.log("🖱️ Simulating Enable button click");
            const btn = document.getElementById('paint-toggle');
            if (btn) {
                btn.click();
            } else {
                console.error("❌ Enable button not found");
            }
        },
        clickDraw: () => {
            console.log("🖱️ Simulating Draw button click");
            const btn = document.getElementById('start-polygon');
            if (btn) {
                btn.click();
            } else {
                console.error("❌ Draw button not found");
            }
        }
    };
    
    console.log("💡 Console helpers ready:");
    console.log("  paintTest.enable() - Enable paint mode");
    console.log("  paintTest.disable() - Disable paint mode");
    console.log("  paintTest.setMapping([1,7], 2) - Set mapping");
    console.log("  paintTest.draw() - Start drawing");
    console.log("  paintTest.status() - Check status");
    console.log("  paintTest.debug() - Debug info");
    console.log("  paintTest.clickEnable() - Simulate Enable button click");
    console.log("  paintTest.clickDraw() - Simulate Draw button click");
}