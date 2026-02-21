/**
 * @author Connor Manning
 */

export class EptLoader {
	static async load(file, callback, options = {}) {

		let response = await fetch(file);
		let json = await response.json();

		let url = file.substr(0, file.lastIndexOf('/ept.json'));

		let classificationAddon = null;
		if (options.enableClassificationAddon) {
			classificationAddon = await EptLoader.discoverClassificationAddon(url);
		}

		let geometry = new Potree.PointCloudEptGeometry(url, json, classificationAddon);
		let root = new Potree.PointCloudCopcGeometryNode(geometry);

		geometry.root = root;
		geometry.root.load();

		callback(geometry);
	}

	static async discoverClassificationAddon(baseUrl) {
		const possibleNames = [
			// 'addons', 
			'classify',
			'class-override'
		];
		
		for (const addonName of possibleNames) {
			try {
				const addonUrl = `${baseUrl}/${addonName}/ept-addon.json`;
				const response = await fetch(addonUrl);
				if (response.ok) {
					const addonMeta = await response.json();
					
					// Validate it's a classification addon (uint8, size 1)
					if (addonMeta.type === 'unsigned' && addonMeta.size === 1) {
						console.log(`Found classification addon: ${addonName}`);
						console.log(`Found classification addon meta: ${JSON.stringify(addonMeta)}`);
						console.log(`Found classification addon baseUrl: ${baseUrl}/${addonName}`);
						return {
							name: addonName,
							metadata: addonMeta,
							baseUrl: `${baseUrl}/${addonName}`
						};
					}
				}
			} catch (e) {
				// Continue silently
			}
		}
		
		return null;
	}
};



export class CopcLoader {
	static async load(file, callback) {
		const { Copc, Getter } = window.Copc

		const url = file;
		const getter = Getter.http(url);
		const copc = await Copc.create(getter);

		let geometry = new Potree.PointCloudCopcGeometry(getter, copc);
		let root = new Potree.PointCloudCopcGeometryNode(geometry);

		geometry.root = root;
		geometry.root.load();

		callback(geometry);
	}
}
