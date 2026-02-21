/**
 * ClassificationPainter - Shader-based visual classification override
 * Stores paint regions and applies them via shader uniforms
 */

import * as THREE from "../../libs/three.js/build/three.module.js";

export class ClassificationPainter {
    constructor(viewer) {
        this.viewer = viewer;
        
        // State management
        this.isInitialized = true;
        this.isPaintMode = false;
        
        // Paint settings
        this.sourceClasses = [1]; // Default: unclassified
        this.targetClass = 2; // Default: ground
        
        // Storage for paint regions
        this.paintRegions = [];
    }
    
    /**
     * Set paint mode state
     */
    setPaintMode(enabled) {
        this.isPaintMode = enabled;
        console.log(`Paint mode: ${enabled ? 'ENABLED' : 'DISABLED'}`);
    }
    
    /**
     * Set source and target classifications
     */
    setClassifications(sourceClasses, targetClass) {
        if (typeof sourceClasses === 'number') {
            this.sourceClasses = [sourceClasses];
        } else if (Array.isArray(sourceClasses)) {
            this.sourceClasses = [...sourceClasses].slice(0, 32);
        } else {
            console.warn("Invalid sourceClasses type, using default [1]");
            this.sourceClasses = [1];
        }
        
        this.targetClass = targetClass;
        
        console.log(`Classification mapping set: [${this.sourceClasses.join(', ')}] → ${this.targetClass}`);
    }
    
    /**
     * Get current World-View-Projection matrix
     */
    getCurrentWVPMatrix() {
        const camera = this.viewer.scene.getActiveCamera();
        const pointCloud = this.viewer.scene.pointclouds[0];
        
        if(!pointCloud) {
            console.warn("No point cloud found");
            return new THREE.Matrix4();
        }
        
        const wvp = new THREE.Matrix4();
        wvp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
        wvp.multiply(pointCloud.matrixWorld);
        
        return wvp;
    }
    
    /**
     * Main painting function - adds a paint region
     */
    async paintClassifications(polygon) {
        if (!this.isInitialized || !this.isPaintMode) {
            console.log("Cannot paint: initialized=" + this.isInitialized + ", paintMode=" + this.isPaintMode);
            return false;
        }
        
        if (!polygon || !polygon.markers || polygon.markers.length < 3) {
            console.log("Invalid polygon: markers=" + (polygon ? polygon.markers?.length : 'null'));
            return false;
        }
        
        console.log(`Adding paint region with ${polygon.markers.length} vertices`);
        console.log(`   Source classes: [${this.sourceClasses.join(', ')}] → Target: ${this.targetClass}`);
        
        // Create paint region from polygon
        const region = {
            vertices: polygon.markers.map(m => ({
                x: m.position.x,
                y: m.position.y,
                z: m.position.z || 0
            })),
            sourceClasses: [...this.sourceClasses],
            targetClass: this.targetClass,
            wvpMatrix: this.getCurrentWVPMatrix()
        };
        
        this.paintRegions.push(region);
        
        console.log(`Total paint regions: ${this.paintRegions.length}`);
        
        // Update all point cloud materials with new regions
        this.updateMaterials();
        
        return true;
    }
    
    /**
     * Update all point cloud materials with current paint regions
     */
    updateMaterials() {
        let updatedCount = 0;
        
        for(let pointCloud of this.viewer.scene.pointclouds) {
            if(pointCloud.material && pointCloud.material.setPaintPolygons) {
                pointCloud.material.setPaintPolygons(this.paintRegions, 8);
                updatedCount++;
            }
        }
        
        console.log(`Updated ${updatedCount} point cloud materials`);
    }
    
    /**
     * Clear all paint regions
     */
    clearAllRegions() {
        this.paintRegions = [];
        this.updateMaterials();
        console.log("All paint regions cleared");
    }
    
    /**
     * Remove the last paint region
     */
    removeLastRegion() {
        if(this.paintRegions.length > 0) {
            this.paintRegions.pop();
            this.updateMaterials();
            console.log(`Removed last region. Remaining: ${this.paintRegions.length}`);
        }
    }
    
    /**
     * Get all paint regions (for export to PDAL)
     */
    getPaintRegions() {
        return this.paintRegions;
    }
    
    /**
     * Export paint regions as PDAL-compatible polygon format
     */
    exportForPDAL() {
        return this.paintRegions.map((region, index) => ({
            regionIndex: index,
            sourceClasses: region.sourceClasses,
            targetClass: region.targetClass,
            polygon: region.vertices.map(v => [v.x, v.y, v.z])
        }));
    }
    
    /**
     * Cleanup resources
     */
    dispose() {
        this.clearAllRegions();
        this.isInitialized = false;
    }
}