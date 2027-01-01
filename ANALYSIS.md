# Little Industry (Mobile) - Project Analysis & Roadmap

## Project Overview
Little Industry Mobile is an automated supply-chain crafting and city-building tycoon game built with React Native / Expo (SDK 58) and TypeScript. It is adapted from the C# desktop game (*LittleIndustry_2* / MonoGame).

As mayor of a growing city, players manage resource harvesting, refining supply chains, worker employment, land usage, storage capacities, and economic development.

---

## Architectural Decisions
- **Scope Strategy:** Streamlined MVP covering the 4 core Industrial Sectors (Logging, Masonry, Smithing, Farming) and complete worker/building supply chain.
- **Game Engine & State:** Reactive Zustand store managing simulation state, paired with AsyncStorage for automatic local persistence.
- **Time Cycle:** Faithful discrete Day Cycle (4.5s base day duration, 1x/2x/3x/Pause controls, day-end batch tick, smooth progress meter). Foreground-only execution with AppState lifecycle handling.
- **Visual Design:** Modern clean mobile-first Landscape UI (`orientation: "landscape"`) with a compact single-row top HUD, left vertical sector rail, two-column sector dashboard, centered multi-column landscape modals, vector icons for HUD/actions, and original PNG illustrations for buildings and workers.
- **Platform Stack:** Expo SDK 58, Expo Router, React Native 0.88, React 19.3, TypeScript, React Native Reanimated, Expo Haptics, React Native SVG.

---

## Core Simulation Specifications (From Original C#)
### Resources
- **Raw Resources:** Wood, Stone, Metal, Crops.
- **Refined Goods:** Planks, Bricks, Beams, Food.
- **Currency:** Gold, Emergency Rations.

### Industrial Sectors & Workforce
1. **Logging Sector:**
   - Raw: Wood (Harvested by Lumberjacks; Base building: Hut)
   - Refined: Planks (Processed by Carpenters; Base building: Sawmill)
2. **Masonry Sector:**
   - Raw: Stone (Harvested by Hewers; Base building: Quarry)
   - Refined: Bricks (Processed by Stonemasons; Base building: Workshop)
3. **Smithing Sector:**
   - Raw: Metal (Harvested by Miners; Base building: Mine)
   - Refined: Beams (Processed by Blacksmiths; Base building: Forge)
4. **Farming Sector:**
   - Raw: Crops (Harvested by Farmers; Base building: Farm)
   - Refined: Food (Cooked by Cooks; Base building: Kitchen)

### Sector Upgrades (Exponential Curves with Per-Sector Tier Scaling)
- **Sector Multipliers:** Logging `1.0x`, Farming `1.15x`, Masonry `1.35x`, Smithing `1.75x`
- **Harvesting Speed:** Level 1-9 (`cost = Math.floor(60 * Math.pow(1.85, level - 1) * sectorMultiplier)`)
- **Refining Speed:** Level 1-9 (`cost = Math.floor(75 * Math.pow(1.85, level - 1) * sectorMultiplier)`)
- **Storage Capacity:** Level 1-10 (`cost = Math.floor(50 * Math.pow(1.76, level - 1) * sectorMultiplier)`)

### Workers & Hunger
- Workers consume food at day's end. If insufficient food is available, workers eat from emergency Rations. If neither is available, workers accumulate hunger and perish after 3 consecutive days.
- Additional buildings expand worker capacity and land usage.

---

## Phased Implementation Roadmap

### Phase 1: Core Foundation & Assets (COMPLETED)
- [x] Extract and organize PNG building & worker sprites from `LittleIndustry_2\Content\Images` into `assets/game/`.
- [x] Define TypeScript domain models (`ResourceKind`, `SectorKind`, `BuildingKind`, `UnitKind`, `BuildCost`, `DayResult`).
- [x] Setup Zustand store (`useGameStore`) and AsyncStorage persistence engine.
- [x] Setup design tokens (colors, spacing, typography) and asset registry.

### Phase 2: Industrial Simulation Engine (COMPLETED)
- [x] Implement `useGameLoop` hook (4.5s day counter, 1x/2x/3x/Pause, day progress float, AppState pause/resume).
- [x] Implement simulation tick in `useGameStore`:
  - Daily raw resource harvesting calculations.
  - Daily refined goods processing proportional to available raw resources (per-sector `rawInputPerRefiner`: Logging `1`, Masonry `2`, Smithing `2.25`, Farming `1.5`; fractional decimal efficiency = `rawConsumed / rawNeeded`, displayed on `SectorDashboard` and City Hall `SectorsPanel`).
  - Worker feeding, ration backup, and starvation logic.
  - Storage cap enforcement.
- [x] Implement Sector upgrade logic (Harvest Speed, Refining Speed, Storage capacity).
- [x] Implement Building construction and Worker hiring/firing logic with land constraints.

### Phase 3: Mobile UI & Interaction Design (COMPLETED)
- [x] Top Sticky HUD (`GameHeader.tsx`): Compact single-row landscape bar with Day number, time controls (Pause, 1x, 2x, 3x), inline scrollable resource badges, Gold/Food/Rations pills, and bottom-edge day progress bar.
- [x] Sector Switcher (`SectorTabs.tsx`): Vertical left navigation rail for Logging, Masonry, Smithing, and Farming with live sector worker counts.
- [x] Sector Dashboard (`SectorDashboard.tsx`): Two-column landscape layout with compact sector/land header, Harvester & Refiner facility cards on the left, and Storage gauges + 2×2 action button grid on the right.
- [x] Landscape Action Dialogs: Centered multi-column modals with iOS `supportedOrientations` for landscape:
  - **Build Modal (`BuildModal.tsx`):** Side-by-side structures with header land status, cost preview, and build action.
  - **Hire Modal (`HireModal.tsx`):** Side-by-side worker recruitment cards with wage/food cost and hire/dismiss actions.
  - **Upgrade Modal (`UpgradeModal.tsx`):** 3-column sector speed and storage upgrades with live exponential cost calculation.
  - **Sell Modal (`SellModal.tsx`):** Side-by-side raw and refined resource liquidation cards.
  - **Land Modal (`LandModal.tsx`):** Compact landscape dialog for sector land expansion.
  - **Rations Modal (`RationsModal.tsx`):** Compact landscape dialog for emergency food rations purchasing.
