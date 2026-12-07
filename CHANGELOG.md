# Changelog

## 0.10.0 — 2026-12-07

- **Heat curve.** Tap the radiator box for the pump's heat curve: seven outdoor temperatures and the supply set point at each (`curve_x`, `curve_y`), with the outdoor temperature now marked, what the curve gives there, the pump's calculated set point and the actual supply temperature. The supply limits (`curve_min`, `curve_max`) are stated under the chart. The entities are disabled by default in thermiagenesis; without them nothing changes. The card only reads them, and the chart's points open nothing, since the set points are writable.
- **One graph per figure.** A tile showing two figures now opens the right graph for each. On "Intern elpatron, totalt", each heater's hours open that heater's sensor; before, both opened heater 1. On "Värme ut nu", the kW opens the heat output, and the COP opens the electricity it's divided by, since COP has no sensor of its own. Tapping the tile's label still opens the first figure. The tappable figures have a faint dotted underline.

## 0.9.0 — 2026-11-26

For the sensors added in thermiagenesis 1.1. They are disabled by default there; the card draws each one it finds and nothing changes without them.

- **Power without a meter.** With no `power` entity configured, "Effekt nu" shows the pump's own estimate (`consumed_power`). A configured meter still wins.
- **Heat output and COP.** New tiles under the diagram: "Värme ut nu" with the live COP while the compressor runs (`heat_output`), "COP, senaste dygnet" (`cop_day`) and "Borrhål, senaste dygnet", the energy taken from the borehole (`source_energy`).
- **Supply set point.** The temperature the pump is aiming for sits beside the supply temperature in the radiator box (`supply_setpoint`). Hidden in the compact layout.
- **Superheat and subcooling** lead the rows of the refrigerant circuit view (`superheat`, `subcooling`).

## 0.8.2 — 2026-11-07

- The supply pipes to the radiators or the hot water tank stay coloured while the immersion heater runs on its own, for example at the end of a legionella cycle. They used to turn grey as soon as the compressor stopped, though the condenser pump still carries the heater's heat.

## 0.8.1 — 2026-11-06

- **Energy signature:** a reference that follows a sensor just below zero (−0.2 °C rounds to 0) is shown as "0 °C" instead of "−0 °C".

## 0.8.0 — 2026-11-06

- **Energy signature: backup temperature sensors.** `temperature` can be a list. For each hour the first sensor with a value is used, so a day where the main sensor dropped out is filled from the next one instead of being left out.
- **Energy signature: `exclude`.** A list of date ranges (`start`, `end`) left out of every period, for stretches where the data can't be trusted.

## 0.7.1 — 2026-11-01

- The floor heating row says "går" or "står" (English "running"/"stopped") instead of the pump's power, which read like the heating power. `floor_pump_power` now only opens on tap.

## 0.7.0 — 2026-11-01

- **Floor heating pump.** New optional `entities.floor_pump` (switch or binary sensor) and `entities.floor_pump_power` (W). When set, the radiator box gets a "Golvvärme" row with a small pump symbol that turns orange and spins while the pump runs, and its power ("29 W") or "står" when it is off. ΔT moves up to the box's title row to make room. The label shortens to "Golv" in the compact layout. Tap the symbol for the pump, the value for its power.

## 0.6.2 — 2026-11-01

- **Brine colours follow temperature.** The colder side, brine out on its way back to the borehole, is now the deeper blue and brine in the paler one, the same way the radiator supply is a stronger orange than the return.

## 0.6.1 — 2026-10-30

- **Legionella cycles in the tank view.** Periods when the pump's demand was "Anti legionella" are shaded in the chart, and a line says when the last cycle ran and roughly when the next one is due: the last start plus the median gap between starts over 15 days, or a week when there is only one. While a cycle runs it says so.

## 0.6.0 — 2026-10-30

- **The hot water tank is clickable.** It opens a view with the tank's top and bottom temperatures as two curves over 1, 3 or 7 days (default 3, or `tank_hours`), from the recorder's history, with the tap water start and stop temperatures as dashed lines. The legend shows the current values; tapping one opens its more-info. "‹ Tillbaka" returns to the diagram.
- New default entities `tap_start` and `tap_stop` (`number.diplomat_inverter_duo_start/stop_temperature_tap_water`).

