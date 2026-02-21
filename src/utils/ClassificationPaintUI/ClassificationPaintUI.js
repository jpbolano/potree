/**
 * ClassificationPaintUI.js
 * Standalone UI component for classification painting
 * Place in: src/utils/ClassificationPaintUI.js
 */

import { addPaintFunctionalityToClippingTool } from "../ClippingToolPaintExtension.js";

export class ClassificationPaintUI {
    constructor(viewer) {
        this.viewer = viewer;
        this.paintExtension = null;
        
        // Standard LAS classification codes
        this.classifications = {
            0: "Never Classified",
            1: "Unclassified", 
            2: "Ground",
            3: "Low Vegetation",
            4: "Medium Vegetation", 
            5: "High Vegetation",
            6: "Building",
            7: "Noise",
            8: "Model Key-point",
            9: "Water",
            10: "Rail",
            11: "Road Surface",
            12: "Overlap Points",
            13: "Wire - Guard",
            14: "Wire - Conductor", 
            15: "Transmission Tower",
            16: "Wire-structure Connector",
            17: "Bridge Deck",
            18: "High Noise"
        };
        
        this.initialize();
    }
    
    /**
     * Initialize the paint UI
     */
    initialize() {
        console.log("🎨 Initializing Classification Paint UI...");
        
        // Debug: Log viewer structure
        this.debugViewerStructure();
        
        try {
            // Create UI Panel
            this.createPaintPanel();
            
            // Setup paint extension
            this.setupPaintExtension();
            
            // Setup event listeners
            this.setupEventListeners();
            
            console.log("✅ Classification Paint UI initialized!");
            
        } catch (error) {
            console.error('Failed to initialize paint UI:', error);
            this.updateStatus('❌ Failed to initialize: ' + error.message);
        }
    }
    
    /**
     * Debug helper to understand viewer structure
     */
    debugViewerStructure() {
        console.log('🔍 Debugging Viewer Structure:');
        console.log('  viewer:', this.viewer);
        console.log('  viewer.scene:', this.viewer.scene);
        console.log('  viewer.scene.clipTool:', this.viewer.scene ? this.viewer.scene.clipTool : 'N/A');
        console.log('  viewer.tools:', this.viewer.tools);
        console.log('  viewer.tools?.clipTool:', this.viewer.tools ? this.viewer.tools.clipTool : 'N/A');
        console.log('  Potree.ClippingTool:', typeof Potree !== 'undefined' ? Potree.ClippingTool : 'N/A');
    }
    
    /**
     * Create the UI panel HTML structure
     */
    createPaintPanel() {
        console.log("🎨 Creating paint panel...");
        
        const panel = document.createElement('div');
        panel.id = 'paint-ui-panel';
        panel.className = 'paint-ui-panel';
        
        panel.innerHTML = `
            <div class="paint-header">
                <h3>🎨 Classification Painter</h3>
                <button id="paint-toggle" class="paint-btn paint-btn-primary">Enable</button>
            </div>
            
            <div class="paint-section">
                <label class="paint-label">🎯 Target Classification:</label>
                <select id="target-class" class="paint-select">
                    ${this.createClassificationOptions(2)}
                </select>
            </div>
            
            <div class="paint-section">
                <label class="paint-label">📝 Source Classifications:</label>
                <div class="source-classes-container">
                    ${this.createSourceCheckboxes()}
                </div>
            </div>
            
            <div class="paint-section">
                <label class="paint-label">🔧 Actions:</label>
                <div class="paint-actions">
                    <button id="start-polygon" class="paint-btn paint-btn-action">Draw Polygon</button>
                    <button id="clear-sources" class="paint-btn paint-btn-action">Clear All</button>
                </div>
            </div>
            
            <div class="paint-section">
                <label class="paint-label">📊 Status:</label>
                <div id="paint-status" class="paint-status">
                    Ready to paint. Enable paint mode and draw a polygon.
                </div>
            </div>
            
            <div class="paint-tip">
                💡 Tip: Enable paint, select classes, then draw a polygon
            </div>
        `;
        
        document.body.appendChild(panel);
        this.panel = panel;
        
        console.log("✅ Paint panel created and added to DOM");
        console.log("   Panel element:", panel);
        console.log("   Panel in DOM:", document.getElementById('paint-ui-panel') !== null);
    }
    
