# Stage 1: Plan

Output: `.harness/plan.md`, written from [../templates/plan.md](../templates/plan.md).

## Rules

- If the task is unclear, ask questions one at a time before writing the plan.
- The task is a Linear issue → read it first (`get_issue` and its comments).
- Use exact file paths.
- Touches Expo or React Native APIs → read the versioned Expo docs first (see AGENTS.md), never from memory.
- UI text is never hard-coded: fill the Translations section with every new key in English and Russian.
- Before showing the plan, check it against the task: everything covered, nothing extra.
- Show the plan and stop. Write code only after the human says "yes".
- Notes from the human → update the plan and wait again.
- The plan turns out wrong during work → stop, update the plan, ask again.

## Simple vs big tasks

- Simple task (fix, small feature): this short plan.
- Big feature: superpowers `writing-plans` in full, only when the human asks.
