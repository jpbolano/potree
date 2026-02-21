import * as THREE from "../../libs/three.js/build/three.module.js";
import {PaintVolume} from "./PaintVolume.js";
import {EventDispatcher} from "../EventDispatcher.js";

export class PaintingTool extends EventDispatcher {

	constructor(viewer) {
		super(); 

		this.viewer = viewer;
		this.maxPolygonVertices = 8;
		
		this.addEventListener("start_inserting_paint_volume", e => {
			this.viewer.dispatchEvent({
				type: "cancel_insertions"
			});
		});

		this.sceneMarker = new THREE.Scene();
		this.sceneVolume = new THREE.Scene();
		this.sceneVolume.name = "scene_paint_volume";
		this.viewer.inputHandler.registerInteractiveScene(this.sceneVolume);

		this.onRemove = e => {
			this.sceneVolume.remove(e.volume);
		};
		
		this.onAdd = e => {
			this.sceneVolume.add(e.volume);
		};
		
		this.viewer.inputHandler.addEventListener("delete", e => {
			let volumes = e.selection.filter(e => (e instanceof PaintVolume));
			volumes.forEach(e => this.viewer.scene.removePaintVolume(e));
		});
	}

	setScene(scene) {
		if(this.scene === scene) {
			return;
		}
		
		if(this.scene) {
			this.scene.removeEventListeners("paint_volume_added", this.onAdd);
			this.scene.removeEventListeners("paint_volume_removed", this.onRemove);
		}
		
		this.scene = scene;
		
		this.scene.addEventListener("paint_volume_added", this.onAdd);
		this.scene.addEventListener("paint_volume_removed", this.onRemove);
	}

	startInsertion(args = {}) {	
		let sourceClasses = args.sourceClasses || [2];
		let targetClass = args.targetClass !== undefined ? args.targetClass : 6;

		let domElement = this.viewer.renderer.domElement;
		let canvasSize = this.viewer.renderer.getSize(new THREE.Vector2());

		// Create SVG overlay for visual feedback
		let svg = $(`
		<svg height="${canvasSize.height}" width="${canvasSize.width}" style="position:absolute; pointer-events: none">

			<defs>
				 <marker id="paint-diamond" markerWidth="24" markerHeight="24" refX="12" refY="12"
						markerUnits="userSpaceOnUse">
					<circle cx="12" cy="12" r="6" fill="orange" stroke="black" stroke-width="3"/>
				</marker>
			</defs>

			<polyline fill="none" stroke="black" 
				style="stroke:rgb(255, 140, 0);
				stroke-width:6;"
				stroke-dasharray="9, 6"
				stroke-dashoffset="2"
				/>

			<polyline fill="none" stroke="black" 
				style="stroke:rgb(255, 200, 0);
				stroke-width:2;"
				stroke-dasharray="5, 10"
				marker-start="url(#paint-diamond)" 
				marker-mid="url(#paint-diamond)" 
				marker-end="url(#paint-diamond)" 
				/>
		</svg>`);
		$(domElement.parentElement).append(svg);

		let paintVol = new PaintVolume(
			this.viewer.scene.getActiveCamera().clone(),
			sourceClasses,
			targetClass
		);
        console.log("Created PaintVolume with targetClass:", targetClass, "Actual value:", paintVol.targetClass);

		this.dispatchEvent({"type": "start_inserting_paint_volume"});

		this.viewer.scene.addPaintVolume(paintVol);
		this.sceneMarker.add(paintVol);

		let cancel = {
			callback: null
		};

		let insertionCallback = (e) => {
			if(e.button === THREE.MOUSE.LEFT) {
				
				paintVol.addMarker();

				// Add point to SVG screen line
				svg.find("polyline").each((index, target) => {
					let newPoint = svg[0].createSVGPoint();
					newPoint.x = e.offsetX;
					newPoint.y = e.offsetY;
					let polyline = target.points.appendItem(newPoint);
				});
				
				if(paintVol.markers.length > this.maxPolygonVertices) {
					cancel.callback();
				}
				
				this.viewer.inputHandler.startDragging(
					paintVol.markers[paintVol.markers.length - 1]);
			} else if(e.button === THREE.MOUSE.RIGHT) {
				cancel.callback(e);
			}
		};
		
		cancel.callback = e => {
            svg.remove();

            if(paintVol.markers.length > 3) {
                paintVol.removeLastMarker();
                paintVol.initialized = true;
                
                // Apply paint volume to all point clouds (ADD instead of replace)
                for(let pointcloud of this.viewer.scene.pointclouds) {
                    // Get existing paint volumes
                    let existingVolumes = pointcloud.material.paintVolumes || [];
                    
                    // Add new volume
                    let allVolumes = [...existingVolumes, paintVol];
                    
                    pointcloud.material.setPaintPolygons(allVolumes);
                    pointcloud.material.needsUpdate = true;
                }
                
                console.log("Paint volume finalized and added:", paintVol);
            } else {
                this.viewer.scene.removePaintVolume(paintVol);
            }

            this.viewer.renderer.domElement.removeEventListener("mouseup", insertionCallback, false);
            this.viewer.removeEventListener("cancel_insertions", cancel.callback);
            this.viewer.inputHandler.enabled = true;
        };
		
		this.viewer.addEventListener("cancel_insertions", cancel.callback);
		this.viewer.renderer.domElement.addEventListener("mouseup", insertionCallback, false);
		this.viewer.inputHandler.enabled = false;
		
		paintVol.addMarker();
		this.viewer.inputHandler.startDragging(
			paintVol.markers[paintVol.markers.length - 1]);

		return paintVol;
	}

	update() {
		// Update logic if needed
	}
}