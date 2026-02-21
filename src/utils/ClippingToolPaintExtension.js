/**
 * Extension for ClippingTool to add classification painting functionality
 */

import { ClassificationPainter } from "./ClassificationPainter.js";

export class ClippingToolPaintExtension {
    constructor(clippingTool) {
        this.clippingTool = clippingTool;
        this.viewer = clippingTool.viewer;
        
        // Initialize classification painter
        this.painter = new ClassificationPainter(this.viewer);
        
        // Paint mode state
        this.isPaintModeEnabled = false;
        this.currentPaintPolygon = null;
        
        // Default classification settings
        this.sourceClasses = [1]; // unclassified
        this.targetClass = 2; // ground
        
        // Setup event listeners
        this.setupEventListeners();
    }
    
    /**
     * Setup event listeners for polygon interactions
     */
    setupEventListeners() {
        // Listen for polygon finalized (when user completes drawing)
        this.clippingTool.addEventListener("polygon_clip_volume_added", (e) => {
            this.onPolygonFinalized(e.volume);
        });
    }
    
    /**
     * Enable/disable paint mode
     */
    enablePaintMode(enabled) {
        this.isPaintModeEnabled = enabled;
        this.painter.setPaintMode(enabled);
        
        // Update visual indicators
        this.updatePaintModeVisuals(enabled);
        
        console.log(`Paint mode: ${enabled ? 'ON' : 'OFF'}`);
    }
    
    /**
     * Set classification mapping
     */
    setClassificationMapping(sourceClasses, targetClass) {
        if (typeof sourceClasses === 'number') {
            this.sourceClasses = [sourceClasses];
        } else if (Array.isArray(sourceClasses)) {
            this.sourceClasses = [...sourceClasses];
        } else {
            console.warn("Invalid sourceClasses, using [1]");
            this.sourceClasses = [1];
        }
        
        this.targetClass = targetClass;
        
        if (this.painter) {
            this.painter.setClassifications(this.sourceClasses, targetClass);
        }
    }
    
    /**
     * Handle polygon finalized event
     */
    onPolygonFinalized(polygon) {
        if (this.isPaintModeEnabled && polygon) {
            console.log("Polygon finalized, applying paint...");
            
            // Apply paint
            this.triggerPaint(polygon);
            
            // IMPORTANT: Remove from clipping volumes so it doesn't highlight
            // The polygon is stored in paint regions, we don't need it as a clip volume
            const index = this.clippingTool.volumes.indexOf(polygon);
            if(index > -1) {
                this.clippingTool.volumes.splice(index, 1);
            }
            
            // Also remove from scene
            if(polygon.node) {
                this.clippingTool.sceneVolume.remove(polygon.node);
            }
            if(polygon.markers) {
                polygon.markers.forEach(marker => {
                    this.clippingTool.sceneMarker.remove(marker);
                });
            }
        }
    }
    
    /**
     * Trigger classification painting
     */
    async triggerPaint(polygon) {
        if (!this.isPaintModeEnabled || !this.painter.isInitialized) {
            return;
        }
        
        try {
            const success = await this.painter.paintClassifications(polygon);
            if(success) {
                console.log("Paint applied successfully!");
            }
        } catch (error) {
            console.error("Paint trigger failed:", error);
        }
    }
    
    /**
     * Update visual indicators for paint mode
     */
    updatePaintModeVisuals(enabled) {
        const canvas = this.viewer.renderer.domElement;
        if (enabled) {
            canvas.style.cursor = 'crosshair';
        } else {
            canvas.style.cursor = 'default';
        }
        
        this.dispatchPaintModeEvent(enabled);
    }
    
    /**
     * Dispatch custom event for paint mode changes
     */
    dispatchPaintModeEvent(enabled) {
        const event = new CustomEvent('paint_mode_changed', {
            detail: {
                enabled: enabled,
                sourceClasses: this.sourceClasses,
                targetClass: this.targetClass
            }
        });
        
        if(this.viewer.dispatchEvent) {
            this.viewer.dispatchEvent(event);
        }
    }
    
    /**
     * Create a new polygon specifically for painting
     */
    startPaintPolygon() {
        if (!this.isPaintModeEnabled) {
            this.enablePaintMode(true);
        }
        
        // Use existing ClippingTool polygon creation
        const polygon = this.clippingTool.startInsertion({ type: 'polygon' });
        
        if (polygon) {
            this.currentPaintPolygon = polygon;
            console.log("Started new paint polygon");
        }
        
        return polygon;
    }
    
    /**
     * Clear all paint regions
     */
    clearAllPaint() {
        if(this.painter) {
            this.painter.clearAllRegions();
        }
    }
    
    /**
     * Remove last paint region
     */
    undoLastPaint() {
        if(this.painter) {
            this.painter.removeLastRegion();
        }
    }
    
    /**
     * Export paint data for PDAL
     */
    exportPaintData() {
        if(this.painter) {
            return this.painter.exportForPDAL();
        }
        return [];
    }
    
    /**
     * Get current paint settings
     */
    getPaintSettings() {
        return {
            enabled: this.isPaintModeEnabled,
            sourceClasses: this.sourceClasses,
            targetClass: this.targetClass,
            painterReady: this.painter.isInitialized,
            regionCount: this.painter.paintRegions.length
        };
    }
    
    /**
     * Cleanup resources
     */
    dispose() {
        if (this.painter) {
            this.painter.dispose();
        }
        
        this.currentPaintPolygon = null;
        this.isPaintModeEnabled = false;
    }
}

/**
 * Helper function to add paint functionality to existing ClippingTool instance
 */
export function addPaintFunctionalityToClippingTool(clippingTool) {
    const paintExtension = new ClippingToolPaintExtension(clippingTool);
    
    // Add paint methods to ClippingTool instance
    clippingTool.paintExtension = paintExtension;
    clippingTool.enablePaintMode = (enabled) => paintExtension.enablePaintMode(enabled);
    clippingTool.setClassificationMapping = (sourceClasses, target) => paintExtension.setClassificationMapping(sourceClasses, target);
    clippingTool.startPaintPolygon = () => paintExtension.startPaintPolygon();
    clippingTool.clearAllPaint = () => paintExtension.clearAllPaint();
    clippingTool.undoLastPaint = () => paintExtension.undoLastPaint();
    clippingTool.exportPaintData = () => paintExtension.exportPaintData();
    clippingTool.getPaintSettings = () => paintExtension.getPaintSettings();
    
    return paintExtension;
}