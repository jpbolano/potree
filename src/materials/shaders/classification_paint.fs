precision highp float;

// Uniforms
uniform float uPolygonVertices[24]; // 8 vertices * 3 components (flattened)
uniform int uVertexCount;
uniform int uSourceClasses[32]; // Support up to 32 source classes
uniform int uSourceClassCount;
uniform int uTargetClass;
uniform bool uPaintMode;
uniform float uPointCount;
uniform float uTextureSize;
uniform sampler2D uPositions;
uniform sampler2D uClassifications;

varying vec2 vUv;

/**
 * Point-in-polygon test using ray casting algorithm
 * Adapted from existing Potree pointInClipPolygon function
 */
bool pointInPolygon(vec3 point) {
    if (uVertexCount < 3) return false;
    
    int j = uVertexCount - 1;
    bool inside = false;
    
    // Ray casting algorithm
    for (int i = 0; i < 8; i++) {
        if (i >= uVertexCount) break;
        
        float xi = uPolygonVertices[i * 3];
        float yi = uPolygonVertices[i * 3 + 1];
        float xj = uPolygonVertices[j * 3];
        float yj = uPolygonVertices[j * 3 + 1];
        
        if (((yi > point.y) != (yj > point.y)) && 
            (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi)) {
            inside = !inside;
        }
        j = i;
    }
    
    return inside;
}

/**
 * Check if a classification value matches any of the source classes
 */
bool isSourceClass(int classValue) {
    for (int i = 0; i < 32; i++) {
        if (i >= uSourceClassCount) break;
        if (classValue == uSourceClasses[i]) {
            return true;
        }
    }
    return false;
}

void main() {
    // Calculate which point this pixel represents
    vec2 pixelCoord = vUv * uTextureSize;
    float pointIndex = floor(pixelCoord.y) * uTextureSize + floor(pixelCoord.x);
    
    // Skip if beyond point count
    if (pointIndex >= uPointCount) {
        discard;
    }
    
    // Calculate texture coordinates for this point
    vec2 texCoord = vec2(
        mod(pointIndex, uTextureSize) + 0.5,
        floor(pointIndex / uTextureSize) + 0.5
    ) / uTextureSize;
    
    // Sample current position and classification
    vec3 position = texture2D(uPositions, texCoord).xyz;
    float currentClass = floor(texture2D(uClassifications, texCoord).r * 255.0 + 0.5);
    
    // Default: keep original classification
    float newClass = currentClass;
    
    // Apply painting logic if enabled
    if (uPaintMode) {
        // Check if point is inside polygon AND has one of the source classifications
        if (pointInPolygon(position) && isSourceClass(int(currentClass))) {
            newClass = float(uTargetClass);
        }
    }
    
    // Output new classification normalized to 0-1 range
    // Red channel contains the classification value
    gl_FragColor = vec4(newClass / 255.0, 0.0, 0.0, 1.0);
}