## 0.5.1 — 2026-10-29

- **Energy signature:** the difference between the newest and the first period is shown at the reference line, after the temperature and in the newest period's colour ("6 °C · ute nu · 40 % lägre").
- The card keeps its height when the line is moved to a temperature where a period has no days: the finding row then says which periods are missing ("Ingen jämförelse vid −7 °C: Ny pump saknar mätdagar där"), the legend shows "– vid −7 °C", and the title row has room for the "Tillbaka till …" button from the start.

## 0.5.0 — 2026-10-29

- **Energy signature: the reference can follow a sensor.** `reference` takes an entity id as well as a number, for example the outdoor temperature. The dashed line then sits at today's temperature (rounded to half a degree), is marked "ute nu", and the finding compares the periods at today's weather. When the sensor has no value, `reference_fallback` (default 5 °C) is used.
- **Drag the reference line.** Press or drag anywhere in the chart, or use the left and right arrow keys, to read the curves at another temperature. A button, "Tillbaka till …", puts it back to the configured reference. The temperature is shown above the line.

## 0.4.3 — 2026-10-25

- The explanation line no longer repeats the chip ("Inget behov" / "Inget behov just nu", "Värme" / "Värme · ingen begränsning"). It now says since when the compressor has been running or stopped, from the compressor signal's last change: "Går sedan 16:33", "Står still sedan igår 22:05", "… sedan 21 okt 09:00". Limits, notices, the restart delay, heating stop and alarms follow as before.

## 0.4.2 — 2026-10-25

- "Inget behov just nu" no longer adds "· gradminuter …". That value is the heating season integral (it decides heating stop against the limit, and sat at its floor for days), not the degree minutes that start the compressor; the register map has none of those.
- The integral is shown where it belongs: as "Värmesäsongsintegral" in the refrigerant-circuit details next to the heating stop limit, and as the tooltip of the heating stop pill.

## 0.4.1 — 2026-10-25

- The "temporarily blocked" notice is now what it is: the restart delay the pump starts each time the compressor stops (about 5 minutes). The explanation line reads "Omstartsspärr efter stopp · 3 min kvar" ("Restart delay after a stop · 3 min left"), and the refrigerant-circuit details show the minutes left instead of "Ja".

## 0.4.0 — 2026-10-24

- New card in the same file: `custom:calibra-signature-card`. It plots the energy signature, daily kWh against daily mean outdoor temperature from long-term statistics, with one coloured series and fitted curve per period, so an old and a new heat pump can be compared at the same temperature.

## 0.3.1 — 2026-10-24

- Empty gear and immersion segments, idle pipes and the borehole use theme-neutral translucent greys, so they stay visible on Home Assistant's default light and dark backgrounds (they almost vanished on the default light theme).

## 0.3.0 — 2026-10-24

- Brine and condenser pumps are drawn on their pipes as pump symbols: a ring filled to the speed, the percentage below, and an impeller that spins faster at higher speed (still with reduced motion). The pump rows in the compressor box are gone.
- The compressor box is shorter; the tank return enters it from below.

## 0.2.2 — 2026-10-24

- The immersion heater row drops its "steg X av Y" text too; the bar shows the step. With `immersion_step_kw` the row shows the current power instead. The whole row opens the sensor's more-info.

## 0.2.1 — 2026-10-24

- Removed the "Växel X av Y (tillåtna)" text from the compressor box and the explanation line; the gear bar already shows used and allowed gears. The compressor speed takes its place, and the box is tighter.

## 0.2.0 — 2026-10-24

- The internal immersion heater gets a step bar like the compressor's gears, in both layouts: "steg 1 av 3".
- New options: `immersion_steps` (default 3) and `immersion_step_kw`.

## 0.1.1 — 2026-10-24

- The compact layout (below 560 px) also shows the immersion heater row in the compressor box: "Elpatron av", or highlighted with the active step.

## 0.1.0 — 2026-10-24

First version:
- borehole, compressor with gear limits, diverting valve, radiators, TWC tank and an optional separate water heater;
- flow arrows, and an explanation line ("why") with notices;
- the refrigerant circuit view;
- compact layout below 560 px;
- Swedish and English.
