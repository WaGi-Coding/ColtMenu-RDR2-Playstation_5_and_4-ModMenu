# **ColtMenu** - Red Dead Redemption 2 Mod Menu for Playstation 5 and Playstation 4

![Platform](https://img.shields.io/badge/PLATFORM-PS5%20%26%20PS4-6f42c1?style=for-the-badge)
![Game Version](https://img.shields.io/badge/GAME_VERSION-1.32-orange?style=for-the-badge)
![Format](https://img.shields.io/badge/FORMAT-ELF_PAYLOAD_%26_PRX_PLUGIN-5c2d91?style=for-the-badge)
![Latest GitHub release](https://img.shields.io/github/v/release/WaGi-Coding/ColtMenu-RDR2-Playstation_5_and_4-ModMenu?label=latest%20release&style=for-the-badge)
![GitHub release downloads](https://img.shields.io/github/downloads/WaGi-Coding/ColtMenu-RDR2-Playstation_5_and_4-ModMenu/total?label=downloads&style=for-the-badge)
![GitHub stars](https://img.shields.io/github/stars/WaGi-Coding/ColtMenu-RDR2-Playstation_5_and_4-ModMenu?style=social)


<p align="center">
  <a href="https://github.com/WaGi-Coding/ColtMenu-RDR2-Playstation_5_and_4-ModMenu/releases/"><img alt="Download" src="https://i.imgur.com/IMSXFnA.png"/></a>
</p>

<p align="center">
  <a href="https://wagi-coding.github.io/ColtMenu-RDR2-Playstation_5_and_4-ModMenu/interactive_menu/"><img alt="ColtMenu Interactive Preview" src="./preview_btn.jpeg" /></a>
</p>


**Red Dead Redemption 2** Story-Mode Mod-Menu for **PS5** as standalone loader payload or as nexHEN plugin & **PS4** as GoldHEN plugin.

Supports game version **1.32**: `CUSA08519` (EU) and `CUSA03041` (US).

<p align="center">
  <img alt="ColtMenu Preview" src="./ColtMenu-Hero.jpeg" />
</p>

https://github.com/user-attachments/assets/1cf0d14a-e608-4fe3-b35a-8e190ccd7887

## Installation

> [!IMPORTANT]
> **PS5 on firmware 14.xx: you need kstuff-ng v1.06 or newer**
>
> ColtMenu has to change RDR2's code while the game runs, and kstuff has to allow that. With some earlier 14.xx builds ColtMenu loads, but the menu doesn't open.
>
> 1. Restart the console.
> 2. Load **`kstuff-14xx.elf`** from the [latest kstuff-ng release by EchoStretch](https://github.com/EchoStretch/kstuff-ng/releases) **instead of** your current kstuff, not in addition to it. If you use autoload, replace the old file there.
> 3. Load ColtMenu as usual and start the game.
>
> Don't take `kstuff.elf` on 14.xx, that file is for 13.60 and below. If ColtMenu already works for you on 13.60 or below, keep the kstuff you have.

<details>
<summary><strong>PS5</strong></summary>
<br>

<blockquote>

<details>
<summary><strong>With Loader</strong></summary>

Just load the Payload `ColtMenu_Loader_v1.x.elf` in your Payload-Manager and start the Game.

</details>

<details>
<summary><strong>As Plugin</strong></summary>

1. Copy `ColtMenu.prx` to `/data/nexHEN/plugins/` on the PS5, for example via FTP.
2. Open **Settings → ★ nexHEN Toolbox → Plugins → Plugin Autoload**.
3. Select Red Dead Redemption 2 and enable `ColtMenu.prx`.
4. Start the game and open the menu with **R3 + D-Pad Right**.


</details>

</blockquote>

Tested on PS5 FW 13.60 (CUSA08519, v1.32).

</details>

<details>
<summary><strong>PS4</strong></summary>
<br>

<blockquote>

Use `ColtMenu_PS4.prx` (GoldHEN). Copy it to `/data/GoldHEN/plugins/`.

Add your game to `/data/GoldHEN/plugins.ini`

**EU Version:**
```ini
[CUSA08519]
/data/GoldHEN/plugins/ColtMenu_PS4.prx=true
```
or

**US Version:**
```ini
[CUSA03041]
/data/GoldHEN/plugins/ColtMenu_PS4.prx=true
```

Turn on the GoldHEN Plugin Loader and start the game. The PS4 Build is the same as the PS5 Build, only the SELF signing info differs.

</blockquote>

Tested on PS4 FW 12.00 (CUSA08519, v1.32)

</details>

---
<details>
<summary><strong>Controls</strong></summary>

| Input              | Action                                              |
| ------------------ | --------------------------------------------------- |
| R3 + D-Pad Right   | Open or close the menu                              |
| D-Pad Up / Down    | Navigate                                            |
| D-Pad Left / Right | Change a value                                      |
| X                  | Select or apply                                     |
| Circle             | Go back or close the menu                           |
| Square             | Remove the highlighted clothing or facial-hair part; delete a saved position (press twice) |
| Triangle           | Rename a saved position (opens the system keyboard) |

The menu remembers the current page and selection when closed. In clothing
and facial-hair selectors, use Left/Right to choose a component and X to apply it.
</details>

---

<details>
<summary><strong>Menu</strong></summary>
Main menu entries are listed in their in-game order. Toggles keep their state
until switched off; actions run once.

### 1. Player

| Feature                | Type            | Description                                                                                                                                                                                                     |
| ---------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| God Mode               | Toggle          | Invincible player                                                                                                                                                                                               |
| Unlimited Stamina      | Toggle          | Stamina never drains                                                                                                                                                                                            |
| Overpowered Cores      | Toggle          | Keeps the cores at maximum                                                                                                                                                                                      |
| Unlimited Deadeye      | Toggle          | Deadeye never drains                                                                                                                                                                                            |
| Never Wanted           | Toggle          | No bounty or wanted level                                                                                                                                                                                       |
| Slow Motion            | Toggle          | Slows down the game                                                                                                                                                                                             |
| Player Ignore          | Toggle          | NPCs ignore the player                                                                                                                                                                                          |
| Invisibility           | Toggle          | Hides the player                                                                                                                                                                                                |
| Hide Satchel           | Toggle          | Hides the satchel on your hip; switching it off puts the same satchel back. Hidden again if the game puts it back on                                                                                            |
| Naked                  | Toggle          | Removes Arthur's clothing; switching it off puts the exact outfit back. Arthur only (other characters have no body under their clothes)                                                                         |
| No Ragdoll             | Toggle          | You no longer fall over from hits, explosions or collisions                                                                                                                                                     |
| Run In Camp            | Toggle          | Run and sprint in camp instead of the forced walk. Works in every walk zone a script sets up; your horse keeps the camp speed limit. Off brings the walk back                                                   |
| Tuberculosis Mode      | Toggle + option | Always a little ill: weak walk, slightly sick view, light coughs. Smoking starts an attack. D-Pad Left / Right picks Blinking or No Blinking, see [Tuberculosis Mode](#tuberculosis-mode)                        |
| Super Run / Super Swim | Toggle + speed  | Faster running and swimming. One row each: D-Pad Left / Right picks Fast, Super Fast or Extreme, X turns it on or off. The speed choice is saved                                                                |
| Super Jump             | Toggle + height | Jump 1 to 100 m high: D-Pad Left / Right sets the height, X turns it on or off. Lands softly without falling over. The height is saved                                                                          |
| No-Clip                | Toggle + speed  | One row: D-Pad Left / Right picks Slow, Normal, Fast or Very Fast, X turns it on or off. Left stick flies forward/back and strafes left/right along the camera, X rises, Square sinks, hold L3 for double speed |
| Money                  | Submenu         | Select an amount and add or remove it                                                                                                                                                                           |
| Clear All Bounties     | Action          | Clears your bounty, wanted status and bounty hunter pursuit                                                                                                                                                     |
| Honor                  | Submenu         | Apply a chosen honor value, **Honor Max**, **Honor Min**, **Honor 0**; **Lock Honor** keeps it at the current value                                                                                             |
| Outfits                | Submenu         | See [Outfits](#outfits)                                                                                                                                                                                         |
| Clean Player           | Action          | Removes dirt and blood                                                                                                                                                                                          |
| Ragdoll                | Action          | Knocks you down for three seconds, also out of the saddle and with **No Ragdoll** or **Never Fall Off** on; both apply again once you are up                                                                    |
| Suicide                | Action          | Kills the player                                                                                                                                                                                                |

#### Tuberculosis Mode

- **Calm:** Arthur walks weakly and coughs lightly every 40 to 100 seconds, on foot or riding. The view is slightly sick, clearly weaker than in an attack and never with blinks. Nothing drains.
- **Attack:** starts with the first drag on a cigarette, cigar or pipe, from the satchel or from **Smoking** in Animations. Put out before that, it does nothing. The view gets much worse, the coughs get heavier and more frequent, and the health core drains (a full one lasts two minutes). A cigarette also takes 10 off the core at once, a cigar or pipe 25, and smoking again during an attack costs the same on top. The emptier the core, the worse it gets: blackout blinks and no sprinting, then only walking.
- **Getting out:** food and tonics that restore the health core buy time. After 30 seconds, filling the core ends the attack.
- **Collapse:** at an empty core he goes down, even in the middle of a smoke, as in "A Fork in the Road", with the original sound, the screen turns black, and he wakes up six hours later at the same spot with a quarter of his core. He still lies there for a moment before he gets up.

The collapse waits while he is riding, swimming, or being attacked. During missions he only coughs, the view is clear, and a running attack pauses. With a weapon drawn the cough is only heard. With Freeze Time on, no hours pass. Works with any human model; animals are not affected.

D-Pad Left / Right on the toggle picks **Blinking** or **No Blinking**. No Blinking leaves out the blackout blinks and stops one that is running right away; everything else stays the same. The choice can be changed at any time, also during an attack, and is saved with the config.

The walk style is always Weak while the mode is on, whatever Walk Style in Animations says. The style picked there comes back when the mode is turned off.

### Outfits

| Feature                          | Description                                                                                                                                                                                                                                                                                                                                                                        |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The Wittemore (High / Low Honor) | Equips the blue or red Wittemore suit                                                                                                                                                                                                                                                                                                                                              |
| Custom Clothing                  | Pick a component per category (hats, hair, coats, shirts, vests, pants, boots, gloves, neckties, neckwear, suspenders, spats, chaps, accessories, belts, gunbelts, badges, cloaks, satchels, spurs, holsters, masks) with Left/Right and apply it with X. Use **Apply All Clothing** to wear the whole selection. Press **Square** to remove the part of the highlighted category. |
| Beard & Face Hair                | Select chin beards, chops and mustaches, apply them with X or **Apply all Facial Hair**, remove them with **Square**, or use **Shave Clean**                                                                                                                                                                                                                                       |

Clothing and facial-hair entries show their in-game names.

### 2. Weapon Options

| Feature                              | Type   | Description                                                                                                                                                              |
| ------------------------------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Infinite Ammo                        | Toggle | Ammunition never runs out                                                                                                                                                |
| One Hit Kill                         | Toggle | Every hit kills                                                                                                                                                          |
| Give All Weapons / Take All Weapons  | Action | Add or remove every weapon                                                                                                                                               |
| Give All Ammo                        | Action | Fills every ammo type to what your satchel holds, without giving or switching weapons. Throwables are filled only if you carry them                                      |
| Give All Weapons To Horse            | Action | Gives the horse every weapon                                                                                                                                             |
| Equip Semi-Auto / Equip Best Weapons | Action | Equips the weapons from the preset                                                                                                                                       |
| Unlock Dual Wield                    | Toggle | Use two sidearms at once without the off-hand holster from the story: pick the second one in the weapon wheel. Off takes it away again unless you already had dual wield |
| Max Upgrade All Weapons              | Action | Applies the best upgrades                                                                                                                                                |

### 3. Horse

| Feature               | Type   | Description                  |
| --------------------- | ------ | ---------------------------- |
| God Mode              | Toggle | Invincible horse             |
| Unlimited Stamina     | Toggle | Horse stamina never drains   |
| Invisibility          | Toggle | Hides the horse              |
| Super Run             | Toggle + speed | Faster horse: D-Pad Left / Right picks Fast, Super Fast or Extreme, X turns it on or off. Jumps keep their speed but no longer shoot forward. The speed is saved |
| Super Jump            | Toggle + height | Horse jumps 1 to 100 m high: D-Pad Left / Right sets the height, X turns it on or off. Press the horse jump button as usual; horse and rider land softly. The height is saved |
| Never Fall Off        | Toggle | You cannot be thrown off     |
| No Ragdoll            | Toggle | Your horse no longer falls over; it stays on the last or saddle horse after dismounting |
| No-Clip               | Toggle + speed | Same as in Player    |
| Speed Display         | Option | Off, MPH or KM/H             |
| Get On Horse          | Action | Mounts your horse            |
| Bring Horse To Me     | Action | Calls the horse to you       |
| Ragdoll               | Action | Knocks your horse down for three seconds, also with **No Ragdoll** on; it gets up by itself |
| Claim Horse           | Action | Makes the nearby horse yours |
| Max. Bonding Level    | Action | Maximum bonding              |
| Upgrade Saddle & Tack | Action | Opens the tack upgrade       |

### 4. Wagon

Everything here works on the wagon you sit on, or else the last wagon you used (drove,
rode on or spawned). Trains are never affected. Each action reports whether it worked.

| Feature                   | Type    | Description                 |
| ------------------------- | ------- | --------------------------- |
| Flip Upright              | Action  | Turns the wagon upright     |
| Repair                    | Action  | Repairs the wagon           |
| Get In                    | Action  | Takes the driver seat, or a free passenger seat when it is taken |
| Bring Wagon To Me         | Action  | Moves the wagon and its team next to you |
| Ragdoll Horses            | Action  | Knocks the hitched horses down for three seconds, also with **Keep Horses Hitched** on; they get up by themselves |
| Unbreakable               | Toggle  | The wagon takes no damage and nothing breaks off (wheels, axles, tyres) |
| Horses God Mode           | Toggle  | The hitched horses are invincible |
| Keep Horses Hitched       | Toggle  | The yoke cannot break and the horses cannot come loose or ragdoll; a horse that still comes loose is put back and hitched again facing forward, and one hitched backwards is turned around |
| Never Fall Off            | Toggle  | You cannot be knocked off; if a crash still throws you off without pressing exit, you are put straight back on your seat |
| No-Clip                   | Toggle + speed | Same as in Player    |
| Speed Display             | Option  | Off, MPH or KM/H            |

All Wagon toggles are saved with Save Config.

### 5. Inventory

| Feature              | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Manage Inventory     | The menu's items you carry, sorted by name. Left/Right changes the count (Left stops at 1); Square twice removes the item completely. The journal, satchel, pouches, documents, story items and Arthur's pocket watch are never listed                                                                                                                                                                                                                                                                                                                                                              |
| Infinite Consumables | Toggle below Manage Inventory: tobacco, alcohol, tonics, food, horse care, herbs, raw meat, kit items and bait you use are put back a moment later, so 3 cigarettes stay 3. Opened items (a started bottle of medicine or whiskey, a started cigarette box) are covered too: using one keeps it, and opening a full one leaves the satchel as it was. It can't tell using from selling or handing over, so those come back too. Only small losses (up to 5 of an item) are put back, never a whole inventory change; valuables, trinkets, pelts and watches are not covered. Saved with Save Config |
| Amount               | How many of an item one press adds (1 to 99)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Categories           | Tobacco & Alcohol, Tonics & Remedies, Snacks & Canned Food, Fresh & Foraged Food, Cooked Meat, Horse Care, Herbs & Ingredients, Kit, Fishing Bait & Lures, Valuables, Trinkets & Talismans, Pelts, Feathers, Animal Parts & Fish, Legendary Animal Parts                                                                                                                                                                                                                                                                                                                                            |

Press X on an item to add it to your satchel. Items keep the game's limit per item:
when a stack is full, the toast says there is no room, and an amount that only
partly fits adds what fits. Pelts, goat hair and sheep wool have one row each:
Left/Right picks Perfect (the default), Good or Poor, and X adds that quality. Item names come from the game. The item list is from
[Rampagio](https://github.com/Evasion3356/Rampagio)'s catalog (MIT).

### 6. Teleport

| Entry                | Contents                                       |
| -------------------- | ---------------------------------------------- |
| Teleport to Waypoint | Moves you to the map waypoint                  |
| Saved Positions      | Your own teleport spots, see below             |
| Towns                | Town list                                      |
| Landmarks            | Landmark list                                  |
| Shops                | **General Stores**, **Gunsmiths**, **Doctors** |
| Saloons              | Saloon list                                    |

**Saved Positions**: **Save Current Position** stores where you stand (and the way you face) as
"Position 1", "Position 2", ... Below the line are all saved positions, 50 per page; with more
than one page a **Page 1/X** row appears under Save Current Position (D-Pad Left / Right).
X teleports there, Triangle renames the entry with the system keyboard, Square twice deletes it.
The list is kept in `/data/ColtMenu/SavedPositions.txt` (up to 200 positions) and written
right away, no Save Config needed.

### 7. Spawner

| Menu                | Feature                                            | Description                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Peds**            | Group / Model                                      | Choose a group and a model                                                                                                                                                                                                                                                                                                                                                                                               |
|                     | Spawn As Enemy, Freeze In Place                    | Toggles applied to new peds                                                                                                                                                                                                                                                                                                                                                                                              |
|                     | Spawn                                              | Spawns the selected ped                                                                                                                                                                                                                                                                                                                                                                                                  |
|                     | Legendary Animals                                  | Spawn the story legendaries with their legendary coats: Bear, Beaver, Boar, Buck, Bullgator, Cougar, Coyote, Elk, Fox, Moose, Panther, Pronghorn, Ram, Wolf and Tatanka Bison                                                                                                                                                                                                                                            |
|                     | Spawned Peds                                       | Tick one or several peds, or turn on **Apply To All**, then open **Actions**: **Animations**, Follow Me, Attack Me, Bring To Me, Give Revolver, Stop What They Are Doing, Fight For Me, Run From Me, Hands Up, Wander Off, Double Speed, Invisible, Visible, Heal, Bring Back To Life, God Mode, Make Mortal, Ragdoll, Set On Fire, Kill, Freeze, Unfreeze                                                               |
| **Wagons & Boats**  | Model / Spawn                                      | Choose a model and spawn it                                                                                                                                                                                                                                                                                                                                                                                              |
|                     | Spawned Wagons                                     | Select, delete or delete all listed                                                                                                                                                                                                                                                                                                                                                                                      |
| **Objects**         | Place By Hand                                      | Toggle (on by default): the object under the cursor is already there and follows where you look, see below                                                                                                                                                                                                                                                                                                                  |
|                     | Spawn Frozen                                       | Toggle: new objects do not move after surface placement                                                                                                                                                                                                                                                                                                                                                                  |
|                     | Trigger Physics On Spawn                           | Toggle: new unfrozen objects with physics drop at once                                                                                                                                                                                                                                                                                                                                                                   |
|                     | 34 categories                                      | 4,810 objects, sorted by label, 50 per page: barrels, camp, furniture, kitchen, food, lamps, clothing, tools, weapons, farm, fences, doors, signs, graveyard, trees, rocks and more                                                                                                                                                                                                                                      |
|                     | Spawned Objects                                    | The same list for objects. **Edit** has **Place By Hand**, **Duplicate**, **Put On Ground**, the **Freeze** toggle, **Trigger Physics** and the position and rotation: **POS X/Y/Z** and **ROT X/Y/Z** for one object, **MOVE X/Y/Z** and **ROTATE X/Y/Z** for several. **Move Step** (0.01 to 10) and **Rotate Step** (0.01 to 90) set how far one press goes|
| **Train**           | Train / Direction                                  | Choose one of 32 trains (passenger, cargo, army, trolleys, handcart, ghost train, ...) and the direction of travel                                                                                                                                                                                                                                                                                                       |
|                     | Drive Off-Track                                    | Off by default. When on, the next Spawn Train puts only the engine down in front of you, free of the tracks: drive it anywhere with **X** / **R1**, steer with the **left stick**; it follows the ground but passes through obstacles. Flip Train turns it round on the spot                                                                                                                            |
|                     | Spawn Train                                        | Spawns the train on the nearest tracks with no crew and seats you in the engine (the handcart sets you down beside it; get on with the enter button). Drive like a story train: **X** accelerates, **R1** brakes and then reverses (up to half the top speed), **L2** rings the bell, **L3** blows the whistle, **left stick left/right** remembers which way to take at the coming junctions, up/down stops changing them; with neither pressed it holds its speed |
|                     | Junction Control                                   | On by default. Turn off and the left stick never changes a junction                                                                                                                                                                                                                                                                                                                                                      |
|                     | Max Speed, Acceleration                            | Top speed from 30 to 250 km/h; acceleration also sets how hard R1 brakes                                                                                                                                                                                                                                                                                                                                                 |
|                     | Get In, Flip Train, Stop Train, Delete Train       | Get back into the engine, turn the train round on the spot (it keeps its speed and you stay at the controls), stop at once, or remove the train (you are set down beside it)                                                                                                                                                                                                                                             |
| **Hot Air Balloon** | Spawn Hot Air Balloon, Delete Balloon              | Spawns a hot air balloon in front of you and puts you in the basket, or removes it. **L2/R2** work the burner (the game's own controls); the **left stick** pushes the balloon where the camera looks, let go and it slows to a hover                                                                                                                                                                                    |
|                     | Enter Balloon, Exit Balloon                        | Get into the basket or climb out (mind the drop). Standing in the basket, **Triangle** also takes the controls                                                                                                                                                                                                                                                                                                           |
|                     | Unbreakable, Repair Balloon                        | Toggle (on by default) so the balloon takes no damage; Repair replaces it with a new one at the same spot                                                                                                                                                                                                                                                                                                                |
|                     | Speed, Response                                    | How fast it drifts when steering (1-50, default 10) and how quickly it reacts to the stick (1-50, default 2)                                                                                                                                                                                                                                                                                                             |


Object spawning attempts to place objects on the surface below before applying
Freeze or Physics. If placement fails, a warning is shown and the object's
position can be adjusted in **Spawned Objects**.
Large objects such as trees and rocks appear further away, so they do not land on you.
Objects marked with a weight icon have physics: they can fall and be pushed. All others
(such as anvils, trees and rocks) are always frozen, because they would fall through the
ground. You can still move them in **Edit**, where **Trigger Physics** is only shown when a
selected object has physics. An object that does not react to physics or falls through the
ground anyway is frozen in place and loses its icon until the game is restarted.

How much you can spawn at the same time depends on the console:

| Console       | Peds | Wagons | Objects |
| ------------- | ---- | ------ | ------- |
| PS4           | 40   | 20     | 300     |
| PS4 Pro       | 60   | 24     | 500     |
| PS5 / PS5 Pro | 80   | 32     | 1000    |

These are the most the menu allows. The game itself only has room for a fixed number of peds,
wagons and objects, and it shares that room with towns, camps and missions. The menu checks it
before every spawn and always leaves some free, because the game crashes when it runs out. So in a
busy place or during a mission less may fit. The spawned lists show how many more fit right now.
Lists with more than 50 entries have pages.

In **Spawned Peds** and **Spawned Objects**, **Sort By** lists the last spawned or the
nearest first, and you can delete the selected ones or all. With nothing selected,
**Actions** and **Edit** work on the one you spawned last.

On the spawner pages, arrows in the game show what is what, and the menu footer explains
the colors in use: **red** is the row under the cursor, **yellow** the one you spawned or
selected last, **blue** the other selected ones. On the **Edit** page a **white** arrow shows the
middle that several objects turn around. Spawning something never deselects anything.

With several objects selected there is no single position to show, so **MOVE** and
**ROTATE** start at 0 and count how far you went. **Origin** says what they turn around:

| Origin              | What happens                                                                          |
| ------------------- | ------------------------------------------------------------------------------------- |
| Center Of Selection | The default: they turn as one around their middle, so the arrangement keeps its shape |
| Individual Origins  | Every object turns on its own and stays where it is                                   |
| Last Selected       | They turn as one around the object you selected last                                  |
| Where I Stand       | They turn as one around you (only on the **Edit** page)                               |

#### Placing by hand

With **Place By Hand** on, you see every object in the game while you scroll through a category: the
one under the cursor follows the middle of the screen. **X** takes it. Then look where it should go,
turn it with **D-Pad Left / Right** and put it down with **X**, or cancel with **Circle**. Either way
you are back in the list with the next one in front of you.

**ROTATE X/Y/Z** turns or tilts it, and its lowest point stays on the ground. **MOVE X/Y/Z** moves it
away from the point you look at, **MOVE Z** up or down. **Follow** switches to a fixed distance in
front of you, and MOVE then counts from there. The next object starts with the same values;
**Reset Move And Rotate** sets them back to 0.

**Put Down And Take A Copy** leaves it there and hands you the next one, which is quick for
fences, chairs or a row of barrels. **Spawn Frozen** and **Trigger Physics On Spawn** are on this
page too, and they are the same settings as on the Objects page.

**Edit → Place By Hand** picks up objects that are already there, also several at once. They keep
their arrangement, and **Circle** puts them back where they were. **Freeze** and **Trigger Physics**
decide whether they stay in place or fall once you put them down. While you carry something it has
no collision.

**Origin** is the same setting as on the **Edit** page. With **Last Selected**, the object you selected
last is the one that follows your look, and the others keep their places around it.

### 8. Model Changer

Choose a ped model from the categorized lists, then select **Change Model**.
Weapons, equipped slots and ammunition captured from Arthur are also restored
when switching from an animal to a human model. **Reset To Arthur** attempts to
restore Arthur's captured appearance and weapons. These backups only last until
restart and do not capture individual weapon customizations or duplicate weapon
instances. If restoration is incomplete, retry **Reset To Arthur**. Back up your
save before using this
feature and reload it without saving if weapons disappear. The model change also
updates the story's player state.
Some models may not be usable as player models. Dismount, leave vehicles and
disable No-Clip and Naked before changing models. Bird control contexts are
enabled while the menu is closed and No-Clip and teleport are inactive.

### 9. Animations

| Feature               | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Emotes                | The 33 emotes story mode can play, each with its emote-wheel icon, in Actions, Greetings, Reactions and Taunts. Upper Body Only keeps you walking (riders always get upper body); Play Voice (on by default) adds one of Arthur's lines to greetings, taunts and a few others; Stop Emote ends one early. Online-only emotes and dances are not included: story mode does not have their animations                                                                                                            |
| Stop All Animations   | Ends the running animation                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Loop Animations       | Toggle: animations repeat until stopped                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| Play Sounds           | Toggle (on by default): adds the matching voice where the game has one, such as coughs and pained groans on collapses. **Collapse** plays the original scene from "A Fork in the Road" with its own sound (Arthur only, not looped). Looped coughs keep coughing                                                                                                                                                                                                                                               |
| Walk Style            | Normal, Weak, Injured, Injured Leg, Very Drunk, Sad, Depressed; X applies                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Smoking               | Arthur smokes, with a real cigarette, cigar or pipe in his hand. **On The Move** (cigarette, cigar) is the quick smoke from the satchel: he keeps walking or riding, you need none and none is used up, but it affects the cores as usual. The others are played on the spot. Cigarettes: three styles, Nervous Cigarette, Sit On The Ground, Lean Back On A Wall. Then Cigar, Pipe and Lean On A Railing (a pipe). Stand at a wall or railing for those. Moving the left stick or **Stop Smoking** ends them  |
| Arthur's tuberculosis | Cough, Hard Cough, Standing Cough, Coughing Fit, Cough & Fall Off Horse (Left/Right), Collapse, Steady Yourself (Left/Right), Stumble & Collapse, Fall To The Ground, Lie On The Ground, Climb Uphill Coughing, Pass Out On Horse, Weary On Horse, Sick Idle, Freezing Collapse                                                                                                                                                                                                                                |
| General               | Hacking Cough, Coughing, Sick (Hosea), Sick & Dying, Warm Hands, Drunk Dancing                                                                                                                                                                                                                                                                                                                                                                                                                                 |

Press X on an animation to play it. After one that ends on the ground, the ped stays
down for a moment and gets up normally. The first time, the animation is loaded and
starts on its own a moment later. The
same **Animations** submenu is under **Actions** in **Spawned Peds** and in the Inspector;
there it animates the selected peds. Walk Style is only in this menu and applies to
the player.

### 10. Speech

Arthur's voice lines, about 950 of them, taken from the game's speech banks and
grouped into categories: Coughing, Greetings,
Insults & Taunts, Defuse & Calm, Threats & Robbery, Combat, Law, Horse, Animals &
Hunting, Drunk, Camp and Other. Long categories are split into pages.

| Feature     | Description                                                                |
| ----------- | -------------------------------------------------------------------------- |
| Stop Speech | Stops the line being spoken                                                |
| Loop Speech | Toggle: repeats the last line as soon as Arthur stops talking              |
| Style       | Normal, Shouted or Frontend (heard at full volume, wherever the camera is) |

Press X on a line to speak it. Each line has several takes, and a random one is
picked every time. The lines are Arthur's own, so after a model change most of
them stay silent.

### 11. World

| Feature                        | Type    | Description                                                                                                                                                     |
| ------------------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Weather & Time                 | Submenu | See [Weather & Time](#weather--time)                                                                                                                            |
| Inspector                      | Submenu | See [Inspector](#inspector)                                                                                                                                     |
| Reveal Map (Remove Fog of War) | Action  | Uncovers the whole map                                                                                                                                          |
| Skip Checkpoint On First Fail  | Toggle  | The fail screen of a mission offers the game's own **Skip Checkpoint** after the first fail instead of the third. A few fails never allow it                    |
| Skip Checkpoint Now            | Action  | Only during a mission: kills the player, even with God Mode on, so that the fail screen comes up. Choose **Skip Checkpoint** there. God Mode is back afterwards |

### Weather & Time

| Feature                 | Type            | Description                     |
| ----------------------- | --------------- | ------------------------------- |
| Date and time display   | Info            | Shows the in-game date and time |
| Weather + Apply Weather | Option / Action | Sets the weather                |
| Lock Weather            | Toggle          | Keeps the current weather       |
| Time + Apply Time       | Option / Action | Sets the time                   |
| Freeze Time             | Toggle          | Stops the clock                 |
| Date + Apply Date       | Option / Action | Sets the date (1890–1920)       |

### Inspector

Select peds around you and run the Spawned Peds actions on them.

| Feature      | Description                                                                                                                                                               |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Apply To All | Toggle: actions target every listed ped instead of the selection                                                                                                          |
| Radius (m)   | 1 m to 150 m                                                                                                                                                              |
| Filter       | **All** (replaces the categories), **Law / Bounty**, **Gang**, **Civilians**, **Animals**, **Mounted**, **Deselect Dead Peds** (off by default), **Exclude Player Horse** |
| Actions      | **Animations** and the Spawned Peds action list, applied to the targets                                                                                                   |
| Deselect All | Clears the selection                                                                                                                                                      |
| Ped list     | Nearby peds as `(7m) Name`, sorted live by distance; X selects or deselects. Peds that leave the radius or filter are deselected                                          |

Selected peds show a blue arrow above their head, the ped under the cursor a red one.
With Apply To All every listed ped is marked blue. The menu footer explains the colors.

The game's nearby-ped scan only returns living peds, so corpses cannot be found by
scanning. A ped that is already in the list stays listed when it dies, so you can still
act on it, for example with **Bring Back To Life**. Turn on **Deselect Dead Peds** to
drop peds from the list and the selection as soon as they die.


### 12. Settings

| Feature                        | Type   | Description                             |
| ------------------------------ | ------ | --------------------------------------- |
| Menu Position / Toast Position | Option | Where the menu and notifications appear |
| Save Config                    | Action | Writes the settings to the ini file     |
| Load Config                    | Action | Reloads the settings from the ini file  |
| Delete Config                  | Action | Deletes the ini file                    |
</details>

---

<details>
<summary><strong>Configuration & Log</strong></summary>

| File          | Location                      |
| ------------- | ----------------------------- |
| Configuration | `/data/ColtMenu/ColtMenu.ini` |
| Log           | `/data/ColtMenu/ColtMenu.log` |
| Saved Positions | `/data/ColtMenu/SavedPositions.txt` |

Use **Settings → Save Config** to save supported settings. The data directory
must be writable. Saved are the player, weapon, horse and wagon toggles (with the Super
Run, Swim and Jump levels and the Tuberculosis Mode blinking), the weather,
time and date settings, the menu and toast positions, the spawner settings (with
Apply To All and Sort By for spawned peds and objects, the Move and Rotate Step,
Place By Hand, Follow and Origin),
Lock Honor, the train settings (train, direction, off-track, junction control,
max speed, acceleration), the No-Clip speed, the balloon settings, the animation,
emote and speech options, the inspector radius and Apply To All, the
inventory amount and Infinite Consumables.
</details>
