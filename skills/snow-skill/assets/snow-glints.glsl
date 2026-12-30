// Near-field accent for GLSL ES 3.00 fragment shaders. Use highp float and highp int.
// Call before divergent branches or discard. No clock or screen-space random seed.
vec4 snowCellValues(ivec2 cell) {
    uvec4 h = uint(cell.x) * uvec4(1836311903u, 1597334677u, 1013904223u, 747796405u)
            + uint(cell.y) * uvec4(2246822519u, 1664525u, 3266489917u, 2891336453u)
            + uvec4(113u, 953u, 2203u, 5749u);
    h ^= h >> 16u;
    h *= 2654435761u;
    h ^= h >> 13u;
    h *= 2246822519u;
    h ^= h >> 16u;
    return vec4(h >> 8u) * (1.0 / 16777216.0);
}

// uvM: unwrapped surface coordinates in metres (world XZ for stationary ground).
// N: smooth macro normal. T: surface tangent. L and V point toward light and eye.
// Directions are unit vectors in one frame. T must be nonparallel to N.
// Returns a scalar mask. Multiply by linear key radiance and a tuned gain once.
float snowGlints(vec2 uvM, float pitchM, vec3 N, vec3 T, vec3 L, vec3 V, float visibility) {
    vec2 p = uvM / max(pitchM, 1e-6);
    float px = max(length(dFdx(p)), length(dFdy(p)));
    float resolved = 1.0 - smoothstep(0.10, 0.30, px);
    if (resolved <= 0.0 || visibility <= 0.0 || dot(N,V) <= 0.0 || dot(N,L) <= 0.0)
        return 0.0;

    // Keep the entire soft spot in its cell so it cannot jump to a neighbour.
    vec4 r = snowCellValues(ivec2(floor(p)));
    vec2 centre = 0.26 + 0.48 * r.xy;
    float d = length(fract(p) - centre);
    float width = clamp(0.65 * px, 0.002, 0.145);
    float spot = 1.0 - smoothstep(0.075 - width, 0.075 + width, d);

    // Reorient the stored facet with the surface. Only its response follows the eye.
    vec3 B = normalize(cross(N,T));
    vec3 A = cross(B,N);
    vec2 slope = 1.30 * (r.zw - 0.5);
    vec3 facet = normalize(N + slope.x * A + slope.y * B);
    vec3 sumLV = L + V;
    vec3 H = sumLV * inversesqrt(max(dot(sumLV,sumLV), 1e-8));
    float flash = smoothstep(0.994, 0.9998, dot(facet,H));
    return resolved * spot * flash * clamp(visibility, 0.0, 1.0)
         * smoothstep(0.0, 0.12, dot(N,L));
}
