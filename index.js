// Host half for dsh-plugin-forge-studio v2.1.
//
// The bundle's meaningful host-side contribution is its Agent preset row in
// cordis.patch.yml. This sibling row exists so the package can also declare a
// prebuilt browser half through dsh.client; it deliberately registers no
// services, tools or listeners of its own. The browser half is the v2.1
// "Plugin Forge" local studio (briefs, blueprint library, delivery reports).
export const name = 'plugin-dev-forge';

export function apply() {}