    /**
     * Create classification dropdown options
     */
    createClassificationOptions(selectedValue = 2) {
        let options = '';
        for (let [code, name] of Object.entries(this.classifications)) {
            const selected = parseInt(code) === selectedValue ? 'selected' : '';
            options += `<option value="${code}" ${selected}>${code} - ${name}</option>`;
        }
        return options;
    }
    
    /**
     * Create source class checkboxes
     */
    createSourceCheckboxes() {
        let checkboxes = '';
        for (let [code, name] of Object.entries(this.classifications)) {
            const checked = code === '1' ? 'checked' : ''; // Default: Unclassified
            checkboxes += `
                <div class="source-class-item">
                    <label>
                        <input type="checkbox" value="${code}" ${checked}>
                        <span>${code} - ${name}</span>
                    </label>
                </div>
            `;
        }
        return checkboxes;
    }
    
    /**
     * Setup paint extension
     */
    setupPaintExtension() {
        // Try multiple paths to find the ClippingTool
        let clippingTool = null;
        
        // Path 1: viewer.scene.clipTool
        if (this.viewer.scene && this.viewer.scene.clipTool) {
            clippingTool = this.viewer.scene.clipTool;
            console.log('✅ Found ClippingTool at viewer.scene.clipTool');
        }
        // Path 2: viewer.tools.clipTool
        else if (this.viewer.tools && this.viewer.tools.clipTool) {
            clippingTool = this.viewer.tools.clipTool;
            console.log('✅ Found ClippingTool at viewer.tools.clipTool');
        }
        // Path 3: viewer.clippingTool
        else if (this.viewer.clippingTool) {
            clippingTool = this.viewer.clippingTool;
            console.log('✅ Found ClippingTool at viewer.clippingTool');
        }
        
        if (!clippingTool) {
            this.updateStatus('❌ ClippingTool not found. Creating one...');
            console.warn('ClippingTool not found in viewer. Need to create it manually.');
            
            // Try to create ClippingTool if it doesn't exist
            this.tryCreateClippingTool();
            return;
        }
        
        this.paintExtension = addPaintFunctionalityToClippingTool(clippingTool);
        this.updateStatus('✅ Paint tool ready!');
    }
    
    /**
     * Try to create a ClippingTool if it doesn't exist
     */
    tryCreateClippingTool() {
        try {
            // Check if ClippingTool class is available in Potree
            if (typeof Potree !== 'undefined' && Potree.ClippingTool) {
                const clippingTool = new Potree.ClippingTool(this.viewer);
                
                // Add it to the viewer
                if (!this.viewer.scene.clipTool) {
                    this.viewer.scene.clipTool = clippingTool;
                }
                
                clippingTool.setScene(this.viewer.scene);
                
                this.paintExtension = addPaintFunctionalityToClippingTool(clippingTool);
                this.updateStatus('✅ Paint tool created and ready!');
                console.log('✅ Created new ClippingTool');
            } else {
                this.updateStatus('❌ ClippingTool class not available');
                console.error('Potree.ClippingTool class not found');
            }
        } catch (error) {
            this.updateStatus('❌ Failed to create ClippingTool');
            console.error('Failed to create ClippingTool:', error);
        }
    }
    