- [x] **Global Alert System (`AlertToastBanner.tsx`, `AlertsModal.tsx`, `GameControlBar.tsx`):** Persistent inbox (40-entry cap, AsyncStorage persisted, cleared on Reset City) accessible via Bell pill with unread badge left of Monuments in `GameControlBar`, plus bottom-center auto-dismissing (~5s) toasts across all screens. Covers worker starvation/deaths, low food runway (<5 days), resident hunger, and research unlocked/completed with tag deduplication, 3-day toast cooldown, severity escalation, auto-slow to `1x` on Urgent/Severe alerts, and tap-to-jump links (`Rations`, `Research`, `Residential`).
- [x] City Hall / Almanac Screen (`explore.tsx` + `src/components/game/cityhall/`): 4-tab landscape left-rail dashboard (`Overview` with KPIs, persisted `lifetimeStats`, and Reset City; `Production` with expected vs. last-day yields, food demand/runway/hunger alerts, 7-day net food surplus/deficit bar chart, and `RationsModal` shortcut; `Sectors` with 2×2 district breakdown and tap-to-jump navigation; `Almanac` with 20-day `dayHistory` log and supply chain guide).

### Phase 4: Polish, Balance & Verification (COMPLETED)
- [x] Integrated tactile haptic feedback (`expo-haptics`) across buttons, speed toggles, day turnovers, and warnings.
- [x] Installed `react-native-svg` for vector icons.
- [x] Validated TypeScript compilation (`npx tsc --noEmit` exited with 0 errors).
- [x] Validated ESLint (`npx expo lint` exited with 0 errors and 0 warnings).

---

### Phase 5: Residential & Financial Zones (COMPLETED)
- [x] **Residential Zone (`residential.tsx`):** Houses, Apartments (+Landlords), City Parks, Grand Hotels; Resident feeding (`0.6` food/day), Hunger, Happiness (`0–100%`, amenity boost capped at `+22%`), Population growth/departure, Attractiveness, Tourists, and weekly Tax Rate stepper (`1–12G` collected every 7 days, convex happiness penalty up to `-92%`, unlocked by first Bank).
- [x] **Financial Zone (`financial.tsx`):** City Banks (`1.25%` daily interest capped at `30G/bank`), Grand Markets (`+8%` sell price multiplier + `+4.5%` Happiness / `+4.5` Attractiveness), and Restaurants (+Chefs scaling daily dining revenue from residents & tourists).
- [x] **Bottom Navigation & Modals:** Added dedicated `Residential`, `Financial`, and `Research` (`research.tsx`) tabs to `AppTabs`, moved `Monuments` (`monuments.tsx`, hidden route) to a top-bar pill in `GameHeader` to the left of Gold, generalized `BuildModal`, `HireModal`, `LandModal`, and `SellModal` across all zones, and integrated resident food demand, passive income, and lifetime records into City Hall.
- [x] **City Monuments (`monuments.tsx`):** 7 sequential unique landmarks (Wooden Plaque → Stone Pile → Stone Arch → Scrap Metal Sculpture → Bronze Statue → Gilded Pyramid → Grand Clocktower) built via incremental `+10`/`+50`/`Max` resource & Gold contributions + manual Unveil step, granting permanent Attractiveness boosts (`+2/+4/+7/+11/+17/+26/+40`, total `+107`) with PNG artwork in `assets/game/monuments/` (`MONUMENT_IMAGES`). The Stone Arch bridges Masonry into Smithing (`150` Stone, `75` Bricks, `750` Gold), and the Grand Clocktower requires all 6 non-farming industrial resources plus Gold (`800` Wood, `650` Planks, `750` Stone, `650` Bricks, `450` Metal, `400` Beams, `15,000` Gold).

---

### Phase 6: Research Projects (COMPLETED)
- [x] **Research Projects (`research.tsx`):** Adapted all 6 research projects from `LittleIndustryLib` with Gold funding, day-based research timers, and prerequisites:
  - **Taxation** (`250G`, `14d`, req: 1 City Bank): Unlocks weekly resident tax collection.
  - **Automated Distribution** (`950G`, `21d`): Automatically sells excess non-food resources above storage limits at `25%` value (with Market multiplier).
  - **Food Preservation** (`300G`, `10d`): Automatically converts excess food above Farming storage into emergency Rations (capped at `500`).
  - **Budget Efficiency** (`500G`, `30d`, req: `1,000G` treasury): Reduces all sector upgrade costs by `15%`.
  - **Vertical Urbanization** (`600G`, `10d`, req: 1 Blacksmith Forge): Reduces building land usage by `25%` across all sectors and districts (min `1` plot).
  - **Nutrient Optimization** (`400G`, `15d`): Reduces daily worker food demand by `12%`.

## Future Expansions (Post-MVP Milestones)
- [ ] **Phase 7: Achievements, Audio & Offline Idle Progress** (SoundManager with original WAVs, milestone achievements, capped offline catch-up).
