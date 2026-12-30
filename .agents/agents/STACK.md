# Antigravity Role Stack (point 16 / G31)

Static role files MUST use `model: inherit`. Antigravity's file loader ignores
`invoke_subagent(Model=...)`, so each role is registered once per session and invoked by type:

```
define_subagent(Name="agy-orchestrator", ...)
define_subagent(Name="agy-planner", ...)
define_subagent(Name="agy-general-purpose", ...)
define_subagent(Name="agy-explore", ...)
define_subagent(Name="agy-implementer", ...)
define_subagent(Name="agy-tester", ...)
define_subagent(Name="agy-reviewer", ...)
define_subagent(Name="agy-advisor", ...)
```

Dispatch with exact display strings (never pro/flash). Example calls:

```
invoke_subagent(TypeName="agy-explore", Model="Gemini Helium (Medium)")
invoke_subagent(TypeName="agy-tester", Model="Gemini Helium (Medium)")
invoke_subagent(TypeName="agy-orchestrator", Model="Gemini 4 Neon (Medium)")
invoke_subagent(TypeName="agy-planner", Model="Gemini 4 Neon (Medium)")
invoke_subagent(TypeName="agy-planner", Model="Gemini 4 Neon (High)")
invoke_subagent(TypeName="agy-implementer", Model="Gemini 4 Neon (Medium)")
invoke_subagent(TypeName="agy-implementer", Model="Gemini 4 Neon (High)")
invoke_subagent(TypeName="agy-implementer", Model="Gemini 4 Neon (XHigh)")
invoke_subagent(TypeName="agy-reviewer", Model="Gemini 4 Neon (Medium)")
invoke_subagent(TypeName="agy-advisor", Model="Gemini 4 Neon (Medium)")
```

Display mapping:

- Gemini 4 Neon (Medium)   -> agy-orchestrator, agy-planner E0/E1, agy-implementer E0, agy-reviewer, agy-advisor
- Gemini 4 Neon (High)     -> agy-planner E1, agy-implementer E2
- Gemini 4 Neon (XHigh)    -> agy-planner E4, agy-implementer E3/E4/E5
- Gemini Helium (Medium)   -> agy-general-purpose, agy-explore, agy-tester
