// Above-water, Y-up helpers. Linear RGB, normalized vectors, metres.
// Supply your own sampling, visibility, filtering, lighting and output transform.
#ifndef WATER_SKILL_OPTICS
#define WATER_SKILL_OPTICS

vec3 waterNormal(vec2 slopeXZ) {
    return normalize(vec3(-slopeXZ.x, 1.0, -slopeXZ.y));
}

// Smooth air-to-water interface, Schlick approximation, n_water ~1.333.
// V points from the water to the camera. Use a visible, outward-facing N.
float waterFresnel(vec3 N, vec3 V) {
    float x = 1.0 - clamp(dot(N, V), 0.0, 1.0);
    return 0.02037 + 0.97963 * x*x*x*x*x;
}

vec3 waterTransmission(vec3 extinctionPerMetre, float metres) {
    return exp(-max(extinctionPerMetre, vec3(0.0)) * max(metres, 0.0));
}

// bedLit includes submerged lighting and caustics. deepLight approximates
// in-scattering. reflectedLight excludes any sun lobe lit separately.
vec3 waterComposite(vec3 bedLit, vec3 deepLight, vec3 reflectedLight,
                    vec3 transmittance, float fresnel) {
    vec3 through = mix(deepLight, bedLit, transmittance);
    return mix(through, reflectedLight, clamp(fresnel, 0.0, 1.0));
}

#endif
