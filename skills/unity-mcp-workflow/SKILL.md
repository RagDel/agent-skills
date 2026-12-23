---
name: unity-mcp-workflow
description: Operate or troubleshoot the Unity Editor via Unity CLI, Pipeline or MCP. Use for scene and prefab edits, asset import, animation setup, persistence checks or Editor automation tests. Skip general Unity advice, standalone C# and engine comparisons.
---

# Unity Editor automation

Start with the exact Unity project and Editor version. Prefer direct Unity CLI commands with the project's Pipeline package. Reuse one Editor across edits. For unattended work, see §1 for the hidden session. This route needs neither desktop interaction nor MCP. Respect an explicitly chosen integration and inspect the live command or tool schema.

Use the relevant section of the [operational reference](references/workflow.md) for connection and routing (§1), saving (§2), import (§3), animation (§4) or tests and recovery (§5).

- Verify project, instance, scene, prefab stage, Play Mode, unsaved work and compile/import readiness before a write. Coordinate shared-editor ownership. Serialize dependent edits.
- Preserve asset identities and existing overrides. Save only intended Edit Mode changes. Check persistence by readback or reopening. Treat Play Mode edits as temporary.
- Assign motion authority once. Test affected transitions, events and cancellation.
- After reloads or timeouts, reacquire the target and inspect the result before retrying. Report saved assets, checks actually completed and any remaining uncertainty.
