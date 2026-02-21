// workers/EptBinaryDecoderWorker.js

onmessage = function (event) {
    const { buffer, schema, scale, offset, mins } = event.data;
    const view = new DataView(buffer);

    // Calculate the size of a single point from the schema
    const pointByteSize = schema.reduce((p, c) => p + c.size, 0);
    const numPoints = buffer.byteLength / pointByteSize;

    // Create output buffers for each attribute
    const out = {
        position: new Float32Array(numPoints * 3),
        color: new Uint8Array(numPoints * 4),
        intensity: new Float32Array(numPoints),
        classification: new Uint8Array(numPoints),
        'return number': new Uint8Array(numPoints),
        'number of returns': new Uint8Array(numPoints),
        'source id': new Uint16Array(numPoints),
        indices: new Uint32Array(numPoints),
    };

    // Set default alpha to 255 (fully opaque)
    out.color.fill(255, 3, numPoints * 4);

    const getters = {
        U8: view.getUint8.bind(view),
        U16: view.getUint16.bind(view),
        U32: view.getUint32.bind(view),
        U64: (offset, le) => Number(view.getBigUint64(offset, le)),
        S8: view.getInt8.bind(view),
        S16: view.getInt16.bind(view),
        S32: view.getInt32.bind(view),
        S64: (offset, le) => Number(view.getBigInt64(offset, le)),
        F32: view.getFloat32.bind(view),
        F64: view.getFloat64.bind(view),
    };

    // Create a map of attribute names to their data types and offsets
    const pointAttributes = {};
    let currentOffset = 0;
    for (const s of schema) {
        const type = s.type.toUpperCase() + (s.size * 8);
        pointAttributes[s.name] = {
            getter: getters[type],
            offset: currentOffset,
        };
        currentOffset += s.size;
    }

    const mean = [0, 0, 0];
    const tightBoundingBox = {
        min: [Infinity, Infinity, Infinity],
        max: [-Infinity, -Infinity, -Infinity],
    };

    for (let i = 0; i < numPoints; ++i) {
        const pointOffset = i * pointByteSize;

        // Position (X, Y, Z)
        const x_int = view.getInt32(pointOffset + pointAttributes.X.offset, true);
		const y_int = view.getInt32(pointOffset + pointAttributes.Y.offset, true);
		const z_int = view.getInt32(pointOffset + pointAttributes.Z.offset, true);

		const x = x_int * scale[0] + offset[0] - mins[0];
		const y = y_int * scale[1] + offset[1] - mins[1];
		const z = z_int * scale[2] + offset[2] - mins[2];

        out.position[i * 3 + 0] = x;
        out.position[i * 3 + 1] = y;
        out.position[i * 3 + 2] = z;

        mean[0] += x / numPoints;
        mean[1] += y / numPoints;
        mean[2] += z / numPoints;

        tightBoundingBox.min[0] = Math.min(tightBoundingBox.min[0], x);
        tightBoundingBox.min[1] = Math.min(tightBoundingBox.min[1], y);
        tightBoundingBox.min[2] = Math.min(tightBoundingBox.min[2], z);
        tightBoundingBox.max[0] = Math.max(tightBoundingBox.max[0], x);
        tightBoundingBox.max[1] = Math.max(tightBoundingBox.max[1], y);
        tightBoundingBox.max[2] = Math.max(tightBoundingBox.max[2], z);

        // Indices
        out.indices[i] = i;

        // Other attributes
        if (pointAttributes.Intensity) {
            out.intensity[i] = view.getUint16(pointOffset + pointAttributes.Intensity.offset, true);
        }
        if (pointAttributes.Classification) {
            out.classification[i] = view.getUint8(pointOffset + pointAttributes.Classification.offset, true);
        }
        if (pointAttributes.ReturnNumber) {
            out['return number'][i] = view.getUint8(pointOffset + pointAttributes.ReturnNumber.offset, true);
        }
        if (pointAttributes.NumberOfReturns) {
            out['number of returns'][i] = view.getUint8(pointOffset + pointAttributes.NumberOfReturns.offset, true);
        }
        if (pointAttributes.PointSourceId) {
            out['source id'][i] = view.getUint16(pointOffset + pointAttributes.PointSourceId.offset, true);
        }
        if (pointAttributes.Red) {
            out.color[i * 4 + 0] = view.getUint16(pointOffset + pointAttributes.Red.offset, true) / 256;
            out.color[i * 4 + 1] = view.getUint16(pointOffset + pointAttributes.Green.offset, true) / 256;
            out.color[i * 4 + 2] = view.getUint16(pointOffset + pointAttributes.Blue.offset, true) / 256;
        }
    }

    const message = {
        numPoints,
        mean,
        tightBoundingBox,
        ...out,
    };

    const transferables = Object.values(out).map(arr => arr.buffer);
    postMessage(message, transferables);
};