    /**
     * Setup all event listeners
     */
    setupEventListeners() {
        console.log("🔧 Setting up event listeners...");
        
        // Paint mode toggle button
        const toggleBtn = document.getElementById('paint-toggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                console.log("🖱️ Toggle button clicked");
                const isEnabled = toggleBtn.textContent.includes('Disable');
                this.togglePaintMode(!isEnabled);
            });
            console.log("✅ Toggle button listener attached");
        } else {
            console.error("❌ Toggle button not found");
        }
        
        // Target class selection
        const targetSelect = document.getElementById('target-class');
        if (targetSelect) {
            targetSelect.addEventListener('change', () => {
                console.log("🖱️ Target class changed");
                this.updateClassificationMapping();
            });
            console.log("✅ Target select listener attached");
        } else {
            console.error("❌ Target select not found");
        }
        
        // Source class checkboxes
        const sourceContainer = document.querySelector('.source-classes-container');
        if (sourceContainer) {
            sourceContainer.addEventListener('change', (e) => {
                if (e.target.type === 'checkbox') {
                    console.log("🖱️ Source checkbox changed:", e.target.value);
                    this.updateClassificationMapping();
                }
            });
            console.log("✅ Source checkboxes listener attached");
        } else {
            console.error("❌ Source container not found");
        }
        
        // Start polygon button
        const startBtn = document.getElementById('start-polygon');
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                console.log("🖱️ Start polygon clicked");
                this.startPaintPolygon();
            });
            console.log("✅ Start polygon listener attached");
        } else {
            console.error("❌ Start polygon button not found");
        }
        
        // Clear sources button
        const clearBtn = document.getElementById('clear-sources');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                console.log("🖱️ Clear sources clicked");
                this.clearAllSources();
            });
            console.log("✅ Clear sources listener attached");
        } else {
            console.error("❌ Clear sources button not found");
        }
        
        // Listen for paint mode change events from the extension
        this.viewer.addEventListener('paint_mode_changed', (event) => {
            console.log("📡 Paint mode changed event:", event.detail);
            this.updateStatus(`Paint mode: ${event.detail.enabled ? 'ON' : 'OFF'}`);
        });
        
        console.log("✅ All event listeners setup complete");
    }
    
    /**
     * Toggle paint mode on/off
     */
    togglePaintMode(enabled) {
        if (!this.paintExtension) {
            this.updateStatus('❌ Paint extension not available');
            return;
        }
        
        this.paintExtension.enablePaintMode(enabled);
        
        const toggleBtn = document.getElementById('paint-toggle');
        toggleBtn.textContent = enabled ? 'Disable' : 'Enable';
        toggleBtn.className = enabled ? 'paint-btn paint-btn-active' : 'paint-btn paint-btn-primary';
        
        if (enabled) {
            this.updateClassificationMapping();
            this.updateStatus('🎨 Paint mode enabled. Draw a polygon to start.');
        } else {
            this.updateStatus('⏸️ Paint mode disabled.');
        }
    }
    
    /**
     * Update classification mapping based on UI selections
     */
    updateClassificationMapping() {
        if (!this.paintExtension) return;
        
        // Get selected source classes
        const checkboxes = document.querySelectorAll('.source-classes-container input[type="checkbox"]:checked');
        const sourceClasses = Array.from(checkboxes).map(cb => parseInt(cb.value));
        
        // Get target class
        const targetClass = parseInt(document.getElementById('target-class').value);
        
        if (sourceClasses.length === 0) {
            this.updateStatus('⚠️ No source classes selected');
            return;
        }
        
        // Update the painter
        this.paintExtension.setClassificationMapping(sourceClasses, targetClass);
        
        // Update status with readable mapping
        const sourceNames = sourceClasses.map(c => `${c}`).join(', ');
        const targetName = `${targetClass}(${this.classifications[targetClass]})`;
        this.updateStatus(`📝 Mapping: [${sourceNames}] → ${targetName}`);
    }
    
    /**
     * Start drawing a paint polygon
     */
    startPaintPolygon() {
        if (!this.paintExtension) {
            this.updateStatus('❌ Paint extension not available');
            return;
        }
        
        try {
            const polygon = this.paintExtension.startPaintPolygon();
            if (polygon) {
                this.updateStatus('🖊️ Drawing... Left-click to add points, right-click to finish.');
            } else {
                this.updateStatus('❌ Failed to start polygon');
            }
        } catch (error) {
            console.error('Failed to start polygon:', error);
            this.updateStatus('❌ Error: ' + error.message);
        }
    }
    
    /**
     * Clear all selected source classes
     */
    clearAllSources() {
        const checkboxes = document.querySelectorAll('.source-classes-container input[type="checkbox"]');
        checkboxes.forEach(cb => cb.checked = false);
        this.updateStatus('🧹 All source classes cleared');
    }
    
    /**
     * Update status display
     */
    updateStatus(message) {
        const statusDiv = document.getElementById('paint-status');
        if (statusDiv) {
            const timestamp = new Date().toLocaleTimeString();
            statusDiv.textContent = `[${timestamp}] ${message}`;
        }
        console.log('Paint UI:', message);
    }
    
    /**
     * Show the UI panel
     */
    show() {
        if (this.panel) {
            this.panel.style.display = 'block';
        }
    }
    
    /**
     * Hide the UI panel
     */
    hide() {
        if (this.panel) {
            this.panel.style.display = 'none';
        }
    }
    
    /**
     * Get current paint settings
     */
    getSettings() {
        return this.paintExtension ? this.paintExtension.getPaintSettings() : null;
    }
    
    /**
     * Dispose and cleanup
     */
    dispose() {
        if (this.panel && this.panel.parentNode) {
            this.panel.parentNode.removeChild(this.panel);
        }
        
        if (this.paintExtension) {
            this.paintExtension.dispose();
        }
    }
}